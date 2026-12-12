import { simulator } from "../main.js";
import {
    formatBillions,
    formatTerawatts,
    round2,
    scaleEnergyInt,
    scaleLinearExp
} from "../math-utils.js";
import { STARTER_BUILDINGS_V02 } from "../engines/engine-v02.js";
import {
    BUILDINGS_V04,
    STARTER_BUILDINGS_V04,
    computeAsymmetricFactors,
    computeLifeSupportFloor
} from "../engines/engine-v04-exp.js";

const RESOURCE_LABELS = {
    FOOD: "Comida",
    WATER: "Água",
    CONSTRUCTION_MATERIALS: "Mat. Const.",
    MINERALS: "Minerais"
};

const MODEL_DESCRIPTIONS = {
    SPLIT_THROTTLE:
        "Candidato A: Ajuste o % de uso (0–125%) de cada estrutura. O Setor Público preenche vagas primeiro e a população restante é dividida proporcionalmente entre Mercado e Indústria. Acima de 100% entra em Overdrive.",
    DIRECT_STAFFING:
        "Candidato B: Desloque trabalhadores diretamente entre estruturas (0–125% das vagas). O Setor Público tem prioridade; se faltar população para o Setor Privado, Mercado e Indústria são reduzidos de forma uniforme."
};

// ============================================================================
// SINCRONIZAÇÃO DOS INPUTS LATERAIS COM O ESTADO DO MOTOR ATIVO
// ============================================================================

function syncInputsFromState(engine, state) {
    const isV04 = engine.id === "v0.4.0-exp";

    const badge = document.getElementById("engine-badge");
    const subtitle = document.getElementById("engine-subtitle");
    const expBanner = document.getElementById("experimental-banner");

    if (engine.experimental) {
        badge.textContent = `EXPERIMENTAL ${engine.id}`;
        badge.className = "badge badge-exp";
        subtitle.textContent =
            "Núcleo remodelado: Escala Bilhões & Terawatts, Setor Público/Privado, Uso/Overdrive e Drones";
        expBanner.classList.remove("hidden");
    } else {
        badge.textContent = `ESTÁVEL ${engine.id}`;
        badge.className = "badge badge-stable";
        subtitle.textContent =
            "Espelho fiel do motor legado PlanetEconomyService & BuildingCatalog";
        expBanner.classList.add("hidden");
    }

    document.getElementById("panel-v04-model").classList.toggle("hidden", !isV04);
    document.getElementById("v04-drone-rules").classList.toggle("hidden", !isV04);
    document.getElementById("panel-v04-drones").classList.toggle("hidden", !isV04);
    document.getElementById("panel-v04-breakdown").classList.toggle("hidden", !isV04);
    document.getElementById("wrap-admin-speed").classList.toggle("hidden", isV04);
    document.getElementById("btn-all-100").classList.toggle("hidden", !isV04);

    if (isV04) {
        const isSplit = state.workforceModel === "SPLIT_THROTTLE";
        document.getElementById("btn-model-split").classList.toggle("active", isSplit);
        document.getElementById("btn-model-direct").classList.toggle("active", !isSplit);
        document.getElementById("model-description").textContent =
            MODEL_DESCRIPTIONS[state.workforceModel];
        document.getElementById("chk-life-support").checked = !!state.enforceLifeSupport;
    }

    const initPopInput = document.getElementById("init-pop");
    const minPopInput = document.getElementById("rule-min-pop");
    const foodPcInput = document.getElementById("rule-food-pc");
    const waterPcInput = document.getElementById("rule-water-pc");

    if (isV04) {
        document.getElementById("lbl-init-pop").textContent = "População Inicial (Bilhões)";
        document.getElementById("lbl-min-pop").innerHTML = "<code>minPopulation</code> (Bi)";
        initPopInput.step = "0.0005";
        initPopInput.min = "0.0001";
        minPopInput.step = "0.0001";
        minPopInput.min = "0.0001";
        foodPcInput.step = "500";
        waterPcInput.step = "500";
    } else {
        document.getElementById("lbl-init-pop").textContent = "População Inicial (Hab.)";
        document.getElementById("lbl-min-pop").innerHTML = "<code>minPopulation</code>";
        initPopInput.step = "10";
        initPopInput.min = "1";
        minPopInput.step = "1";
        minPopInput.min = "1";
        foodPcInput.step = "0.01";
        waterPcInput.step = "0.01";
    }

    document.getElementById("sim-hours").value = state.simulation.hours;
    document.getElementById("sim-step-minutes").value = state.simulation.stepMinutes;

    const accelSelect = document.getElementById("sim-acceleration");
    const accelItemBadge = document.getElementById("sim-acceleration-item");
    accelSelect.value = String(state.simulation.acceleration);
    if (accelItemBadge) {
        const selectedOpt = accelSelect.options[accelSelect.selectedIndex];
        const itemLabel = selectedOpt?.dataset?.item || `Multiplicador (${state.simulation.acceleration}x)`;
        accelItemBadge.textContent = `Item: ${itemLabel}`;
    }

    document.getElementById("sim-corruption").value = state.simulation.corruption;
    initPopInput.value = state.starter.population;
    document.getElementById("init-credits").value = state.starter.credits;
    document.getElementById("init-food").value = state.starter.food;
    document.getElementById("init-water").value = state.starter.water;
    document.getElementById("init-materials").value = state.starter.materials;
    document.getElementById("init-minerals").value = state.starter.minerals;

    document.getElementById("rule-pop-growth").value = state.rules.basePopGrowthPerHour;
    document.getElementById("rule-pop-decay").value = state.rules.popStarvationDecayPerHour;
    foodPcInput.value = state.rules.foodPerCapitaPerHour;
    waterPcInput.value = state.rules.waterPerCapitaPerHour;
    document.getElementById("rule-level-growth").value = state.rules.levelGrowthBase;
    document.getElementById("rule-min-storage").value = state.rules.minStorageCapacity;
    document.getElementById("rule-min-energy").value = state.rules.minEnergyEfficiency;
    minPopInput.value = state.rules.minPopulation;
    document.getElementById("rule-min-build").value = state.rules.minBuildDurationSeconds;

    if (!isV04) {
        document.getElementById("rule-admin-speed").value = state.rules.adminCenterSpeedBonusPerLevel;
    } else {
        document.getElementById("rule-admin-drones").value = state.rules.initialAdminDrones;
        document.getElementById("rule-drone-tw").value = state.rules.energyPerActiveDroneTW;
        document.getElementById("rule-drone-credits").value = state.rules.creditCostPerActiveDronePerHour;
        document.getElementById("rule-hosp-birth-pen").value = state.rules.hospitalMissingBirthPenalty;
        document.getElementById("rule-hosp-mort-pen").value = state.rules.hospitalMissingMortalityPenalty;
    }
}

// ============================================================================
// PAINEL DE DRONES (V0.4.0-EXP)
// ============================================================================

function renderDroneProjects(engine, state, result) {
    if (engine.id !== "v0.4.0-exp") return;

    const totalCap = result.droneSummary.totalCapacity;
    const projects = state.drones.activeProjects;
    const totalAssigned = projects.reduce((acc, p) => acc + (p.assignedDrones || 0), 0);

    const badge = document.getElementById("drone-pool-badge");
    badge.textContent = `${totalAssigned}/${totalCap} alocados`;
    badge.style.color = totalAssigned > totalCap ? "#f87171" : "#4ade80";

    const container = document.getElementById("drone-projects-list");
    container.innerHTML = "";

    projects.forEach((proj, idx) => {
        const card = document.createElement("div");
        card.className = "project-card";

        const optionsHtml = Object.entries(BUILDINGS_V04)
            .map(([k, spec]) => `<option value="${k}" ${k === proj.buildingKey ? "selected" : ""}>${spec.label}</option>`)
            .join("");

        const etaSec = proj.assignedDrones > 0
            ? Math.ceil(proj.remainingEffortSec / proj.assignedDrones)
            : null;
        const etaLabel = etaSec !== null ? `${etaSec}s (${(etaSec / 60).toFixed(1)}m)` : "Pausada";

        card.innerHTML = `
            <div class="project-top">
                <select data-field="buildingKey">${optionsHtml}</select>
                <button type="button" class="btn btn-small btn-danger" title="Remover obra">&times;</button>
            </div>
            <div class="project-metrics">
                <label>
                    Esforço (drone-s)
                    <input type="number" data-field="remainingEffortSec" min="10" step="60" value="${proj.remainingEffortSec}" />
                </label>
                <label>
                    Drones (${proj.assignedDrones})
                    <input type="number" data-field="assignedDrones" min="0" max="${totalCap}" step="1" value="${proj.assignedDrones}" />
                </label>
                <span class="project-eta">${etaLabel}</span>
            </div>
        `;

        card.querySelector('[data-field="buildingKey"]').addEventListener("change", (e) => {
            simulator.updateState((s) => {
                s.drones.activeProjects[idx].buildingKey = e.target.value;
            });
        });

        card.querySelector('[data-field="remainingEffortSec"]').addEventListener("input", (e) => {
            simulator.updateState((s) => {
                s.drones.activeProjects[idx].remainingEffortSec = Math.max(0, parseFloat(e.target.value) || 0);
            });
        });

        card.querySelector('[data-field="assignedDrones"]').addEventListener("input", (e) => {
            simulator.updateState((s) => {
                const desired = Math.max(0, parseInt(e.target.value, 10) || 0);
                const otherUsed = s.drones.activeProjects.reduce(
                    (sum, p, i) => (i === idx ? sum : sum + (p.assignedDrones || 0)),
                    0
                );
                const maxAllowed = Math.max(0, totalCap - otherUsed);
                s.drones.activeProjects[idx].assignedDrones = Math.min(desired, maxAllowed);
            });
        });

        card.querySelector(".btn-danger").addEventListener("click", () => {
            simulator.updateState((s) => {
                s.drones.activeProjects.splice(idx, 1);
            });
        });

        container.appendChild(card);
    });
}

// ============================================================================
// LISTA DE CONSTRUÇÕES (NÍVEL + SLIDER DE USO / OVERDRIVE 0%..125%)
// ============================================================================

function renderBuildingsList(engine, state) {
    const isV04 = engine.id === "v0.4.0-exp";
    const isDirect = isV04 && state.workforceModel === "DIRECT_STAFFING";
    const container = document.getElementById("buildings-list");
    container.innerHTML = "";

    const lifeFloor = isV04 && state.enforceLifeSupport
        ? computeLifeSupportFloor(state.starter.population, state.levels, state.rules)
        : {};

    for (const [key, spec] of Object.entries(engine.buildings)) {
        const level = state.levels[key] || 0;
        const card = document.createElement("div");
        card.className = "building-card";

        let sectorBadge = "";
        if (isV04) {
            sectorBadge = spec.sector === "PUBLIC"
                ? `<span class="badge-sector-public">Público</span>`
                : `<span class="badge-sector-private">Privado</span>`;
        }

        let sliderHtml = "";
        let statusBadge = "";

        if (isV04 && level > 0) {
            const minFloor = lifeFloor[key] || 0;
            const currentRatio = isDirect
                ? (state.staffedRatios[key] ?? 1.0)
                : (state.usageRatios[key] ?? 1.0);
            const effectiveRatio = Math.max(currentRatio, minFloor);
            const pct = Math.round(effectiveRatio * 100);
            const factors = computeAsymmetricFactors(effectiveRatio);

            if (pct === 0) {
                card.classList.add("building-inactive");
                statusBadge = `<span class="badge-inactive">Desativada (0%)</span>`;
            } else if (factors.overdrive) {
                card.classList.add("overdrive-active");
                statusBadge = `<span class="badge-overdrive">Overdrive +${pct - 100}%</span>`;
            }

            const overdriveBreakdown = factors.overdrive
                ? `<div class="overdrive-metrics">
                    <span class="gain">Ganho: ${(factors.outputFactor * 100).toFixed(1)}%</span>
                    <span class="cost">Custo / Desgaste: ${(factors.inputFactor * 100).toFixed(1)}%</span>
                   </div>`
                : "";

            const floorInfo = minFloor > 0
                ? `<div class="floor-note">Piso suporte à vida: ${Math.ceil(minFloor * 100)}%</div>`
                : "";

            sliderHtml = `
                <div class="slider-row ${factors.overdrive ? "overdrive" : ""}">
                    <input type="range" min="0" max="125" step="1" value="${pct}" data-ratio="${key}" />
                    <span class="slider-val">${isDirect ? "Ocup." : "Uso"}: ${pct}%</span>
                </div>
                ${overdriveBreakdown}
                ${floorInfo}
            `;
        } else if (isV04 && level === 0) {
            card.classList.add("building-inactive");
        }

        card.innerHTML = `
            <div class="building-header">
                <div class="b-title-wrap">
                    <div class="b-name">${spec.label} ${sectorBadge} ${statusBadge}</div>
                    <div class="b-meta"><code>${key}</code></div>
                </div>
                <input type="number" min="0" max="50" value="${level}" data-level="${key}" />
            </div>
            ${sliderHtml}
        `;

        card.querySelector(`[data-level="${key}"]`).addEventListener("input", (e) => {
            simulator.updateState((s) => {
                s.levels[key] = Math.max(0, parseInt(e.target.value, 10) || 0);
            });
        });

        const ratioInput = card.querySelector(`[data-ratio="${key}"]`);
        if (ratioInput) {
            ratioInput.addEventListener("input", (e) => {
                simulator.updateState((s) => {
                    const minFloor = s.enforceLifeSupport
                        ? (computeLifeSupportFloor(s.starter.population, s.levels, s.rules)[key] || 0)
                        : 0;
                    const chosen = Math.max(minFloor, (parseInt(e.target.value, 10) || 0) / 100);
                    if (s.workforceModel === "DIRECT_STAFFING") {
                        s.staffedRatios[key] = chosen;
                    } else {
                        s.usageRatios[key] = chosen;
                    }
                });
            });
        }

        container.appendChild(card);
    }
}

// ============================================================================
// KPIs E PAINEL SETORIAL (V0.4.0-EXP)
// ============================================================================

function formatPop(val, isV04) {
    return isV04 ? formatBillions(val) : val.toFixed(1);
}

function formatEnergy(val, isV04) {
    return isV04 ? formatTerawatts(val) : `${val} MW`;
}

function renderKpis(engine, state, result) {
    const isV04 = engine.id === "v0.4.0-exp";
    const first = result.series[0];
    const last = result.series[result.series.length - 1];
    const popDeltaPct = first.population > 0
        ? ((last.population - first.population) / first.population) * 100
        : 0;

    const birthMod = isV04 ? result.demographicsFinal.birthModifier : 0;
    const birthBoost = Math.max(0, 1 + birthMod);
    const effectiveHourly = state.rules.basePopGrowthPerHour * birthBoost;
    const growth6hPct = (Math.pow(1 + effectiveHourly, 6) - 1) * 100;
    const growth24hPct = (Math.pow(1 + effectiveHourly, 24) - 1) * 100;

    const foodNet = round2(
        result.finalRates.productionPerHour.FOOD * result.energy.efficiency -
        result.finalRates.consumptionPerHour.FOOD
    );
    const waterNet = round2(
        result.finalRates.productionPerHour.WATER * result.energy.efficiency -
        result.finalRates.consumptionPerHour.WATER
    );

    const wfFinal = result.workforceFinal;
    const energy = result.energy;
    const hospModPct = (birthMod * 100).toFixed(0);
    const hospModSign = birthMod >= 0 ? "+" : "";

    const kpis = [
        {
            label: `População Final (${last.hour}h)`,
            value: formatPop(last.population, isV04),
            sub: `${popDeltaPct >= 0 ? "+" : ""}${popDeltaPct.toFixed(1)}% | Teto: ${formatPop(last.housingCapacity, isV04)}`,
            cls: popDeltaPct >= 0 ? "kpi-ok" : "kpi-bad"
        },
        {
            label: "Cresc. Nominal (Moral 75)",
            value: `+${growth6hPct.toFixed(2)}% / 6h`,
            sub: isV04
                ? `+${growth24hPct.toFixed(2)}%/dia (Saúde ${hospModSign}${hospModPct}%)`
                : `+${growth24hPct.toFixed(2)}%/dia (${(state.rules.basePopGrowthPerHour * 100).toFixed(2)}%/h)`,
            cls: birthMod >= 0 ? "kpi-ok" : "kpi-warn"
        },
        {
            label: "Balanço Energético",
            value: `${energy.net >= 0 ? "+" : ""}${formatEnergy(energy.net, isV04)}`,
            sub: `${formatEnergy(energy.production, isV04)} / ${formatEnergy(energy.consumption, isV04)} (${(energy.efficiency * 100).toFixed(0)}%)`,
            cls: energy.net >= 0 ? "kpi-ok" : "kpi-warn"
        },
        {
            label: "Comida / Água (Final)",
            value: `${foodNet >= 0 ? "+" : ""}${foodNet} / ${waterNet >= 0 ? "+" : ""}${waterNet} /h`,
            sub: result.depletionInfo.FOOD || result.depletionInfo.WATER
                ? `Escassez: ${result.depletionInfo.FOOD ? `Comida ${result.depletionInfo.FOOD}h ` : ""}${result.depletionInfo.WATER ? `Água ${result.depletionInfo.WATER}h` : ""}`
                : "Sem escassez no período",
            cls: (foodNet >= 0 && waterNet >= 0) ? "kpi-ok" : "kpi-bad"
        },
        {
            label: "Créditos Finais",
            value: last.credits.toFixed(1),
            sub: `Líquido: ${wfFinal.netCreditsPerHour >= 0 ? "+" : ""}${wfFinal.netCreditsPerHour.toFixed(2)}/h (Emprego ${(wfFinal.employmentRate * 100).toFixed(0)}%)`,
            cls: wfFinal.netCreditsPerHour >= 0 ? "kpi-ok" : "kpi-bad"
        },
        {
            label: "Moral Final",
            value: `${last.morale.toFixed(1)}%`,
            sub: `Inicial: ${first.morale.toFixed(1)}% | Armazém: ${last.storageCapacity.toFixed(0)}`,
            cls: last.morale >= 70 ? "kpi-ok" : (last.morale >= 45 ? "kpi-warn" : "kpi-bad")
        }
    ];

    const grid = document.getElementById("kpi-grid");
    grid.innerHTML = kpis.map(k => `
        <div class="kpi-card">
            <div class="kpi-label">${k.label}</div>
            <div class="kpi-value ${k.cls}">${k.value}</div>
            <div class="kpi-sub">${k.sub}</div>
        </div>
    `).join("");
}

function renderV04Breakdown(engine, state, result) {
    const panel = document.getElementById("panel-v04-breakdown");
    if (engine.id !== "v0.4.0-exp") return;

    const wf = result.workforceFinal;
    const demo = result.demographicsFinal;
    const moraleFactor = result.series[result.series.length - 1].morale / 100;
    const corrFactor = Math.max(0, 1 - (state.simulation.corruption || 0));
    const effectivePrivateIncome = wf.grossCreditsPerHour * moraleFactor * corrFactor;

    const birthPct = (demo.birthModifier * 100).toFixed(1);
    const birthLabel = demo.birthModifier >= 0 ? `+${birthPct}%` : `${birthPct}%`;
    const birthCls = demo.birthModifier >= 0 ? "kpi-ok" : "kpi-bad";

    const mortPct = (demo.mortalityModifier * 100).toFixed(1);
    const mortLabel = demo.mortalityModifier <= 0 ? `${mortPct}%` : `+${mortPct}%`;
    const mortCls = demo.mortalityModifier <= 0 ? "kpi-ok" : "kpi-bad";

    panel.innerHTML = `
        <h2>Macroeconomia da Colônia &amp; Mercado de Trabalho (v0.4.0-exp — ${state.workforceModel === "SPLIT_THROTTLE" ? "Candidato A" : "Candidato B"})</h2>
        <div class="breakdown-grid">
            <div class="breakdown-box">
                <h3>Setor Público (Infraestrutura)</h3>
                <div class="breakdown-line"><span>Vagas Ativas:</span><strong>${formatBillions(wf.publicSlots)}</strong></div>
                <div class="breakdown-line"><span>Servidores Alocados:</span><strong>${formatBillions(wf.publicWorkers)}</strong></div>
                <div class="breakdown-line"><span>Custo Operacional:</span><strong class="kpi-bad">-${wf.publicMaintenancePerHour.toFixed(2)} cr/h</strong></div>
            </div>
            <div class="breakdown-box">
                <h3>Setor Privado (Mercado &amp; Indústria)</h3>
                <div class="breakdown-line"><span>Vagas Ativas:</span><strong>${formatBillions(wf.privateSlots)}</strong></div>
                <div class="breakdown-line"><span>Trabalhadores:</span><strong>${formatBillions(wf.privateWorkers)}</strong></div>
                <div class="breakdown-line"><span>Receita Líquida (Moral/Corr.):</span><strong class="kpi-ok">+${effectivePrivateIncome.toFixed(2)} cr/h</strong></div>
            </div>
            <div class="breakdown-box">
                <h3>Drones &amp; Demografia (Hospital)</h3>
                <div class="breakdown-line"><span>Custo Drones / Cobertura Saúde:</span><strong>-${wf.droneMaintenancePerHour.toFixed(2)} cr/h | ${(demo.healthCoverageRatio * 100).toFixed(0)}%</strong></div>
                <div class="breakdown-line"><span>Modificador Natalidade:</span><strong class="${birthCls}">${birthLabel}</strong></div>
                <div class="breakdown-line"><span>Modificador Mortalidade:</span><strong class="${mortCls}">${mortLabel}</strong></div>
            </div>
        </div>
    `;
}

// ============================================================================
// GRÁFICOS CANVAS
// ============================================================================

function drawLineChart(canvasId, series, lines, maxOverride = null, yFormatter = null) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const pad = { top: 20, right: 20, bottom: 28, left: 68 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    let maxVal = maxOverride ?? 1;
    let minVal = 0;
    if (maxOverride === null) {
        for (const p of series) {
            for (const line of lines) {
                const v = line.accessor(p);
                if (v > maxVal) maxVal = v;
                if (v < minVal) minVal = v;
            }
        }
        maxVal = maxVal > 0 ? maxVal * 1.1 : 1;
    }

    const span = Math.max(0.000001, maxVal - minVal);

    ctx.strokeStyle = "#1e293b";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "right";
    const gridRows = 5;

    for (let i = 0; i <= gridRows; i++) {
        const y = pad.top + (plotH * i) / gridRows;
        const val = maxVal - (span * i) / gridRows;
        ctx.beginPath();
        ctx.moveTo(pad.left, y);
        ctx.lineTo(w - pad.right, y);
        ctx.stroke();

        const label = yFormatter
            ? yFormatter(val)
            : (Math.abs(val) >= 1000 ? `${(val / 1000).toFixed(1)}k` : val.toFixed(0));
        ctx.fillText(label, pad.left - 8, y + 4);
    }

    ctx.textAlign = "center";
    const maxHour = series[series.length - 1].hour || 1;
    const xTicks = 6;
    for (let i = 0; i <= xTicks; i++) {
        const x = pad.left + (plotW * i) / xTicks;
        const hr = (maxHour * i) / xTicks;
        ctx.fillText(`${hr.toFixed(0)}h`, x, h - 8);
    }

    for (const line of lines) {
        ctx.strokeStyle = line.color;
        ctx.lineWidth = line.width || 2;
        ctx.setLineDash(line.dash || []);
        ctx.beginPath();
        series.forEach((p, idx) => {
            const x = pad.left + (p.hour / maxHour) * plotW;
            const y = pad.top + plotH - ((line.accessor(p) - minVal) / span) * plotH;
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();
    }
    ctx.setLineDash([]);
}

function renderCharts(engine, result) {
    const isV04 = engine.id === "v0.4.0-exp";
    const series = result.series;
    const minCapFloor = isV04 ? 0.001 : 100;
    const maxPopOrCap = Math.max(minCapFloor, ...series.map(p => Math.max(p.population, p.housingCapacity))) * 1.1;

    drawLineChart(
        "chart-population",
        series,
        [
            { color: "#94a3b8", dash: [5, 5], width: 1.5, accessor: p => p.housingCapacity },
            { color: "#f59e0b", width: 1.5, accessor: p => (p.morale / 100) * maxPopOrCap },
            { color: "#38bdf8", width: 2.5, accessor: p => p.population }
        ],
        maxPopOrCap,
        (val) => (isV04 ? formatBillions(val) : val.toFixed(0))
    );

    drawLineChart("chart-resources", series, [
        { color: "#64748b", dash: [5, 5], width: 1.5, accessor: p => p.storageCapacity },
        { color: "#4ade80", width: 2, accessor: p => p.amounts.FOOD },
        { color: "#22d3ee", width: 2, accessor: p => p.amounts.WATER },
        { color: "#fb923c", width: 2, accessor: p => p.amounts.CONSTRUCTION_MATERIALS },
        { color: "#c084fc", width: 2, accessor: p => p.amounts.MINERALS }
    ]);

    drawLineChart("chart-credits", series, [
        { color: "#facc15", width: 2.5, accessor: p => p.credits }
    ]);
}

// ============================================================================
// TABELA DE MELHORIAS (PRÓXIMO NÍVEL)
// ============================================================================

function renderUpgradeTable(engine, state, result) {
    const isV04 = engine.id === "v0.4.0-exp";
    const thead = document.getElementById("upgrade-table-head");
    const tbody = document.querySelector("#upgrade-table tbody");

    thead.innerHTML = isV04
        ? `
            <th>Construção</th>
            <th>Setor</th>
            <th>Nível</th>
            <th>Efeito (Nível Atual 100%)</th>
            <th>Custo Próximo Nível</th>
            <th>Créditos</th>
            <th>Esforço / Tempo (1 &rarr; Max Drones)</th>
        `
        : `
            <th>Construção</th>
            <th>Nível Atual</th>
            <th>Prod / Cons (Nível Atual)</th>
            <th>Custo Próximo Nível</th>
            <th>Créditos</th>
            <th>Tempo Obra</th>
        `;

    tbody.innerHTML = result.upgrades.map((u) => {
        const spec = u.spec;
        const level = u.level;
        const costs = Object.entries(u.resourceCosts)
            .map(([res, val]) => `${RESOURCE_LABELS[res]}: ${val}`)
            .join(", ") || "—";

        const effects = [];
        for (const [res, base] of Object.entries(spec.baseProductionPerHour || {})) {
            effects.push(`+${scaleLinearExp(base, level, state.rules.levelGrowthBase).toFixed(1)} ${RESOURCE_LABELS[res]}/h`);
        }
        for (const [res, base] of Object.entries(spec.baseConsumptionPerHour || {})) {
            effects.push(`-${scaleLinearExp(base, level, state.rules.levelGrowthBase).toFixed(1)} ${RESOURCE_LABELS[res]}/h`);
        }

        if (isV04) {
            if (spec.baseEnergyProductionTW > 0) {
                effects.push(`+${formatTerawatts(scaleLinearExp(spec.baseEnergyProductionTW, level, state.rules.levelGrowthBase))}`);
            }
            if (spec.baseEnergyConsumptionTW > 0) {
                effects.push(`-${formatTerawatts(scaleLinearExp(spec.baseEnergyConsumptionTW, level, state.rules.levelGrowthBase))}`);
            }
            if (spec.baseHousingBonusBi > 0) {
                effects.push(`+${formatBillions(scaleLinearExp(spec.baseHousingBonusBi, level, state.rules.levelGrowthBase))} Hab.`);
            }
            if (spec.baseJobSlotsBi > 0) {
                effects.push(`${formatBillions(scaleLinearExp(spec.baseJobSlotsBi, level, state.rules.levelGrowthBase))} Vagas`);
            }
            if (spec.birthRateBonusPerLevel > 0) {
                effects.push(`+${(scaleLinearExp(spec.birthRateBonusPerLevel, level, state.rules.levelGrowthBase) * 100).toFixed(0)}% Natalidade`);
            }
            if (spec.baseDroneCapacityBonus > 0) {
                effects.push(`+${Math.floor(scaleLinearExp(spec.baseDroneCapacityBonus, level, state.rules.levelGrowthBase))} Drones`);
            }

            const sectorTag = spec.sector === "PUBLIC"
                ? `<span class="badge-sector-public">Público</span>`
                : `<span class="badge-sector-private">Privado</span>`;

            return `
                <tr>
                    <td><strong>${u.label}</strong></td>
                    <td>${sectorTag}</td>
                    <td>Nv. ${level} &rarr; ${level + 1}</td>
                    <td>${effects.join(" | ") || "—"}</td>
                    <td>${costs}</td>
                    <td>${u.creditCost}</td>
                    <td>${u.effortDroneSec} drone-s (${u.durationWith1DroneSec}s &rarr; ${u.durationWithMaxDronesSec}s)</td>
                </tr>
            `;
        }

        if (spec.baseEnergyProduction > 0) {
            effects.push(`+${scaleEnergyInt(spec.baseEnergyProduction, level, state.rules.levelGrowthBase)} MW`);
        }
        if (spec.baseEnergyConsumption > 0) {
            effects.push(`-${scaleEnergyInt(spec.baseEnergyConsumption, level, state.rules.levelGrowthBase)} MW`);
        }
        if (spec.baseHousingBonus > 0) {
            effects.push(`+${scaleLinearExp(spec.baseHousingBonus, level, state.rules.levelGrowthBase).toFixed(0)} Hab.`);
        }
        if (spec.baseStorageBonus > 0) {
            effects.push(`+${scaleLinearExp(spec.baseStorageBonus, level, state.rules.levelGrowthBase).toFixed(0)} Armaz.`);
        }
        if (spec.baseJobSlots > 0) {
            effects.push(`${scaleLinearExp(spec.baseJobSlots, level, state.rules.levelGrowthBase).toFixed(0)} Vagas`);
        }

        return `
            <tr>
                <td><strong>${u.label}</strong></td>
                <td>Nv. ${level} &rarr; ${level + 1}</td>
                <td>${effects.join(" | ") || "—"}</td>
                <td>${costs}</td>
                <td>${u.creditCost}</td>
                <td>${u.durationSeconds}s</td>
            </tr>
        `;
    }).join("");
}

// ============================================================================
// BINDINGS DE EVENTOS E SUBSCRIÇÃO NO SIMULATOR CONTROLLER
// ============================================================================

function bindStaticEvents() {
    document.getElementById("engine-select").addEventListener("change", (e) => {
        simulator.selectEngine(e.target.value);
    });

    document.getElementById("btn-reset-state").addEventListener("click", () => {
        simulator.resetActiveState();
    });

    document.getElementById("btn-model-split").addEventListener("click", () => {
        simulator.updateState((s) => {
            s.workforceModel = "SPLIT_THROTTLE";
        });
    });

    document.getElementById("btn-model-direct").addEventListener("click", () => {
        simulator.updateState((s) => {
            s.workforceModel = "DIRECT_STAFFING";
        });
    });

    document.getElementById("chk-life-support").addEventListener("change", (e) => {
        simulator.updateState((s) => {
            s.enforceLifeSupport = e.target.checked;
        });
    });

    document.getElementById("btn-add-project").addEventListener("click", () => {
        simulator.updateState((s) => {
            s.drones.activeProjects.push({
                id: `proj-${Date.now()}`,
                buildingKey: "MARKET",
                remainingEffortSec: 1800,
                assignedDrones: 0
            });
        });
    });

    document.getElementById("btn-reset-buildings").addEventListener("click", () => {
        const engine = simulator.getActiveEngine();
        const isV04 = engine.id === "v0.4.0-exp";
        const starterList = isV04 ? STARTER_BUILDINGS_V04 : STARTER_BUILDINGS_V02;
        simulator.updateState((s) => {
            for (const key of Object.keys(engine.buildings)) {
                s.levels[key] = starterList.includes(key) ? 1 : 0;
            }
        });
    });

    document.getElementById("btn-all-100").addEventListener("click", () => {
        const engine = simulator.getActiveEngine();
        simulator.updateState((s) => {
            for (const key of Object.keys(engine.buildings)) {
                s.usageRatios[key] = 1.0;
                s.staffedRatios[key] = 1.0;
            }
        });
    });

    const bindNumber = (id, pathFn) => {
        document.getElementById(id).addEventListener("input", (e) => {
            const val = parseFloat(e.target.value);
            if (Number.isNaN(val)) return;
            simulator.updateState((s) => pathFn(s, val));
        });
    };

    bindNumber("sim-hours", (s, v) => (s.simulation.hours = Math.max(1, v)));
    bindNumber("sim-step-minutes", (s, v) => (s.simulation.stepMinutes = Math.max(1, v)));
    document.getElementById("sim-acceleration").addEventListener("change", (e) => {
        simulator.updateState((s) => (s.simulation.acceleration = parseFloat(e.target.value) || 1.0));
    });
    bindNumber("sim-corruption", (s, v) => (s.simulation.corruption = Math.max(0, Math.min(0.95, v))));
    bindNumber("init-pop", (s, v) => (s.starter.population = Math.max(0.0001, v)));
    bindNumber("init-credits", (s, v) => (s.starter.credits = Math.max(0, v)));
    bindNumber("init-food", (s, v) => (s.starter.food = Math.max(0, v)));
    bindNumber("init-water", (s, v) => (s.starter.water = Math.max(0, v)));
    bindNumber("init-materials", (s, v) => (s.starter.materials = Math.max(0, v)));
    bindNumber("init-minerals", (s, v) => (s.starter.minerals = Math.max(0, v)));

    bindNumber("rule-pop-growth", (s, v) => (s.rules.basePopGrowthPerHour = Math.max(0, v)));
    bindNumber("rule-pop-decay", (s, v) => (s.rules.popStarvationDecayPerHour = Math.max(0, v)));
    bindNumber("rule-food-pc", (s, v) => (s.rules.foodPerCapitaPerHour = Math.max(0, v)));
    bindNumber("rule-water-pc", (s, v) => (s.rules.waterPerCapitaPerHour = Math.max(0, v)));
    bindNumber("rule-level-growth", (s, v) => (s.rules.levelGrowthBase = Math.max(1.0, v)));
    bindNumber("rule-admin-speed", (s, v) => {
        if ("adminCenterSpeedBonusPerLevel" in s.rules) s.rules.adminCenterSpeedBonusPerLevel = Math.max(0, v);
    });
    bindNumber("rule-min-storage", (s, v) => (s.rules.minStorageCapacity = Math.max(1, v)));
    bindNumber("rule-min-energy", (s, v) => (s.rules.minEnergyEfficiency = Math.max(0.05, Math.min(1.0, v))));
    bindNumber("rule-min-pop", (s, v) => (s.rules.minPopulation = Math.max(0.0001, v)));
    bindNumber("rule-min-build", (s, v) => (s.rules.minBuildDurationSeconds = Math.max(1, Math.round(v))));

    bindNumber("rule-admin-drones", (s, v) => {
        if ("initialAdminDrones" in s.rules) s.rules.initialAdminDrones = Math.max(1, Math.round(v));
    });
    bindNumber("rule-drone-tw", (s, v) => {
        if ("energyPerActiveDroneTW" in s.rules) s.rules.energyPerActiveDroneTW = Math.max(0, v);
    });
    bindNumber("rule-drone-credits", (s, v) => {
        if ("creditCostPerActiveDronePerHour" in s.rules) s.rules.creditCostPerActiveDronePerHour = Math.max(0, v);
    });
    bindNumber("rule-hosp-birth-pen", (s, v) => {
        if ("hospitalMissingBirthPenalty" in s.rules) s.rules.hospitalMissingBirthPenalty = Math.max(0, v);
    });
    bindNumber("rule-hosp-mort-pen", (s, v) => {
        if ("hospitalMissingMortalityPenalty" in s.rules) s.rules.hospitalMissingMortalityPenalty = Math.max(0, v);
    });

    document.getElementById("btn-export-yaml").addEventListener("click", () => {
        document.getElementById("yaml-output").textContent = simulator.exportCurrentYaml();
        document.getElementById("yaml-modal").classList.remove("hidden");
    });

    document.getElementById("btn-close-modal").addEventListener("click", () => {
        document.getElementById("yaml-modal").classList.add("hidden");
    });

    document.getElementById("btn-copy-yaml").addEventListener("click", () => {
        navigator.clipboard.writeText(document.getElementById("yaml-output").textContent);
        const btn = document.getElementById("btn-copy-yaml");
        btn.textContent = "Copiado!";
        setTimeout(() => (btn.textContent = "Copiar YAML"), 1500);
    });
}

simulator.subscribe((engine, state, result) => {
    syncInputsFromState(engine, state);
    renderDroneProjects(engine, state, result);
    renderBuildingsList(engine, state);
    renderKpis(engine, state, result);
    renderV04Breakdown(engine, state, result);
    renderCharts(engine, result);
    renderUpgradeTable(engine, state, result);
});

bindStaticEvents();
simulator.notify();
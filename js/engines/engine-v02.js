import { round2, round4, scaleEnergyInt, scaleLinearExp } from "../math-utils.js";

export const RESOURCE_KEYS = ["FOOD", "WATER", "CONSTRUCTION_MATERIALS", "MINERALS"];

export const BUILDINGS_V02 = {
    ADMINISTRATIVE_CENTER: {
        label: "Centro Administrativo",
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 120, MINERALS: 40 },
        baseCreditCost: 100,
        baseBuildSeconds: 30,
        costMultiplier: 1.50,
        timeMultiplier: 1.40,
        baseEnergyProduction: 0,
        baseEnergyConsumption: 5,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 1000,
        baseHousingBonus: 0,
        baseJobSlots: 50,
        creditPerWorkerPerHour: 0.15
    },
    HOUSING: {
        label: "Complexo Habitacional",
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 60, MINERALS: 10 },
        baseCreditCost: 40,
        baseBuildSeconds: 20,
        costMultiplier: 1.42,
        timeMultiplier: 1.32,
        baseEnergyProduction: 0,
        baseEnergyConsumption: 4,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonus: 250,
        baseJobSlots: 0,
        creditPerWorkerPerHour: 0
    },
    POWER_PLANT: {
        label: "Usina de Energia",
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 70, MINERALS: 30 },
        baseCreditCost: 50,
        baseBuildSeconds: 25,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProduction: 40,
        baseEnergyConsumption: 0,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonus: 0,
        baseJobSlots: 0,
        creditPerWorkerPerHour: 0
    },
    WATER_TREATMENT_PLANT: {
        label: "Estação de Tratamento de Água",
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 65, MINERALS: 20 },
        baseCreditCost: 45,
        baseBuildSeconds: 25,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProduction: 0,
        baseEnergyConsumption: 6,
        baseProductionPerHour: { WATER: 60 },
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonus: 0,
        baseJobSlots: 0,
        creditPerWorkerPerHour: 0
    },
    HYDROPONIC_FARM: {
        label: "Fazenda Hidropônica",
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 75, MINERALS: 15 },
        baseCreditCost: 50,
        baseBuildSeconds: 25,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProduction: 0,
        baseEnergyConsumption: 6,
        baseProductionPerHour: { FOOD: 60 },
        baseConsumptionPerHour: { WATER: 15 },
        baseStorageBonus: 0,
        baseHousingBonus: 0,
        baseJobSlots: 0,
        creditPerWorkerPerHour: 0
    },
    MINING_COMPLEX: {
        label: "Complexo de Mineração",
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 80, MINERALS: 25 },
        baseCreditCost: 60,
        baseBuildSeconds: 30,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProduction: 0,
        baseEnergyConsumption: 8,
        baseProductionPerHour: { MINERALS: 55 },
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonus: 0,
        baseJobSlots: 0,
        creditPerWorkerPerHour: 0
    },
    MATERIAL_FACTORY: {
        label: "Fábrica de Materiais",
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 90, MINERALS: 35 },
        baseCreditCost: 70,
        baseBuildSeconds: 30,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProduction: 0,
        baseEnergyConsumption: 10,
        baseProductionPerHour: { CONSTRUCTION_MATERIALS: 45 },
        baseConsumptionPerHour: { MINERALS: 20 },
        baseStorageBonus: 0,
        baseHousingBonus: 0,
        baseJobSlots: 0,
        creditPerWorkerPerHour: 0
    },
    WAREHOUSE: {
        label: "Armazém Planetário",
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 85, MINERALS: 20 },
        baseCreditCost: 50,
        baseBuildSeconds: 25,
        costMultiplier: 1.48,
        timeMultiplier: 1.30,
        baseEnergyProduction: 0,
        baseEnergyConsumption: 2,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 1500,
        baseHousingBonus: 0,
        baseJobSlots: 0,
        creditPerWorkerPerHour: 0
    },
    MARKET: {
        label: "Mercado Colonial",
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 100, MINERALS: 20 },
        baseCreditCost: 120,
        baseBuildSeconds: 35,
        costMultiplier: 1.48,
        timeMultiplier: 1.35,
        baseEnergyProduction: 0,
        baseEnergyConsumption: 6,
        baseProductionPerHour: {},
        baseConsumptionPerHour: { FOOD: 8, WATER: 8 },
        baseStorageBonus: 0,
        baseHousingBonus: 0,
        baseJobSlots: 120,
        creditPerWorkerPerHour: 0.25
    },
    INDUSTRY: {
        label: "Indústria Pesada",
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 140, MINERALS: 60 },
        baseCreditCost: 150,
        baseBuildSeconds: 45,
        costMultiplier: 1.50,
        timeMultiplier: 1.38,
        baseEnergyProduction: 0,
        baseEnergyConsumption: 14,
        baseProductionPerHour: {},
        baseConsumptionPerHour: { MINERALS: 15 },
        baseStorageBonus: 0,
        baseHousingBonus: 0,
        baseJobSlots: 200,
        creditPerWorkerPerHour: 0.45
    }
};

export const STARTER_BUILDINGS_V02 = [
    "ADMINISTRATIVE_CENTER",
    "HOUSING",
    "POWER_PLANT",
    "WATER_TREATMENT_PLANT",
    "HYDROPONIC_FARM",
    "MINING_COMPLEX",
    "MATERIAL_FACTORY"
];

export function createLegacyEngine({ id, name, experimental = false, defaultRules }) {
    function getDefaultState() {
        const levels = {};
        for (const key of Object.keys(BUILDINGS_V02)) {
            levels[key] = STARTER_BUILDINGS_V02.includes(key) ? 1 : 0;
        }
        return {
            simulation: {
                hours: 48,
                stepMinutes: 15,
                acceleration: 1.0,
                corruption: 0.0
            },
            starter: {
                population: 100,
                credits: 500,
                food: 300,
                water: 300,
                materials: 400,
                minerals: 250
            },
            rules: { ...defaultRules },
            levels
        };
    }

    function calculateEnergyBalance(levels, rules) {
        let prod = 0;
        let cons = 0;
        for (const [key, spec] of Object.entries(BUILDINGS_V02)) {
            const level = levels[key] || 0;
            if (level <= 0) continue;
            prod += scaleEnergyInt(spec.baseEnergyProduction, level, rules.levelGrowthBase);
            cons += scaleEnergyInt(spec.baseEnergyConsumption, level, rules.levelGrowthBase);
        }
        const net = prod - cons;
        let efficiency = 1.0;
        if (net < 0 && cons > 0) {
            efficiency = Math.max(rules.minEnergyEfficiency, prod / cons);
        }
        return { production: prod, consumption: cons, net, efficiency, unit: "MW" };
    }

    function calculateWorkforce(population, morale, corruption, levels, rules) {
        let housing = 0;
        let totalSlots = 0;
        let weightedRateSum = 0;

        for (const [key, spec] of Object.entries(BUILDINGS_V02)) {
            const level = levels[key] || 0;
            if (level <= 0) continue;
            housing += scaleLinearExp(spec.baseHousingBonus, level, rules.levelGrowthBase);
            const slots = scaleLinearExp(spec.baseJobSlots, level, rules.levelGrowthBase);
            if (slots > 0) {
                totalSlots += slots;
                weightedRateSum += slots * spec.creditPerWorkerPerHour;
            }
        }

        const employed = Math.min(population, totalSlots);
        const employmentRate = population > 0 ? employed / population : 1.0;
        const avgCreditPerWorker = totalSlots > 0 ? weightedRateSum / totalSlots : 0;
        const grossCreditsPerHour = round4(employed * avgCreditPerWorker);
        const moraleFactor = morale / 100.0;
        const corruptionFactor = Math.max(0, 1.0 - corruption);
        const netCreditsPerHour = round4(grossCreditsPerHour * moraleFactor * corruptionFactor);

        return {
            housingCapacity: round4(housing),
            totalJobSlots: round4(totalSlots),
            employedPopulation: round4(employed),
            employmentRate,
            grossCreditsPerHour,
            publicMaintenancePerHour: 0,
            droneMaintenancePerHour: 0,
            netCreditsPerHour
        };
    }

    function recalculateRates(population, levels, rules) {
        let totalStorage = 0;
        const totalProd = { FOOD: 0, WATER: 0, CONSTRUCTION_MATERIALS: 0, MINERALS: 0 };
        const totalCons = { FOOD: 0, WATER: 0, CONSTRUCTION_MATERIALS: 0, MINERALS: 0 };

        for (const [key, spec] of Object.entries(BUILDINGS_V02)) {
            const level = levels[key] || 0;
            if (level <= 0) continue;
            totalStorage += scaleLinearExp(spec.baseStorageBonus, level, rules.levelGrowthBase);
            for (const [res, base] of Object.entries(spec.baseProductionPerHour)) {
                totalProd[res] += scaleLinearExp(base, level, rules.levelGrowthBase);
            }
            for (const [res, base] of Object.entries(spec.baseConsumptionPerHour)) {
                totalCons[res] += scaleLinearExp(base, level, rules.levelGrowthBase);
            }
        }

        totalCons.FOOD += population * rules.foodPerCapitaPerHour;
        totalCons.WATER += population * rules.waterPerCapitaPerHour;

        const storageCapacity = round4(Math.max(totalStorage, rules.minStorageCapacity));
        for (const res of RESOURCE_KEYS) {
            totalProd[res] = round4(totalProd[res]);
            totalCons[res] = round4(totalCons[res]);
        }
        return { productionPerHour: totalProd, consumptionPerHour: totalCons, storageCapacity };
    }

    function simulate(state) {
        const { simulation, starter, rules, levels } = state;
        const totalHours = Math.max(1, simulation.hours);
        const stepMinutes = Math.max(1, simulation.stepMinutes);
        const acceleration = simulation.acceleration || 1.0;
        const corruption = simulation.corruption || 0.0;

        let population = starter.population;
        let credits = starter.credits;
        let morale = 75.0;
        const amounts = {
            FOOD: starter.food,
            WATER: starter.water,
            CONSTRUCTION_MATERIALS: starter.materials,
            MINERALS: starter.minerals
        };

        const energy = calculateEnergyBalance(levels, rules);
        let rates = recalculateRates(population, levels, rules);
        const wfInitial = calculateWorkforce(population, morale, corruption, levels, rules);

        const series = [{
            hour: 0,
            population,
            housingCapacity: wfInitial.housingCapacity,
            morale,
            credits,
            storageCapacity: rates.storageCapacity,
            amounts: { ...amounts }
        }];

        const stepHoursBase = stepMinutes / 60.0;
        const steps = Math.ceil(totalHours / stepHoursBase);
        const depletionInfo = {};

        for (let i = 1; i <= steps; i++) {
            const realHoursElapsed = Math.min(stepHoursBase, totalHours - (i - 1) * stepHoursBase);
            const currentHour = round4((i - 1) * stepHoursBase + realHoursElapsed);
            const effectiveHours = realHoursElapsed * acceleration;

            for (const res of RESOURCE_KEYS) {
                const effProd = rates.productionPerHour[res] * energy.efficiency;
                const netPerHour = effProd - rates.consumptionPerHour[res];
                let updated = amounts[res] + netPerHour * effectiveHours;

                if (updated < 0) updated = 0;
                else if (updated > rates.storageCapacity && amounts[res] <= rates.storageCapacity) {
                    updated = rates.storageCapacity;
                }
                if (amounts[res] > 0 && updated === 0 && depletionInfo[res] === undefined) {
                    depletionInfo[res] = currentHour;
                }
                amounts[res] = round4(updated);
            }

            const wfBefore = calculateWorkforce(population, morale, corruption, levels, rules);
            const creditsEarned = round4(wfBefore.netCreditsPerHour * effectiveHours);
            if (creditsEarned > 0) {
                credits = round4(credits + creditsEarned);
            }

            const hasFood = amounts.FOOD > 0;
            const hasWater = amounts.WATER > 0;
            const housingCap = wfBefore.housingCapacity;

            if (hasFood && hasWater && population < housingCap) {
                const moraleMultiplier = morale / 75.0;
                const growth = population * rules.basePopGrowthPerHour * moraleMultiplier * effectiveHours;
                population = Math.min(housingCap, population + growth);
            } else if (!hasFood || !hasWater) {
                const loss = population * rules.popStarvationDecayPerHour * effectiveHours;
                population = Math.max(rules.minPopulation, population - loss);
            }
            population = round4(population);

            let nextMorale = 70.0;
            nextMorale += energy.net >= 0 ? 10.0 : -25.0;
            nextMorale += hasFood ? 5.0 : -30.0;
            nextMorale += hasWater ? 5.0 : -30.0;
            nextMorale += (wfBefore.employmentRate - 0.5) * 20.0;
            morale = round2(Math.max(0.0, Math.min(100.0, nextMorale)));

            rates = recalculateRates(population, levels, rules);

            series.push({
                hour: currentHour,
                population,
                housingCapacity: wfBefore.housingCapacity,
                morale,
                credits,
                storageCapacity: rates.storageCapacity,
                amounts: { ...amounts }
            });
        }

        const last = series[series.length - 1];
        const wfFinal = calculateWorkforce(last.population, last.morale, corruption, levels, rules);
        const upgrades = computeUpgrades(state);

        return {
            engineId: id,
            engineName: name,
            experimental,
            populationScale: "UNITS",
            energyUnit: "MW",
            series,
            energy,
            workforceInitial: wfInitial,
            workforceFinal: wfFinal,
            finalRates: rates,
            depletionInfo,
            upgrades
        };
    }

    function computeUpgrades(state) {
        const { simulation, rules, levels } = state;
        const adminLevel = levels.ADMINISTRATIVE_CENTER || 1;
        const adminSpeedBonus = 1.0 + rules.adminCenterSpeedBonusPerLevel * Math.max(0, adminLevel);
        const corruptionFactor = 1.0 + (simulation.corruption || 0);
        const acceleration = simulation.acceleration || 1.0;

        return Object.entries(BUILDINGS_V02).map(([key, spec]) => {
            const level = levels[key] || 0;
            const levelFactor = Math.pow(spec.costMultiplier, level);
            const resourceCosts = {};
            for (const [res, base] of Object.entries(spec.baseResourceCosts)) {
                resourceCosts[res] = Math.ceil(base * levelFactor * corruptionFactor);
            }
            const creditCost = Math.ceil(spec.baseCreditCost * levelFactor * corruptionFactor);
            const rawSec = spec.baseBuildSeconds * Math.pow(spec.timeMultiplier, level);
            const durationSeconds = Math.max(
                rules.minBuildDurationSeconds,
                Math.ceil(((rawSec / adminSpeedBonus) * corruptionFactor) / acceleration)
            );
            return {
                key,
                label: spec.label,
                level,
                spec,
                resourceCosts,
                creditCost,
                durationSeconds
            };
        });
    }

    function toYaml(state) {
        const { simulation, starter, rules, levels } = state;
        const activeStarterBuildings = Object.entries(levels)
            .filter(([key, lvl]) => key === "ADMINISTRATIVE_CENTER" || lvl > 0)
            .map(([key]) => `        - ${key}`)
            .join("\n");

        return `herrcht:
  game:
    acceleration: ${simulation.acceleration}
    starter:
      credits: ${starter.credits}
      food: ${starter.food}
      water: ${starter.water}
      construction-materials: ${starter.materials}
      minerals: ${starter.minerals}
      population: ${starter.population}
      buildings:
${activeStarterBuildings}
    economy:
      rules:
        level-growth-base: ${rules.levelGrowthBase}
        admin-center-speed-bonus-per-level: ${rules.adminCenterSpeedBonusPerLevel}
        min-build-duration-seconds: ${rules.minBuildDurationSeconds}
        food-per-capita-per-hour: ${rules.foodPerCapitaPerHour}
        water-per-capita-per-hour: ${rules.waterPerCapitaPerHour}
        base-pop-growth-per-hour: ${rules.basePopGrowthPerHour}
        pop-starvation-decay-per-hour: ${rules.popStarvationDecayPerHour}
        min-storage-capacity: ${rules.minStorageCapacity}
        min-population: ${rules.minPopulation}
        min-energy-efficiency: ${rules.minEnergyEfficiency}`;
    }

    return {
        id,
        name,
        experimental,
        buildings: BUILDINGS_V02,
        getDefaultState,
        simulate,
        toYaml
    };
}

export const engineV02 = createLegacyEngine({
    id: "v0.2.0",
    name: "v0.2.0 (Legado)",
    experimental: false,
    defaultRules: {
        levelGrowthBase: 1.12,
        adminCenterSpeedBonusPerLevel: 0.08,
        minBuildDurationSeconds: 3,
        foodPerCapitaPerHour: 0.05,
        waterPerCapitaPerHour: 0.05,
        basePopGrowthPerHour: 0.0021,
        popStarvationDecayPerHour: 0.0050,
        minStorageCapacity: 500,
        minPopulation: 10.0,
        minEnergyEfficiency: 0.25
    }
});
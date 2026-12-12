import { clamp, round2, round4, scaleLinearExp } from "../math-utils.js";

export const RESOURCE_KEYS = ["FOOD", "WATER", "CONSTRUCTION_MATERIALS", "MINERALS"];

/**
 * Catálogo calibrado para v0.4.0-exp:
 * - População em BILHÕES (0.0010 = 1 milhão de hab.; 0.0001 = 100 mil hab.)
 * - Energia em TERAWATTS (0.0400 TW = 40 GW; 0.0050 TW = 5 GW)
 * - Setor Público: todas exceto MARKET e INDUSTRY (geram custo operacional em créditos/h)
 * - Setor Privado: MARKET e INDUSTRY (geram receita tributária/comercial por trabalhador/h)
 */
export const BUILDINGS_V04 = {
    ADMINISTRATIVE_CENTER: {
        label: "Centro Administrativo",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 120, MINERALS: 40 },
        baseCreditCost: 100,
        baseBuildSeconds: 60,
        costMultiplier: 1.50,
        timeMultiplier: 1.40,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 0.0050,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 1000,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.0002, // 200 mil servidores administrativos
        publicOperatingCostPerWorkerPerHour: 120.0, // 0.0002 * 120 = 0.024 cr/h (escala com volume)
        publicOperatingBaseCostPerHour: 1.5,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseDroneCapacityBonus: 0 // Concede 5 drones iniciais fixos
    },
    HOUSING: {
        label: "Complexo Habitacional",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 60, MINERALS: 10 },
        baseCreditCost: 40,
        baseBuildSeconds: 40,
        costMultiplier: 1.42,
        timeMultiplier: 1.32,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 0.0040,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonusBi: 0.0025, // 2,5 milhões de habitantes por nível base
        baseJobSlotsBi: 0.0001, // 100 mil servidores de manutenção urbana
        publicOperatingBaseCostPerHour: 0.8,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseDroneCapacityBonus: 0
    },
    POWER_PLANT: {
        label: "Usina de Energia",
        sector: "PUBLIC",
        vital: true,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 70, MINERALS: 30 },
        baseCreditCost: 50,
        baseBuildSeconds: 50,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProductionTW: 0.0600, // 60 GW
        baseEnergyConsumptionTW: 0,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.0001, // 100 mil operadores de usina
        publicOperatingBaseCostPerHour: 1.2,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseDroneCapacityBonus: 0
    },
    WATER_TREATMENT_PLANT: {
        label: "Estação de Tratamento de Água",
        sector: "PUBLIC",
        vital: true,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 65, MINERALS: 20 },
        baseCreditCost: 45,
        baseBuildSeconds: 50,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 0.0060,
        baseProductionPerHour: { WATER: 80 },
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.0001,
        publicOperatingBaseCostPerHour: 1.0,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseDroneCapacityBonus: 0
    },
    HYDROPONIC_FARM: {
        label: "Fazenda Hidropônica",
        sector: "PUBLIC",
        vital: true,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 75, MINERALS: 15 },
        baseCreditCost: 50,
        baseBuildSeconds: 50,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 0.0060,
        baseProductionPerHour: { FOOD: 80 },
        baseConsumptionPerHour: { WATER: 15 },
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.0001,
        publicOperatingBaseCostPerHour: 1.0,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseDroneCapacityBonus: 0
    },
    HOSPITAL: {
        label: "Maternidade & Hospital",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 95, MINERALS: 30 },
        baseCreditCost: 85,
        baseBuildSeconds: 65,
        costMultiplier: 1.46,
        timeMultiplier: 1.36,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 0.0070,
        baseProductionPerHour: {},
        baseConsumptionPerHour: { WATER: 5 },
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.0002, // 200 mil profissionais de saúde
        publicOperatingBaseCostPerHour: 2.2,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0.25,      // +25% natalidade base por nível (escalado)
        mortalityReductionPerLevel: 0.20,  // -20% mortalidade por nível (escalado até cap)
        baseDroneCapacityBonus: 0
    },
    DRONE_HUB: {
        label: "Central de Drones",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 110, MINERALS: 45 },
        baseCreditCost: 90,
        baseBuildSeconds: 60,
        costMultiplier: 1.48,
        timeMultiplier: 1.36,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 0.0050,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.0001,
        publicOperatingBaseCostPerHour: 1.4,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseDroneCapacityBonus: 5 // +5 drones por nível base
    },
    MINING_COMPLEX: {
        label: "Complexo de Mineração",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 80, MINERALS: 25 },
        baseCreditCost: 60,
        baseBuildSeconds: 55,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 0.0080,
        baseProductionPerHour: { MINERALS: 65 },
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.0001,
        publicOperatingBaseCostPerHour: 1.3,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseDroneCapacityBonus: 0
    },
    MATERIAL_FACTORY: {
        label: "Fábrica de Materiais",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 90, MINERALS: 35 },
        baseCreditCost: 70,
        baseBuildSeconds: 60,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 0.0100,
        baseProductionPerHour: { CONSTRUCTION_MATERIALS: 55 },
        baseConsumptionPerHour: { MINERALS: 20 },
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.0001,
        publicOperatingBaseCostPerHour: 1.5,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseDroneCapacityBonus: 0
    },
    WAREHOUSE: {
        label: "Armazém Colonial",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 85, MINERALS: 20 },
        baseCreditCost: 50,
        baseBuildSeconds: 45,
        costMultiplier: 1.48,
        timeMultiplier: 1.30,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 0.0020,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 1500,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.00005, // 50 mil operadores logísticos
        publicOperatingBaseCostPerHour: 0.6,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseDroneCapacityBonus: 0
    },
    MARKET: {
        label: "Mercado Colonial",
        sector: "PRIVATE",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 100, MINERALS: 20 },
        baseCreditCost: 120,
        baseBuildSeconds: 70,
        costMultiplier: 1.48,
        timeMultiplier: 1.35,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 0.0060,
        baseProductionPerHour: {},
        baseConsumptionPerHour: { FOOD: 8, WATER: 8 },
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.0006, // 600 mil trabalhadores comerciais
        publicOperatingBaseCostPerHour: 0,
        creditPerWorkerPerHour: 35000, // 0.0006 Bi * 35.000 = 21.0 cr/h (100% ocupado)
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseDroneCapacityBonus: 0
    },
    INDUSTRY: {
        label: "Indústria Pesada",
        sector: "PRIVATE",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 140, MINERALS: 60 },
        baseCreditCost: 150,
        baseBuildSeconds: 90,
        costMultiplier: 1.50,
        timeMultiplier: 1.38,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 0.0140,
        baseProductionPerHour: {},
        baseConsumptionPerHour: { MINERALS: 15 },
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.0010, // 1 milhão de operários industriais
        publicOperatingBaseCostPerHour: 0,
        creditPerWorkerPerHour: 55000, // 0.0010 Bi * 55.000 = 55.0 cr/h (100% ocupado)
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseDroneCapacityBonus: 0
    }
};

export const STARTER_BUILDINGS_V04 = [
    "ADMINISTRATIVE_CENTER",
    "HOUSING",
    "POWER_PLANT",
    "WATER_TREATMENT_PLANT",
    "HYDROPONIC_FARM",
    "MINING_COMPLEX",
    "MATERIAL_FACTORY",
    "HOSPITAL",
    "MARKET"
];

/**
 * Calcula multiplicadores efetivos de produção e consumo para cada construção,
 * suportando ambos os modelos candidatos da v0.4.0-exp:
 *  - SPLIT_THROTTLE: usageRatio (0..1) + prioridade setor público + divisão proporcional setor privado
 *  - DIRECT_STAFFING: alocação direta de trabalhadores (0..125% das vagas);
 *      <= 100%: prod = O, cons = O
 *      > 100% (overdrive até 125%): prod = 1 + 0.5*(O - 1), cons = 1 + 2.0*(O - 1)
 */
export function resolveBuildingOperations(state) {
    const { rules, levels, usageRatios, staffedRatios, workforceModel } = state;
    const ops = {};

    // Calcula vagas totais de cada estrutura no nível atual
    const slotsByBuilding = {};
    for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
        const level = levels[key] || 0;
        slotsByBuilding[key] = level > 0 ? scaleLinearExp(spec.baseJobSlotsBi, level, rules.levelGrowthBase) : 0;
    }

    if (workforceModel === "DIRECT_STAFFING") {
        // Candidato B: Alocação direta de trabalhadores por estrutura (0% .. 125%)
        for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
            const level = levels[key] || 0;
            if (level <= 0) {
                ops[key] = {
                    level: 0,
                    slotsBi: 0,
                    targetOccupancy: 0,
                    actualOccupancy: 0,
                    workersBi: 0,
                    outputFactor: 0,
                    inputFactor: 0,
                    overdrivePct: 0
                };
                continue;
            }
            const rawTarget = staffedRatios?.[key] ?? 1.0;
            const targetOcc = clamp(rawTarget, 0, rules.maxOverdriveRatio);
            ops[key] = {
                level,
                slotsBi: slotsByBuilding[key],
                targetOccupancy: targetOcc,
                actualOccupancy: targetOcc, // ajustado dinamicamente se população cair
                workersBi: round4(slotsByBuilding[key] * targetOcc),
                outputFactor: 0,
                inputFactor: 0,
                overdrivePct: Math.max(0, (targetOcc - 1.0) * 100)
            };
        }
    } else {
        // Candidato A: Percentual de uso (0..100%) separado da distribuição de trabalhadores
        for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
            const level = levels[key] || 0;
            const ratio = level > 0 ? clamp(usageRatios?.[key] ?? 1.0, 0, 1.0) : 0;
            ops[key] = {
                level,
                slotsBi: round4(slotsByBuilding[key] * ratio),
                targetOccupancy: ratio,
                actualOccupancy: ratio,
                workersBi: 0,
                outputFactor: ratio,
                inputFactor: ratio,
                overdrivePct: 0
            };
        }
    }

    return ops;
}

/**
 * Calcula o piso mínimo de suporte à vida para uma população dada (em Bilhões).
 */
export function computeLifeSupportFloor(populationBi, levels, rules) {
    const foodNeededPerHour = populationBi * rules.foodPerCapitaPerHour;
    const waterForPopPerHour = populationBi * rules.waterPerCapitaPerHour;

    const farmLevel = levels.HYDROPONIC_FARM || 0;
    const waterPlantLevel = levels.WATER_TREATMENT_PLANT || 0;
    const powerPlantLevel = levels.POWER_PLANT || 0;

    const farmMaxFood = scaleLinearExp(BUILDINGS_V04.HYDROPONIC_FARM.baseProductionPerHour.FOOD, farmLevel, rules.levelGrowthBase);
    const farmMaxWaterCons = scaleLinearExp(BUILDINGS_V04.HYDROPONIC_FARM.baseConsumptionPerHour.WATER, farmLevel, rules.levelGrowthBase);
    const waterPlantMaxProd = scaleLinearExp(BUILDINGS_V04.WATER_TREATMENT_PLANT.baseProductionPerHour.WATER, waterPlantLevel, rules.levelGrowthBase);
    const powerPlantMaxProdTW = scaleLinearExp(BUILDINGS_V04.POWER_PLANT.baseEnergyProductionTW, powerPlantLevel, rules.levelGrowthBase);

    const minFarmRatio = farmMaxFood > 0 ? clamp(foodNeededPerHour / farmMaxFood, 0, 1.0) : 0;
    const totalWaterNeeded = waterForPopPerHour + (farmMaxWaterCons * minFarmRatio);
    const minWaterPlantRatio = waterPlantMaxProd > 0 ? clamp(totalWaterNeeded / waterPlantMaxProd, 0, 1.0) : 0;

    const vitalEnergyTW =
        scaleLinearExp(BUILDINGS_V04.HYDROPONIC_FARM.baseEnergyConsumptionTW, farmLevel, rules.levelGrowthBase) * minFarmRatio +
        scaleLinearExp(BUILDINGS_V04.WATER_TREATMENT_PLANT.baseEnergyConsumptionTW, waterPlantLevel, rules.levelGrowthBase) * minWaterPlantRatio;

    const minPowerPlantRatio = powerPlantMaxProdTW > 0 ? clamp(vitalEnergyTW / powerPlantMaxProdTW, 0, 1.0) : 0;

    return {
        HYDROPONIC_FARM: round4(minFarmRatio),
        WATER_TREATMENT_PLANT: round4(minWaterPlantRatio),
        POWER_PLANT: round4(minPowerPlantRatio),
        vitalEnergyTW: round4(vitalEnergyTW)
    };
}

function applyOccupancyCurves(occ) {
    if (occ <= 1.0) {
        return { outputFactor: occ, inputFactor: occ };
    }
    const extra = occ - 1.0; // até +0.25 (125%)
    return {
        outputFactor: 1.0 + 0.5 * extra, // cada worker acima de 100% produz pela metade
        inputFactor: 1.0 + 2.0 * extra   // cada worker acima de 100% consome o dobro
    };
}

export const engineV04Exp = {
    id: "v0.4.0-exp",
    name: "v0.4.0-exp (Experimental)",
    experimental: true,
    buildings: BUILDINGS_V04,

    getDefaultState() {
        const levels = {};
        const usageRatios = {};
        const staffedRatios = {};
        for (const key of Object.keys(BUILDINGS_V04)) {
            const isStarter = STARTER_BUILDINGS_V04.includes(key);
            levels[key] = isStarter ? 1 : 0;
            usageRatios[key] = 1.0;
            staffedRatios[key] = 1.0;
        }
        return {
            workforceModel: "SPLIT_THROTTLE", // "SPLIT_THROTTLE" (Candidato A) | "DIRECT_STAFFING" (Candidato B)
            enforceLifeSupport: true,
            simulation: {
                hours: 48,
                stepMinutes: 15,
                acceleration: 1.0,
                corruption: 0.0
            },
            starter: {
                population: 0.0020, // 2 milhões de habitantes (0.0020 Bi)
                credits: 500,
                food: 300,
                water: 300,
                materials: 400,
                minerals: 250
            },
            rules: {
                levelGrowthBase: 1.12,
                minBuildDurationSeconds: 3,
                foodPerCapitaPerHour: 15000, // 0.0020 Bi * 15000 = 30.0 Comida/h
                waterPerCapitaPerHour: 15000, // 0.0020 Bi * 15000 = 30.0 Água/h
                basePopGrowthPerHour: 0.0082,
                popStarvationDecayPerHour: 0.0195,
                minStorageCapacity: 500,
                minPopulation: 0.0001, // 100 mil sobreviventes
                minEnergyEfficiency: 0.25,
                initialAdminDrones: 5,
                energyPerActiveDroneTW: 0.0010, // 1 GW por drone ativo
                creditCostPerActiveDronePerHour: 2.5,
                maxOverdriveRatio: 1.25
            },
            drones: {
                // Obras simultâneas simuladas durante o período (esforço em drone-segundos)
                activeProjects: [
                    { id: "proj-1", buildingKey: "HOUSING", remainingEffortSec: 3600, assignedDrones: 3 },
                    { id: "proj-2", buildingKey: "POWER_PLANT", remainingEffortSec: 2400, assignedDrones: 2 }
                ]
            },
            levels,
            usageRatios,
            staffedRatios
        };
    },

    simulate(state) {
        const { simulation, starter, rules, levels, workforceModel, enforceLifeSupport } = state;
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

        // Clona projetos de drones para simular conclusão ao longo do horizonte
        const projects = (state.drones?.activeProjects || []).map(p => ({ ...p }));
        const totalDroneCapacity = this.calculateDroneCapacity(levels, rules);

        const evaluateStepSnapshot = (popBi, currentMorale, activeDronesCount) => {
            const lifeFloor = enforceLifeSupport
                ? computeLifeSupportFloor(popBi, levels, rules)
                : { HYDROPONIC_FARM: 0, WATER_TREATMENT_PLANT: 0, POWER_PLANT: 0, vitalEnergyTW: 0 };

            const ops = resolveBuildingOperations(state);

            if (workforceModel === "DIRECT_STAFFING") {
                // Aplica trava de suporte à vida na ocupação mínima e limita pela população total disponível
                let requestedWorkers = 0;
                for (const [key, op] of Object.entries(ops)) {
                    if (op.level <= 0) continue;
                    const minOcc = lifeFloor[key] ?? 0;
                    op.actualOccupancy = Math.max(op.targetOccupancy, minOcc);
                    requestedWorkers += op.slotsBi * op.actualOccupancy;
                }
                const scaleDown = requestedWorkers > popBi && requestedWorkers > 0 ? popBi / requestedWorkers : 1.0;
                for (const [key, op] of Object.entries(ops)) {
                    if (op.level <= 0) continue;
                    op.actualOccupancy = round4(op.actualOccupancy * scaleDown);
                    op.workersBi = round4(op.slotsBi * op.actualOccupancy);
                    const curves = applyOccupancyCurves(op.actualOccupancy);
                    op.outputFactor = curves.outputFactor;
                    op.inputFactor = curves.inputFactor;
                    op.overdrivePct = Math.max(0, (op.actualOccupancy - 1.0) * 100);
                }
            } else {
                // Candidato A: aplica piso de suporte à vida nos usageRatios
                for (const [key, op] of Object.entries(ops)) {
                    if (op.level <= 0) continue;
                    const minRatio = lifeFloor[key] ?? 0;
                    const effRatio = Math.max(op.targetOccupancy, minRatio);
                    op.actualOccupancy = effRatio;
                    op.outputFactor = effRatio;
                    op.inputFactor = effRatio;
                    op.slotsBi = round4(scaleLinearExp(BUILDINGS_V04[key].baseJobSlotsBi, op.level, rules.levelGrowthBase) * effRatio);
                }
            }

            // Energia em TW (estruturas + drones ativos)
            let energyProdTW = 0;
            let energyConsTW = activeDronesCount * rules.energyPerActiveDroneTW;
            for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
                const op = ops[key];
                if (!op || op.level <= 0) continue;
                energyProdTW += scaleLinearExp(spec.baseEnergyProductionTW, op.level, rules.levelGrowthBase) * op.outputFactor;
                energyConsTW += scaleLinearExp(spec.baseEnergyConsumptionTW, op.level, rules.levelGrowthBase) * op.inputFactor;
            }
            energyProdTW = round4(energyProdTW);
            energyConsTW = round4(energyConsTW);
            const energyNetTW = round4(energyProdTW - energyConsTW);
            const energyEfficiency = (energyNetTW < 0 && energyConsTW > 0)
                ? Math.max(rules.minEnergyEfficiency, energyProdTW / energyConsTW)
                : 1.0;

            // Taxas de recursos e armazenamento
            let totalStorage = 0;
            const prodPerHour = { FOOD: 0, WATER: 0, CONSTRUCTION_MATERIALS: 0, MINERALS: 0 };
            const consPerHour = { FOOD: 0, WATER: 0, CONSTRUCTION_MATERIALS: 0, MINERALS: 0 };

            for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
                const op = ops[key];
                if (!op || op.level <= 0) continue;
                totalStorage += scaleLinearExp(spec.baseStorageBonus, op.level, rules.levelGrowthBase);
                for (const [res, base] of Object.entries(spec.baseProductionPerHour)) {
                    prodPerHour[res] += scaleLinearExp(base, op.level, rules.levelGrowthBase) * op.outputFactor;
                }
                for (const [res, base] of Object.entries(spec.baseConsumptionPerHour)) {
                    consPerHour[res] += scaleLinearExp(base, op.level, rules.levelGrowthBase) * op.inputFactor;
                }
            }
            consPerHour.FOOD += popBi * rules.foodPerCapitaPerHour;
            consPerHour.WATER += popBi * rules.waterPerCapitaPerHour;

            const storageCapacity = round4(Math.max(totalStorage, rules.minStorageCapacity));
            for (const res of RESOURCE_KEYS) {
                prodPerHour[res] = round4(prodPerHour[res]);
                consPerHour[res] = round4(consPerHour[res]);
            }

            // Mão de obra, Setor Público vs Privado, e Créditos
            let housingCapBi = 0;
            let publicSlotsBi = 0;
            let publicWorkersBi = 0;
            let publicMaintenancePerHour = 0;
            let privateSlotsBi = 0;
            let privateWorkersBi = 0;
            let grossPrivateCreditsPerHour = 0;

            for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
                const op = ops[key];
                if (!op || op.level <= 0) continue;
                housingCapBi += scaleLinearExp(spec.baseHousingBonusBi, op.level, rules.levelGrowthBase);
            }

            if (workforceModel === "DIRECT_STAFFING") {
                for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
                    const op = ops[key];
                    if (!op || op.level <= 0) continue;
                    if (spec.sector === "PUBLIC") {
                        publicSlotsBi += op.slotsBi;
                        publicWorkersBi += op.workersBi;
                        publicMaintenancePerHour += scaleLinearExp(spec.publicOperatingBaseCostPerHour, op.level, rules.levelGrowthBase) * op.inputFactor;
                    } else {
                        privateSlotsBi += op.slotsBi;
                        privateWorkersBi += op.workersBi;
                        // Receita escala com outputFactor (overdrive >100% dá metade do ganho extra)
                        const effectiveOutputWorkers = op.slotsBi * op.outputFactor;
                        grossPrivateCreditsPerHour += effectiveOutputWorkers * spec.creditPerWorkerPerHour;
                    }
                }
            } else {
                // Candidato A: Setor Público preenchido primeiro; remanescente dividido proporcionalmente entre MARKET e INDUSTRY
                for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
                    const op = ops[key];
                    if (!op || op.level <= 0) continue;
                    if (spec.sector === "PUBLIC") {
                        publicSlotsBi += op.slotsBi;
                        publicMaintenancePerHour += scaleLinearExp(spec.publicOperatingBaseCostPerHour, op.level, rules.levelGrowthBase) * op.inputFactor;
                    } else {
                        privateSlotsBi += op.slotsBi;
                    }
                }

                publicWorkersBi = Math.min(popBi, publicSlotsBi);
                const remainingPopBi = Math.max(0, popBi - publicWorkersBi);
                const privateOccupancy = privateSlotsBi > 0 ? Math.min(1.0, remainingPopBi / privateSlotsBi) : 0;

                for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
                    const op = ops[key];
                    if (!op || op.level <= 0) continue;
                    if (spec.sector === "PUBLIC") {
                        op.workersBi = publicSlotsBi > 0 ? round4(op.slotsBi * (publicWorkersBi / publicSlotsBi)) : 0;
                    } else {
                        op.workersBi = round4(op.slotsBi * privateOccupancy);
                        grossPrivateCreditsPerHour += op.workersBi * spec.creditPerWorkerPerHour;
                    }
                }
                privateWorkersBi = round4(privateSlotsBi * privateOccupancy);
            }

            const employedBi = round4(publicWorkersBi + privateWorkersBi);
            const totalSlotsBi = round4(publicSlotsBi + privateSlotsBi);
            const employmentRate = popBi > 0 ? clamp(employedBi / popBi, 0, 1.0) : 1.0;

            const moraleFactor = currentMorale / 100.0;
            const corruptionFactor = Math.max(0, 1.0 - corruption);
            const netPrivateRevenue = grossPrivateCreditsPerHour * moraleFactor * corruptionFactor;
            const droneMaintenancePerHour = activeDronesCount * rules.creditCostPerActiveDronePerHour;
            const netCreditsPerHour = round4(netPrivateRevenue - publicMaintenancePerHour - droneMaintenancePerHour);

            // Modificadores do Hospital
            const hospOp = ops.HOSPITAL;
            const hospSpec = BUILDINGS_V04.HOSPITAL;
            const birthBonus = (hospOp && hospOp.level > 0)
                ? scaleLinearExp(hospSpec.birthRateBonusPerLevel, hospOp.level, rules.levelGrowthBase) * hospOp.outputFactor
                : 0;
            const rawMortRed = (hospOp && hospOp.level > 0)
                ? scaleLinearExp(hospSpec.mortalityReductionPerLevel, hospOp.level, rules.levelGrowthBase) * hospOp.outputFactor
                : 0;
            const mortalityReduction = clamp(rawMortRed, 0, 0.85);

            return {
                lifeFloor,
                ops,
                energy: {
                    production: energyProdTW,
                    consumption: energyConsTW,
                    net: energyNetTW,
                    efficiency: energyEfficiency,
                    unit: "TW"
                },
                rates: { productionPerHour: prodPerHour, consumptionPerHour: consPerHour, storageCapacity },
                workforce: {
                    housingCapacity: round4(housingCapBi),
                    totalJobSlots: totalSlotsBi,
                    publicSlots: round4(publicSlotsBi),
                    publicWorkers: round4(publicWorkersBi),
                    privateSlots: round4(privateSlotsBi),
                    privateWorkers: round4(privateWorkersBi),
                    employedPopulation: employedBi,
                    employmentRate,
                    grossCreditsPerHour: round4(grossPrivateCreditsPerHour),
                    publicMaintenancePerHour: round4(publicMaintenancePerHour),
                    droneMaintenancePerHour: round4(droneMaintenancePerHour),
                    netCreditsPerHour
                },
                demographics: {
                    birthBonus: round4(birthBonus),
                    mortalityReduction: round4(mortalityReduction)
                }
            };
        };

        const activeDronesAt = () => {
            let used = 0;
            for (const p of projects) {
                if (p.remainingEffortSec > 0 && p.assignedDrones > 0) {
                    used += p.assignedDrones;
                }
            }
            return Math.min(totalDroneCapacity, used);
        };

        const snapInitial = evaluateStepSnapshot(population, morale, activeDronesAt());
        const series = [{
            hour: 0,
            population,
            housingCapacity: snapInitial.workforce.housingCapacity,
            morale,
            credits,
            storageCapacity: snapInitial.rates.storageCapacity,
            activeDrones: activeDronesAt(),
            amounts: { ...amounts }
        }];

        const stepHoursBase = stepMinutes / 60.0;
        const steps = Math.ceil(totalHours / stepHoursBase);
        const depletionInfo = {};

        for (let i = 1; i <= steps; i++) {
            const realHoursElapsed = Math.min(stepHoursBase, totalHours - (i - 1) * stepHoursBase);
            const currentHour = round4((i - 1) * stepHoursBase + realHoursElapsed);
            const effectiveHours = realHoursElapsed * acceleration;
            const effectiveSeconds = effectiveHours * 3600;

            const activeDrones = activeDronesAt();
            const snap = evaluateStepSnapshot(population, morale, activeDrones);

            // 1. Recursos
            for (const res of RESOURCE_KEYS) {
                const effProd = snap.rates.productionPerHour[res] * snap.energy.efficiency;
                const netPerHour = effProd - snap.rates.consumptionPerHour[res];
                let updated = amounts[res] + netPerHour * effectiveHours;
                if (updated < 0) updated = 0;
                else if (updated > snap.rates.storageCapacity && amounts[res] <= snap.rates.storageCapacity) {
                    updated = snap.rates.storageCapacity;
                }
                if (amounts[res] > 0 && updated === 0 && depletionInfo[res] === undefined) {
                    depletionInfo[res] = currentHour;
                }
                amounts[res] = round4(updated);
            }

            // 2. Créditos líquidos (pode ser negativo se despesa pública + drones > receita privada)
            credits = round4(credits + snap.workforce.netCreditsPerHour * effectiveHours);

            // 3. Progresso das obras dos drones (WorkEffort)
            for (const p of projects) {
                if (p.remainingEffortSec > 0 && p.assignedDrones > 0) {
                    const effortDone = p.assignedDrones * snap.energy.efficiency * effectiveSeconds;
                    p.remainingEffortSec = Math.max(0, round4(p.remainingEffortSec - effortDone));
                }
            }

            // 4. População (com bônus de natalidade e redução de mortalidade do Hospital) e Moral
            const hasFood = amounts.FOOD > 0;
            const hasWater = amounts.WATER > 0;
            const housingCap = snap.workforce.housingCapacity;

            if (hasFood && hasWater && population < housingCap) {
                const moraleMultiplier = morale / 75.0;
                const effectiveBirthRate = rules.basePopGrowthPerHour * (1.0 + snap.demographics.birthBonus);
                const growth = population * effectiveBirthRate * moraleMultiplier * effectiveHours;
                population = Math.min(housingCap, population + growth);
            } else if (!hasFood || !hasWater) {
                const effectiveDecayRate = rules.popStarvationDecayPerHour * (1.0 - snap.demographics.mortalityReduction);
                const loss = population * effectiveDecayRate * effectiveHours;
                population = Math.max(rules.minPopulation, population - loss);
            }
            population = round4(population);

            let nextMorale = 70.0;
            nextMorale += snap.energy.net >= 0 ? 10.0 : -25.0;
            nextMorale += hasFood ? 5.0 : -30.0;
            nextMorale += hasWater ? 5.0 : -30.0;
            nextMorale += (snap.workforce.employmentRate - 0.5) * 20.0;
            morale = round2(clamp(nextMorale, 0.0, 100.0));

            series.push({
                hour: currentHour,
                population,
                housingCapacity: housingCap,
                morale,
                credits,
                storageCapacity: snap.rates.storageCapacity,
                activeDrones,
                amounts: { ...amounts }
            });
        }

        const last = series[series.length - 1];
        const snapFinal = evaluateStepSnapshot(last.population, last.morale, activeDronesAt());

        return {
            engineId: this.id,
            engineName: this.name,
            experimental: true,
            workforceModel,
            populationScale: "BILLIONS",
            energyUnit: "TW",
            series,
            energy: snapFinal.energy,
            workforceInitial: snapInitial.workforce,
            workforceFinal: snapFinal.workforce,
            demographicsFinal: snapFinal.demographics,
            lifeFloorFinal: snapFinal.lifeFloor,
            buildingOperationsFinal: snapFinal.ops,
            finalRates: snapFinal.rates,
            depletionInfo,
            droneSummary: {
                totalCapacity: totalDroneCapacity,
                activeAtStart: snapInitial.workforce.droneMaintenancePerHour > 0
                    ? Math.round(snapInitial.workforce.droneMaintenancePerHour / rules.creditCostPerActiveDronePerHour)
                    : 0,
                projectsFinal: projects
            },
            upgrades: this.computeUpgrades(state)
        };
    },

    calculateDroneCapacity(levels, rules) {
        const adminLevel = levels.ADMINISTRATIVE_CENTER || 0;
        const initialBonus = adminLevel > 0 ? rules.initialAdminDrones : 0;
        const hubLevel = levels.DRONE_HUB || 0;
        const hubBonus = hubLevel > 0
            ? Math.floor(scaleLinearExp(BUILDINGS_V04.DRONE_HUB.baseDroneCapacityBonus, hubLevel, rules.levelGrowthBase))
            : 0;
        return initialBonus + hubBonus;
    },

    computeUpgrades(state) {
        const { simulation, rules, levels } = state;
        const corruptionFactor = 1.0 + (simulation.corruption || 0);
        const acceleration = simulation.acceleration || 1.0;
        const totalDrones = Math.max(1, this.calculateDroneCapacity(levels, rules));

        return Object.entries(BUILDINGS_V04).map(([key, spec]) => {
            const level = levels[key] || 0;
            const levelFactor = Math.pow(spec.costMultiplier, level);
            const resourceCosts = {};
            for (const [res, base] of Object.entries(spec.baseResourceCosts)) {
                resourceCosts[res] = Math.ceil(base * levelFactor * corruptionFactor);
            }
            const creditCost = Math.ceil(spec.baseCreditCost * levelFactor * corruptionFactor);
            const rawEffort = spec.baseBuildSeconds * Math.pow(spec.timeMultiplier, level);
            const effortDroneSec = Math.max(
                rules.minBuildDurationSeconds,
                Math.ceil((rawEffort * corruptionFactor) / acceleration)
            );
            return {
                key,
                label: spec.label,
                sector: spec.sector,
                level,
                spec,
                resourceCosts,
                creditCost,
                effortDroneSec,
                durationWith1DroneSec: effortDroneSec,
                durationWithMaxDronesSec: Math.ceil(effortDroneSec / totalDrones)
            };
        });
    },

    toYaml(state) {
        const { simulation, starter, rules, levels, workforceModel } = state;
        const activeStarterBuildings = Object.entries(levels)
            .filter(([key, lvl]) => key === "ADMINISTRATIVE_CENTER" || lvl > 0)
            .map(([key]) => `        - ${key}`)
            .join("\n");

        return `# EXPERIMENTAL v0.4.0-exp (${workforceModel})
herrcht:
  game:
    acceleration: ${simulation.acceleration}
    starter:
      credits: ${starter.credits}
      food: ${starter.food}
      water: ${starter.water}
      construction-materials: ${starter.materials}
      minerals: ${starter.minerals}
      population-billions: ${starter.population}
      buildings:
${activeStarterBuildings}
    economy:
      rules:
        workforce-model: ${workforceModel}
        level-growth-base: ${rules.levelGrowthBase}
        min-build-duration-seconds: ${rules.minBuildDurationSeconds}
        food-per-capita-per-hour: ${rules.foodPerCapitaPerHour}
        water-per-capita-per-hour: ${rules.waterPerCapitaPerHour}
        base-pop-growth-per-hour: ${rules.basePopGrowthPerHour}
        pop-starvation-decay-per-hour: ${rules.popStarvationDecayPerHour}
        min-storage-capacity: ${rules.minStorageCapacity}
        min-population-billions: ${rules.minPopulation}
        min-energy-efficiency: ${rules.minEnergyEfficiency}
        initial-admin-drones: ${rules.initialAdminDrones}
        energy-per-active-drone-tw: ${rules.energyPerActiveDroneTW}
        credit-cost-per-active-drone-per-hour: ${rules.creditCostPerActiveDronePerHour}
        max-overdrive-ratio: ${rules.maxOverdriveRatio}`;
    }
};
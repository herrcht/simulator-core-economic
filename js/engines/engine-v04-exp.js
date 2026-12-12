import { clamp, round2, round4, scaleLinearExp } from "../math-utils.js";

export const RESOURCE_KEYS = ["FOOD", "WATER", "CONSTRUCTION_MATERIALS", "MINERALS"];

/**
 * Calcula os fatores assimétricos de operação:
 * - De 0% a 100% (0.0 .. 1.0): normal (1:1).
 * - De 100% a 125% (1.0 .. 1.25): Modo Overdrive:
 *   - outputFactor (bônus positivo): 1.0 + (overdrive * 0.5)  -> 101% = 100,5% | 125% = 112,5%
 *   - inputFactor  (custo/negativo): 1.0 + (overdrive * 2.0)  -> 101% = 102,0% | 125% = 150,0%
 */
export function computeAsymmetricFactors(ratio) {
    const r = clamp(ratio, 0, 1.25);
    if (r <= 0) {
        return {
            effectiveRatio: 0,
            overdrive: false,
            outputFactor: 0,
            inputFactor: 0
        };
    }
    if (r <= 1.0) {
        return {
            effectiveRatio: round4(r),
            overdrive: false,
            outputFactor: round4(r),
            inputFactor: round4(r)
        };
    }
    const excess = r - 1.0;
    return {
        effectiveRatio: round4(r),
        overdrive: true,
        outputFactor: round4(1.0 + excess * 0.5),
        inputFactor: round4(1.0 + excess * 2.0)
    };
}

/**
 * Catálogo v0.4.0-exp com a MESMA base matemática e coeficientes de v0.2.0 / v0.3.x,
 * apenas com mudança visual de escala:
 * - População, Habitação, Cobertura Médica e Vagas em BILHÕES (100 = 100 Bi; 10 = 10 Bi; 0.1 = 0,1 Bi)
 * - Energia em TERAWATTS (40 = 40 TW; 5 = 5 TW)
 * - Setor Público: todas exceto MARKET e INDUSTRY (custo operacional em créditos/h)
 * - Setor Privado: MARKET e INDUSTRY (receita comercial/industrial por trabalhador/h)
 */
export const BUILDINGS_V04 = {
    ADMINISTRATIVE_CENTER: {
        label: "Centro Administrativo",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 180, MINERALS: 40 },
        baseCreditCost: 327,
        baseBuildSeconds: 60,
        costMultiplier: 1.50,
        timeMultiplier: 1.40,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 10,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 1000,
        baseHousingBonusBi: 25,
        baseJobSlotsBi: 1,
        publicOperatingBaseCostPerHour: 15,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseHealthCoverageBi: 0,
        baseDroneCapacityBonus: 0
    },
    HOUSING: {
        label: "Complexo Habitacional",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 60, MINERALS: 10 },
        baseCreditCost: 84,
        baseBuildSeconds: 40,
        costMultiplier: 1.42,
        timeMultiplier: 1.32,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 4,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonusBi: 150,
        baseJobSlotsBi: 0.0005,
        publicOperatingBaseCostPerHour: 0.8,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseHealthCoverageBi: 0,
        baseDroneCapacityBonus: 0
    },
    POWER_PLANT: {
        label: "Usina de Energia",
        sector: "PUBLIC",
        vital: true,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 15, MINERALS: 10 },
        baseCreditCost: 17,
        baseBuildSeconds: 50,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProductionTW: 40,
        baseEnergyConsumptionTW: 0,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.5,
        publicOperatingBaseCostPerHour: 1.2,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseHealthCoverageBi: 0,
        baseDroneCapacityBonus: 0
    },
    WATER_TREATMENT_PLANT: {
        label: "Estação de Tratamento de Água",
        sector: "PUBLIC",
        vital: true,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 15, MINERALS: 10 },
        baseCreditCost: 13,
        baseBuildSeconds: 50,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 4,
        baseProductionPerHour: { WATER: 60 },
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.005,
        publicOperatingBaseCostPerHour: 1.0,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseHealthCoverageBi: 0,
        baseDroneCapacityBonus: 0
    },
    HYDROPONIC_FARM: {
        label: "Fazenda Hidropônica",
        sector: "PUBLIC",
        vital: true,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 18, MINERALS: 10 },
        baseCreditCost: 12,
        baseBuildSeconds: 50,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 7,
        baseProductionPerHour: { FOOD: 75 },
        baseConsumptionPerHour: { WATER: 15 },
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.0001,
        publicOperatingBaseCostPerHour: 1.0,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseHealthCoverageBi: 0,
        baseDroneCapacityBonus: 0
    },
    HOSPITAL: {
        label: "Maternidade & Hospital",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 120, MINERALS: 55 },
        baseCreditCost: 185,
        baseBuildSeconds: 65,
        costMultiplier: 1.46,
        timeMultiplier: 1.36,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 7,
        baseProductionPerHour: {},
        baseConsumptionPerHour: { WATER: 5 },
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.1,
        publicOperatingBaseCostPerHour: 2.2,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0.25,      // +25% natalidade base por nível (escalado)
        mortalityReductionPerLevel: 0.20,  // -20% mortalidade por nível (escalado até cap)
        baseHealthCoverageBi: 150,         // Atende até 150 bilhões de hab. no nível 1 (100% ativo)
        baseDroneCapacityBonus: 0
    },
    DRONE_HUB: {
        label: "Central de Drones",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 250, MINERALS: 50 },
        baseCreditCost: 250,
        baseBuildSeconds: 60,
        costMultiplier: 1.48,
        timeMultiplier: 1.36,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 5,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.1,
        publicOperatingBaseCostPerHour: 1.4,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseHealthCoverageBi: 0,
        baseDroneCapacityBonus: 5
    },
    MINING_COMPLEX: {
        label: "Complexo de Mineração",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 12, MINERALS: 5 },
        baseCreditCost: 15,
        baseBuildSeconds: 60,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 8,
        baseProductionPerHour: { MINERALS: 55 },
        baseConsumptionPerHour: {},
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.5,
        publicOperatingBaseCostPerHour: 1.3,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseHealthCoverageBi: 0,
        baseDroneCapacityBonus: 0
    },
    MATERIAL_FACTORY: {
        label: "Fábrica de Materiais",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 15, MINERALS: 10 },
        baseCreditCost: 15,
        baseBuildSeconds: 60,
        costMultiplier: 1.45,
        timeMultiplier: 1.35,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 10,
        baseProductionPerHour: { CONSTRUCTION_MATERIALS: 45 },
        baseConsumptionPerHour: { MINERALS: 20 },
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.1,
        publicOperatingBaseCostPerHour: 1.5,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseHealthCoverageBi: 0,
        baseDroneCapacityBonus: 0
    },
    WAREHOUSE: {
        label: "Armazém Planetário",
        sector: "PUBLIC",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 100, MINERALS: 20 },
        baseCreditCost: 60,
        baseBuildSeconds: 50,
        costMultiplier: 1.48,
        timeMultiplier: 1.30,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 2,
        baseProductionPerHour: {},
        baseConsumptionPerHour: {},
        baseStorageBonus: 1500,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 0.005,
        publicOperatingBaseCostPerHour: 1,
        creditPerWorkerPerHour: 0,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseHealthCoverageBi: 0,
        baseDroneCapacityBonus: 0
    },
    MARKET: {
        label: "Mercado Colonial",
        sector: "PRIVATE",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 20, MINERALS: 5 },
        baseCreditCost: 12,
        baseBuildSeconds: 35,
        costMultiplier: 1.48,
        timeMultiplier: 1.35,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 4,
        baseProductionPerHour: {},
        baseConsumptionPerHour: { FOOD: 3, WATER: 2 },
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 150,
        publicOperatingBaseCostPerHour: 0,
        creditPerWorkerPerHour: 400,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseHealthCoverageBi: 0,
        baseDroneCapacityBonus: 0
    },
    INDUSTRY: {
        label: "Indústria Pesada",
        sector: "PRIVATE",
        vital: false,
        baseResourceCosts: { CONSTRUCTION_MATERIALS: 12, MINERALS: 5 },
        baseCreditCost: 10,
        baseBuildSeconds: 90,
        costMultiplier: 1.50,
        timeMultiplier: 1.38,
        baseEnergyProductionTW: 0,
        baseEnergyConsumptionTW: 14,
        baseProductionPerHour: {},
        baseConsumptionPerHour: { MINERALS: 15 },
        baseStorageBonus: 0,
        baseHousingBonusBi: 0,
        baseJobSlotsBi: 200,
        publicOperatingBaseCostPerHour: 0,
        creditPerWorkerPerHour: 450,
        birthRateBonusPerLevel: 0,
        mortalityReductionPerLevel: 0,
        baseHealthCoverageBi: 0,
        baseDroneCapacityBonus: 0
    }
};

export const STARTER_BUILDINGS_V04 = [
    "ADMINISTRATIVE_CENTER",
    "POWER_PLANT"
];

/**
 * Inicializa as operações de cada estrutura com suporte ao Modo Overdrive (100%..125%).
 * Quando ratio = 0%, a estrutura comporta-se como inexistente (active = false).
 */
export function resolveBuildingOperations(state) {
    const { levels, usageRatios, staffedRatios, workforceModel, rules } = state;
    const ops = {};

    for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
        const level = levels[key] || 0;
        const maxSlotsBi = level > 0 ? scaleLinearExp(spec.baseJobSlotsBi, level, rules.levelGrowthBase) : 0;

        if (level <= 0) {
            ops[key] = {
                level: 0,
                active: false,
                overdrive: false,
                maxSlotsBi: 0,
                slotsBi: 0,
                targetOccupancy: 0,
                actualOccupancy: 0,
                workersBi: 0,
                outputFactor: 0,
                inputFactor: 0
            };
            continue;
        }

        const rawRatio = workforceModel === "DIRECT_STAFFING"
            ? (staffedRatios?.[key] ?? 1.0)
            : (usageRatios?.[key] ?? 1.0);

        const targetOcc = clamp(rawRatio, 0, 1.25);
        const factors = computeAsymmetricFactors(targetOcc);

        ops[key] = {
            level,
            active: targetOcc > 0,
            overdrive: factors.overdrive,
            maxSlotsBi,
            slotsBi: workforceModel === "DIRECT_STAFFING"
                ? round4(maxSlotsBi * Math.max(1.0, targetOcc))
                : round4(maxSlotsBi * factors.outputFactor),
            targetOccupancy: targetOcc,
            actualOccupancy: targetOcc,
            workersBi: workforceModel === "DIRECT_STAFFING" ? round4(maxSlotsBi * targetOcc) : 0,
            outputFactor: factors.outputFactor,
            inputFactor: factors.inputFactor
        };
    }

    return ops;
}

/**
 * Converte um outputFactor desejado (razão mínima de produção necessária) no ratio mínimo
 * correspondente, levando em conta que acima de 1.0 (overdrive) cada 1% de produção exige 2% de ratio.
 */
function requiredRatioForOutput(minOutputNeeded) {
    if (minOutputNeeded <= 0) return 0;
    if (minOutputNeeded <= 1.0) return round4(minOutputNeeded);
    const neededExcess = (minOutputNeeded - 1.0) * 2.0;
    return round4(clamp(1.0 + neededExcess, 0, 1.25));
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

    const minFarmOutput = farmMaxFood > 0 ? foodNeededPerHour / farmMaxFood : 0;
    const minFarmRatio = requiredRatioForOutput(minFarmOutput);
    const farmFactors = computeAsymmetricFactors(minFarmRatio);

    const totalWaterNeeded = waterForPopPerHour + (farmMaxWaterCons * farmFactors.inputFactor);
    const minWaterOutput = waterPlantMaxProd > 0 ? totalWaterNeeded / waterPlantMaxProd : 0;
    const minWaterPlantRatio = requiredRatioForOutput(minWaterOutput);
    const waterFactors = computeAsymmetricFactors(minWaterPlantRatio);

    const vitalEnergyTW =
        scaleLinearExp(BUILDINGS_V04.HYDROPONIC_FARM.baseEnergyConsumptionTW, farmLevel, rules.levelGrowthBase) * farmFactors.inputFactor +
        scaleLinearExp(BUILDINGS_V04.WATER_TREATMENT_PLANT.baseEnergyConsumptionTW, waterPlantLevel, rules.levelGrowthBase) * waterFactors.inputFactor;

    const minPowerOutput = powerPlantMaxProdTW > 0 ? vitalEnergyTW / powerPlantMaxProdTW : 0;
    const minPowerPlantRatio = requiredRatioForOutput(minPowerOutput);

    return {
        HYDROPONIC_FARM: minFarmRatio,
        WATER_TREATMENT_PLANT: minWaterPlantRatio,
        POWER_PLANT: minPowerPlantRatio,
        vitalEnergyTW: round4(vitalEnergyTW)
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
                population: 10, // 10 bilhões (mesmo valor numérico dos motores anteriores; pode reduzir para 10 ou 0.1)
                credits: 5000,
                food: 20,
                water: 20,
                materials: 750,
                minerals: 750
            },
            rules: {
                levelGrowthBase: 1.12,
                minBuildDurationSeconds: 3,
                foodPerCapitaPerHour: 0.05,
                waterPerCapitaPerHour: 0.05,
                basePopGrowthPerHour: 0.0082,
                popStarvationDecayPerHour: 0.0195,
                hospitalMissingBirthPenalty: 0.30,      // -30% natalidade sem hospital/cobertura 0%
                hospitalMissingMortalityPenalty: 0.30,  // +30% mortalidade por escassez sem hospital
                minStorageCapacity: 500,
                minPopulation: 0.5, // 0.5 bilhões de sobreviventes (mesmo valor mínimo dos motores anteriores)
                minEnergyEfficiency: 0.25,
                initialAdminDrones: 5,
                energyPerActiveDroneTW: 1,
                creditCostPerActiveDronePerHour: 2.5
            },
            drones: {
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

        const projects = (state.drones?.activeProjects || []).map(p => ({ ...p }));

        const getEffectiveDroneCapacity = (opsSnapshot) => {
            const adminOp = opsSnapshot.ADMINISTRATIVE_CENTER;
            const initialBonus = (adminOp && adminOp.active) ? rules.initialAdminDrones : 0;
            const hubOp = opsSnapshot.DRONE_HUB;
            const hubBonus = (hubOp && hubOp.active)
                ? Math.floor(scaleLinearExp(BUILDINGS_V04.DRONE_HUB.baseDroneCapacityBonus, hubOp.level, rules.levelGrowthBase) * hubOp.outputFactor)
                : 0;
            return initialBonus + hubBonus;
        };

        const activeDronesAt = (droneCap) => {
            let used = 0;
            for (const p of projects) {
                if (p.remainingEffortSec > 0 && p.assignedDrones > 0) {
                    used += p.assignedDrones;
                }
            }
            return Math.min(droneCap, used);
        };

        const evaluateStepSnapshot = (popBi, currentMorale) => {
            const lifeFloor = enforceLifeSupport
                ? computeLifeSupportFloor(popBi, levels, rules)
                : { HYDROPONIC_FARM: 0, WATER_TREATMENT_PLANT: 0, POWER_PLANT: 0, vitalEnergyTW: 0 };

            const ops = resolveBuildingOperations(state);

            if (workforceModel === "DIRECT_STAFFING") {
                // Candidato B:
                // 1. Setor Público tem prioridade; se popBi < demanda pública, escala o público proporcionalmente e zera o privado.
                // 2. Se popBi >= demanda pública, atende 100% do público solicitado e puxa o Setor Privado para baixo de forma uniforme.
                let requestedPublicBi = 0;
                let requestedPrivateBi = 0;

                for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
                    const op = ops[key];
                    if (!op || op.level <= 0) continue;
                    const minOcc = lifeFloor[key] ?? 0;
                    const desiredOcc = clamp(Math.max(op.targetOccupancy, minOcc), 0, 1.25);
                    op.actualOccupancy = desiredOcc;

                    if (spec.sector === "PUBLIC") {
                        requestedPublicBi += op.maxSlotsBi * desiredOcc;
                    } else {
                        requestedPrivateBi += op.maxSlotsBi * desiredOcc;
                    }
                }

                const publicScale = requestedPublicBi > popBi && requestedPublicBi > 0
                    ? popBi / requestedPublicBi
                    : 1.0;

                const allocatedPublicBi = requestedPublicBi * publicScale;
                const remainingPopForPrivateBi = Math.max(0, popBi - allocatedPublicBi);

                const privateScale = requestedPrivateBi > remainingPopForPrivateBi && requestedPrivateBi > 0
                    ? remainingPopForPrivateBi / requestedPrivateBi
                    : 1.0;

                for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
                    const op = ops[key];
                    if (!op || op.level <= 0) continue;

                    const sectorScale = spec.sector === "PUBLIC" ? publicScale : privateScale;
                    const effOcc = round4(clamp(op.actualOccupancy * sectorScale, 0, 1.25));
                    const factors = computeAsymmetricFactors(effOcc);

                    op.actualOccupancy = effOcc;
                    op.active = effOcc > 0;
                    op.overdrive = factors.overdrive;
                    op.workersBi = round4(op.maxSlotsBi * effOcc);
                    op.slotsBi = round4(op.maxSlotsBi * Math.max(1.0, effOcc));
                    op.outputFactor = factors.outputFactor;
                    op.inputFactor = factors.inputFactor;
                }
            } else {
                // Candidato A: percentual de uso (0..1.25); 0% desativa a estrutura; >100% ativa Modo Overdrive
                for (const [key, op] of Object.entries(ops)) {
                    if (!op || op.level <= 0) continue;
                    const minRatio = lifeFloor[key] ?? 0;
                    const effRatio = round4(clamp(Math.max(op.targetOccupancy, minRatio), 0, 1.25));
                    const factors = computeAsymmetricFactors(effRatio);

                    op.actualOccupancy = effRatio;
                    op.active = effRatio > 0;
                    op.overdrive = factors.overdrive;
                    op.outputFactor = factors.outputFactor;
                    op.inputFactor = factors.inputFactor;
                    op.slotsBi = round4(op.maxSlotsBi * factors.outputFactor);
                }
            }

            const effectiveDroneCap = getEffectiveDroneCapacity(ops);
            const activeDronesCount = activeDronesAt(effectiveDroneCap);

            // Energia em TW: produção usa outputFactor (+50% excesso no overdrive), consumo usa inputFactor (+200% excesso no overdrive)
            let energyProdTW = 0;
            let energyConsTW = activeDronesCount * rules.energyPerActiveDroneTW;
            for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
                const op = ops[key];
                if (!op || !op.active) continue;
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
                if (!op || !op.active) continue;
                totalStorage += scaleLinearExp(spec.baseStorageBonus, op.level, rules.levelGrowthBase) * op.outputFactor;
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
            let overdriveBuildingsCount = 0;

            for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
                const op = ops[key];
                if (!op || !op.active) continue;
                if (op.overdrive) overdriveBuildingsCount++;
                housingCapBi += scaleLinearExp(spec.baseHousingBonusBi, op.level, rules.levelGrowthBase) * op.outputFactor;
            }

            if (workforceModel === "DIRECT_STAFFING") {
                for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
                    const op = ops[key];
                    if (!op || !op.active) continue;
                    if (spec.sector === "PUBLIC") {
                        publicSlotsBi += op.slotsBi;
                        publicWorkersBi += op.workersBi;
                        publicMaintenancePerHour += scaleLinearExp(spec.publicOperatingBaseCostPerHour, op.level, rules.levelGrowthBase) * op.inputFactor;
                    } else {
                        privateSlotsBi += op.slotsBi;
                        privateWorkersBi += op.workersBi;
                        grossPrivateCreditsPerHour += (op.maxSlotsBi * op.outputFactor) * spec.creditPerWorkerPerHour;
                    }
                }
            } else {
                // Candidato A: Setor Público preenchido primeiro; remanescente dividido proporcionalmente entre MARKET e INDUSTRY ativos
                for (const [key, spec] of Object.entries(BUILDINGS_V04)) {
                    const op = ops[key];
                    if (!op || !op.active) continue;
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
                    if (!op || !op.active) continue;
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

            // Modificadores do Hospital:
            const hospOp = ops.HOSPITAL;
            const hospSpec = BUILDINGS_V04.HOSPITAL;
            const hospitalActive = Boolean(hospOp && hospOp.active);

            let birthModifier = 0;
            let mortalityModifier = 0;
            let healthCoverageRatio = 0;

            if (!hospitalActive) {
                birthModifier = -rules.hospitalMissingBirthPenalty;
                mortalityModifier = rules.hospitalMissingMortalityPenalty;
                healthCoverageRatio = 0;
            } else {
                const healthCapBi = scaleLinearExp(hospSpec.baseHealthCoverageBi, hospOp.level, rules.levelGrowthBase) * hospOp.outputFactor;
                healthCoverageRatio = popBi > 0 ? clamp(healthCapBi / popBi, 0, 1.0) : 1.0;

                const maxBirthBonus = scaleLinearExp(hospSpec.birthRateBonusPerLevel, hospOp.level, rules.levelGrowthBase) * hospOp.outputFactor;
                const maxMortReduction = clamp(
                    scaleLinearExp(hospSpec.mortalityReductionPerLevel, hospOp.level, rules.levelGrowthBase) * hospOp.outputFactor,
                    0,
                    0.85
                );

                const overdrivePenaltyScale = hospOp.overdrive ? hospOp.inputFactor : 1.0;
                const uncoveredRatio = 1.0 - healthCoverageRatio;

                birthModifier = (healthCoverageRatio * maxBirthBonus) - (uncoveredRatio * rules.hospitalMissingBirthPenalty * overdrivePenaltyScale);
                mortalityModifier = (uncoveredRatio * rules.hospitalMissingMortalityPenalty * overdrivePenaltyScale) - (healthCoverageRatio * maxMortReduction);
            }

            return {
                lifeFloor,
                ops,
                overdriveBuildingsCount,
                activeDronesCount,
                effectiveDroneCap,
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
                    hospitalActive,
                    healthCoverageRatio: round4(healthCoverageRatio),
                    birthModifier: round4(birthModifier),
                    mortalityModifier: round4(mortalityModifier)
                }
            };
        };

        const snapInitial = evaluateStepSnapshot(population, morale);
        const series = [{
            hour: 0,
            population,
            housingCapacity: snapInitial.workforce.housingCapacity,
            morale,
            credits,
            storageCapacity: snapInitial.rates.storageCapacity,
            activeDrones: snapInitial.activeDronesCount,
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

            const snap = evaluateStepSnapshot(population, morale);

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

            // 2. Créditos líquidos
            credits = round4(credits + snap.workforce.netCreditsPerHour * effectiveHours);

            // 3. Progresso das obras dos drones (WorkEffort)
            for (const p of projects) {
                if (p.remainingEffortSec > 0 && p.assignedDrones > 0 && snap.activeDronesCount > 0) {
                    const effortDone = p.assignedDrones * snap.energy.efficiency * effectiveSeconds;
                    p.remainingEffortSec = Math.max(0, round4(p.remainingEffortSec - effortDone));
                }
            }

            // 4. População (fórmula base v0.2/v0.3 + modificador positivo/negativo do Hospital)
            const hasFood = amounts.FOOD > 0;
            const hasWater = amounts.WATER > 0;
            const housingCap = snap.workforce.housingCapacity;

            if (hasFood && hasWater && population < housingCap) {
                const moraleMultiplier = morale / 75.0;
                const effectiveBirthRate = Math.max(0, rules.basePopGrowthPerHour * (1.0 + snap.demographics.birthModifier));
                const growth = population * effectiveBirthRate * moraleMultiplier * effectiveHours;
                population = Math.min(housingCap, population + growth);
            } else if (!hasFood || !hasWater) {
                const effectiveDecayRate = Math.max(0, rules.popStarvationDecayPerHour * (1.0 + snap.demographics.mortalityModifier));
                const loss = population * effectiveDecayRate * effectiveHours;
                population = Math.max(rules.minPopulation, population - loss);
            }
            population = round4(population);

            // 5. Moral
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
                activeDrones: snap.activeDronesCount,
                amounts: { ...amounts }
            });
        }

        const last = series[series.length - 1];
        const snapFinal = evaluateStepSnapshot(last.population, last.morale);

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
            overdriveBuildingsCount: snapFinal.overdriveBuildingsCount,
            finalRates: snapFinal.rates,
            depletionInfo,
            droneSummary: {
                totalCapacity: snapFinal.effectiveDroneCap,
                activeAtStart: snapInitial.activeDronesCount,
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

        return `# EXPERIMENTAL v0.4.0-exp (${workforceModel} | Overdrive up to 125%)
herrcht:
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
        workforce-model: ${workforceModel}
        max-overdrive-ratio: 1.25
        overdrive-output-efficiency: 0.5
        overdrive-cost-multiplier: 2.0
        level-growth-base: ${rules.levelGrowthBase}
        min-build-duration-seconds: ${rules.minBuildDurationSeconds}
        food-per-capita-per-hour: ${rules.foodPerCapitaPerHour}
        water-per-capita-per-hour: ${rules.waterPerCapitaPerHour}
        base-pop-growth-per-hour: ${rules.basePopGrowthPerHour}
        pop-starvation-decay-per-hour: ${rules.popStarvationDecayPerHour}
        hospital-missing-birth-penalty: ${rules.hospitalMissingBirthPenalty}
        hospital-missing-mortality-penalty: ${rules.hospitalMissingMortalityPenalty}
        min-storage-capacity: ${rules.minStorageCapacity}
        min-population: ${rules.minPopulation}
        min-energy-efficiency: ${rules.minEnergyEfficiency}
        initial-admin-drones: ${rules.initialAdminDrones}
        energy-per-active-drone-tw: ${rules.energyPerActiveDroneTW}
        credit-cost-per-active-drone-per-hour: ${rules.creditCostPerActiveDronePerHour}`;
    }
};
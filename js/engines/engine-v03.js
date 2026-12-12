import { createLegacyEngine } from "./engine-v02.js";

export const engineV03 = createLegacyEngine({
    id: "v0.3.x",
    name: "v0.3.x (Estável Atual)",
    experimental: false,
    defaultRules: {
        levelGrowthBase: 1.12,
        adminCenterSpeedBonusPerLevel: 0.08,
        minBuildDurationSeconds: 3,
        foodPerCapitaPerHour: 0.05,
        waterPerCapitaPerHour: 0.05,
        basePopGrowthPerHour: 0.0082,
        popStarvationDecayPerHour: 0.0195,
        minStorageCapacity: 500,
        minPopulation: 10.0,
        minEnergyEfficiency: 0.25
    }
});
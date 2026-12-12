export function round4(val) {
    return Math.round(val * 10000) / 10000;
}

export function round2(val) {
    return Math.round(val * 100) / 100;
}

export function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
}

export function scaleLinearExp(base, level, levelGrowthBase) {
    if (level <= 0 || base === 0) return 0;
    const factor = level * Math.pow(levelGrowthBase, level - 1);
    return round4(base * factor);
}

export function scaleEnergyInt(base, level, levelGrowthBase) {
    if (level <= 0 || base === 0) return 0;
    return Math.round(base * level * Math.pow(levelGrowthBase, level - 1));
}

/**
 * Formata potência base em Terawatts (TW) para MW, GW, TW ou PW dinamicamente.
 */
export function formatTerawatts(twValue) {
    const abs = Math.abs(twValue);
    const sign = twValue < 0 ? "-" : "";
    if (abs === 0) return "0 TW";
    if (abs < 0.001) return `${sign}${(abs * 1_000_000).toFixed(1)} MW`;
    if (abs < 1.0) return `${sign}${(abs * 1_000).toFixed(2)} GW`;
    if (abs < 1000.0) return `${sign}${abs.toFixed(3)} TW`;
    return `${sign}${(abs / 1_000).toFixed(3)} PW`;
}

/**
 * Formata população base em Bilhões (1.0000 = 1 Bi; 0.0001 = 100 mil hab.).
 */
export function formatBillions(biValue) {
    const abs = Math.abs(biValue);
    const sign = biValue < 0 ? "-" : "";
    if (abs === 0) return "0 hab.";
    if (abs < 0.001) return `${sign}${(abs * 1_000_000).toFixed(0)} mil`;
    if (abs < 1.0) return `${sign}${(abs * 1_000).toFixed(2)} Mi`;
    return `${sign}${abs.toFixed(4)} Bi`;
}
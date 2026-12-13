// The harbor's fish and its morning market. Every species is original to
// Harbor Ledger: a name, a rarity, a body colour for the renderer, a weight
// range in kilograms and a base price in coins per kilogram. Each dawn the
// market re-prices every species, so the same catch is worth a different
// ledger line every day and selling early or late is a real decision.

export const SPECIES = [
  { id: 'silver-mullet', name: 'Silver Mullet', rarity: 'common', stars: 1,
    body: '#b9cdd6', belly: '#eef6f8', fin: '#7fa3b3', minKg: 0.3, maxKg: 1.1, basePrice: 18, pull: 0.55 },
  { id: 'harbor-mackerel', name: 'Harbor Mackerel', rarity: 'common', stars: 1,
    body: '#5f8fa8', belly: '#d9edf2', fin: '#33566b', minKg: 0.4, maxKg: 1.4, basePrice: 24, pull: 0.7 },
  { id: 'amberjack', name: 'Dawn Amberjack', rarity: 'uncommon', stars: 2,
    body: '#c98f4e', belly: '#f6dfba', fin: '#8a5a2b', minKg: 0.9, maxKg: 2.8, basePrice: 46, pull: 1.0 },
  { id: 'coral-grouper', name: 'Coral Grouper', rarity: 'uncommon', stars: 2,
    body: '#b45a4a', belly: '#f2c9a8', fin: '#74352c', minKg: 1.0, maxKg: 3.4, basePrice: 58, pull: 1.15 },
  { id: 'moon-pomfret', name: 'Moon Pomfret', rarity: 'rare', stars: 3,
    body: '#d8d3e8', belly: '#ffffff', fin: '#9a8fc0', minKg: 0.7, maxKg: 2.0, basePrice: 96, pull: 1.25 },
  { id: 'lantern-tuna', name: 'Lantern Tuna', rarity: 'rare', stars: 3,
    body: '#2e5f7a', belly: '#cfe8ef', fin: '#17384c', minKg: 2.2, maxKg: 6.5, basePrice: 88, pull: 1.6 },
  { id: 'ledger-koi', name: 'Ledger Koi', rarity: 'legendary', stars: 4,
    body: '#e8a13c', belly: '#fff0d2', fin: '#b3542e', minKg: 1.4, maxKg: 3.8, basePrice: 210, pull: 1.9 },
];

// Weighted pick: commons dominate, the koi is a dawn you remember.
const WEIGHTS = [30, 26, 17, 12, 7, 6, 2];

export function pickSpecies(random, baitLevel) {
  const weights = WEIGHTS.map((w, i) => w * (1 + baitLevel * 0.16 * i));
  let roll = random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollWeight(random, species) {
  // Skew small: most fish sit below the middle of their range.
  const t = Math.pow(random(), 1.35);
  return Math.round((species.minKg + t * (species.maxKg - species.minKg)) * 10) / 10;
}

// One market board per dawn: each species moves -35%..+55% off its base,
// rounded to whole coins, with the move kept for the up/down arrows.
export function dawnMarket(random) {
  return SPECIES.map((species) => {
    const move = -0.35 + random() * 0.9;
    return {
      id: species.id,
      price: Math.max(4, Math.round(species.basePrice * (1 + move))),
      move,
    };
  });
}

export function priceOf(market, speciesId) {
  return market.find((row) => row.id === speciesId).price;
}

export function catchValue(market, species, kg) {
  return Math.max(1, Math.round(priceOf(market, species.id) * kg));
}

export const RODS = [
  { name: 'Bamboo Rod', cost: 0, tensionCap: 100, reelSpeed: 1.0 },
  { name: 'Teak Rod', cost: 140, tensionCap: 125, reelSpeed: 1.18 },
  { name: 'Carbon Rod', cost: 380, tensionCap: 155, reelSpeed: 1.38 },
  { name: 'Harbor Master Rod', cost: 900, tensionCap: 195, reelSpeed: 1.62 },
];

export const BAITS = [
  { name: 'Shrimp Bits', cost: 0 },
  { name: 'Squid Strips', cost: 90 },
  { name: 'Golden Krill', cost: 260 },
];

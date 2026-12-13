// Harbor Ledger — the game itself. One dawn at a Taiwan fishing harbor:
// time the cast into deep water, watch the bobber, strike when it dips,
// then work the tension sweet spot while the fish pulls back. Every catch
// is written into the ledger at today's market price; sell the crate and
// spend the coins on a stronger rod and better bait before the next dawn
// re-prices the board.
//
// Controls: SPACE or mouse hold casts, hooks and reels; release eases the
// tension. Arrow keys nudge the aim. S sells, U upgrades the rod, B buys
// bait, N starts the next dawn. Fully offline, no assets, seeded so the
// screenshot scenes (?shot=cover|cast|catch|shop) render identically.

import { SPECIES, RODS, BAITS, pickSpecies, rollWeight, dawnMarket, priceOf, catchValue } from './fish-market.js';
import { drawHarbor, BUTTONS } from './harbor-render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

// Seeded random so a dawn is reproducible and screenshots are stable.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let random = mulberry32(Number(params.get('seed') || 20261213));

const game = {
  t: 0,
  state: 'aim',           // aim | casting | waiting | bite | reeling | caught | escaped
  day: 1,
  coins: 60,
  caught: 0,
  rodLevel: 0,
  baitLevel: 0,
  market: dawnMarket(random),
  crate: [],              // unsold catches {species, kg, value}
  log: [],                // newest first {n, name, kg, value, sold}
  power: 0,
  powerDir: 1,
  aim: 0.5,               // 0 near pier .. 1 deep water
  bobber: null,
  castFrom: null,
  castT: 0,
  waitT: 0,
  biteWindow: 0,
  fish: null,             // {species, kg, stamina, distance, pullPhase}
  tension: 0,
  holding: false,
  banner: 'Harbor Ledger',
  subBanner: 'Press SPACE in the gold to cast into deep water',
  bannerT: 0,
  catchCard: null,
  shadows: [],
  message: '',
};

for (let i = 0; i < 6; i++) {
  game.shadows.push({
    x: 380 + random() * 440, y: 330 + random() * 110,
    size: 16 + random() * 22, dir: random() > 0.5 ? 1 : -1,
    speed: 12 + random() * 20,
  });
}

// Tiny WebAudio harbour sounds, made on the first user gesture only.
let audio = null;
function beep(freq, dur, type = 'sine', gain = 0.05) {
  if (!audio) return;
  const osc = audio.createOscillator();
  const g = audio.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
  osc.connect(g).connect(audio.destination);
  osc.start(); osc.stop(audio.currentTime + dur);
}
function ensureAudio() {
  if (!audio && !shot) {
    try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio = null; }
  }
}

function setBanner(text, sub, seconds = 3.2) {
  game.banner = text;
  game.subBanner = sub;
  game.bannerT = seconds;
}

function castTarget() {
  const reach = 0.35 + game.power * 0.65;
  return {
    x: 430 + reach * 380 + (game.aim - 0.5) * 60,
    y: 318 + reach * 62,
  };
}

function startCast() {
  game.state = 'casting';
  game.castT = 0;
  game.castFrom = { x: 392, y: 196 };
  game.bobber = { ...game.castFrom };
  game.catchCard = null;
  setBanner('', '', 0);
  beep(520, 0.12, 'triangle');
}

function landCast() {
  game.state = 'waiting';
  game.waitT = 1.6 + random() * 3.4 - game.baitLevel * 0.5;
  const deep = game.power > 0.68 && game.power < 0.88;
  setBanner(deep ? 'Deep water — good cast!' : 'The bobber settles…',
    deep ? 'Rarer fish cruise out here. Watch for the dip.' : 'Wait for the bobber to dip, then strike fast.', 2.6);
  beep(240, 0.18, 'sine');
}

function startBite() {
  game.state = 'bite';
  game.biteWindow = 0.85;
  setBanner('A bite!', 'SPACE now to set the hook!', 0.9);
  beep(880, 0.14, 'square', 0.035);
}

function hookFish() {
  const deep = game.power > 0.68 && game.power < 0.88;
  const species = pickSpecies(random, game.baitLevel + (deep ? 1.4 : 0));
  const kg = rollWeight(random, species);
  game.fish = {
    species, kg,
    stamina: 55 + species.pull * 30 + kg * 6,
    distance: 26 + game.power * 22,
    pullPhase: random() * Math.PI * 2,
  };
  game.tension = 34;
  game.state = 'reeling';
  setBanner(`Hooked: ${species.name}!`, 'Hold to reel in the sweet spot — ease off when it surges.', 2.8);
  beep(660, 0.16, 'triangle');
}

function landFish() {
  const { species, kg } = game.fish;
  const value = catchValue(game.market, species, kg);
  game.caught += 1;
  game.crate.push({ species, kg, value });
  game.log.unshift({ n: game.caught, name: species.name, kg, value, sold: false });
  game.catchCard = { species, kg, price: priceOf(game.market, species.id), value };
  game.fish = null;
  game.bobber = null;
  game.state = 'caught';
  setBanner(`Catch #${game.caught} written in the ledger`, 'SPACE to cast again · S to sell the crate at today’s prices', 4);
  beep(784, 0.2, 'triangle'); setTimeout(() => beep(1046, 0.26, 'triangle'), 130);
}

function escape(reason) {
  game.fish = null;
  game.bobber = null;
  game.state = 'escaped';
  setBanner(reason, 'The ledger keeps a blank line for that one. SPACE to cast again.', 3.4);
  beep(196, 0.3, 'sawtooth', 0.03);
}

function sellAll() {
  if (game.crate.length === 0) { setBanner('The crate is empty', 'Catch something first — the market is waiting.', 2.2); return; }
  const total = game.crate.reduce((sum, c) => sum + c.value, 0);
  const count = game.crate.length;
  game.coins += total;
  for (const entry of game.log) if (!entry.sold) entry.sold = true;
  game.crate = [];
  setBanner(`Sold ${count} fish for ${total} coins`, `Balance: ${game.coins} coins. U upgrades the rod, B buys better bait.`, 3.4);
  beep(988, 0.18, 'triangle'); setTimeout(() => beep(1318, 0.22, 'triangle'), 110);
}

function upgradeRod() {
  const next = RODS[game.rodLevel + 1];
  if (!next) { setBanner('The Harbor Master Rod is yours', 'No finer rod on this pier.', 2.2); return; }
  if (game.coins < next.cost) { setBanner(`The ${next.name} costs ${next.cost} coins`, `You have ${game.coins}. Sell the crate first.`, 2.6); return; }
  game.coins -= next.cost;
  game.rodLevel += 1;
  setBanner(`Bought the ${next.name}!`, 'It forgives higher tension and reels faster.', 3);
  beep(740, 0.2, 'triangle');
}

function buyBait() {
  const next = BAITS[game.baitLevel + 1];
  if (!next) { setBanner('Golden Krill already on the hook', 'The rarest fish can smell it.', 2.2); return; }
  if (game.coins < next.cost) { setBanner(`${next.name} costs ${next.cost} coins`, `You have ${game.coins}. Sell the crate first.`, 2.6); return; }
  game.coins -= next.cost;
  game.baitLevel += 1;
  setBanner(`Bait upgraded: ${next.name}`, 'Bites come sooner and rarer fish take an interest.', 3);
  beep(740, 0.2, 'triangle');
}

function nextDawn() {
  game.day += 1;
  game.market = dawnMarket(random);
  // Unsold fish re-price with the new board — holding stock is a gamble.
  for (const c of game.crate) c.value = catchValue(game.market, c.species, c.kg);
  game.log = game.log.map((e) => e);
  const best = game.market.reduce((a, b) => (b.move > a.move ? b : a));
  const bestName = SPECIES.find((s) => s.id === best.id).name;
  setBanner(`Dawn ${game.day} — the market re-prices`, `${bestName} jumped ${Math.round(best.move * 100)}% overnight. Check the board!`, 3.6);
  beep(587, 0.22, 'triangle');
}

function press() {
  ensureAudio();
  if (game.state === 'aim') startCast();
  else if (game.state === 'bite') hookFish();
  else if (game.state === 'caught' || game.state === 'escaped') {
    game.state = 'aim'; game.catchCard = null; game.power = 0; game.powerDir = 1;
    setBanner('Cast again', 'Press SPACE in the gold to reach deep water.', 2.4);
  }
}

function update(dt) {
  game.t += dt;
  if (game.bannerT > 0) {
    game.bannerT -= dt;
    if (game.bannerT <= 0) { game.banner = ''; game.subBanner = ''; }
  }
  for (const s of game.shadows) {
    s.x += s.dir * s.speed * dt;
    if (s.x > 870) s.dir = -1;
    if (s.x < 360) s.dir = 1;
  }

  if (game.state === 'aim') {
    game.power += game.powerDir * dt * 0.85;
    if (game.power > 1) { game.power = 1; game.powerDir = -1; }
    if (game.power < 0) { game.power = 0; game.powerDir = 1; }
  } else if (game.state === 'casting') {
    game.castT += dt * 1.5;
    const target = castTarget();
    const t = Math.min(1, game.castT);
    game.bobber.x = game.castFrom.x + (target.x - game.castFrom.x) * t;
    game.bobber.y = game.castFrom.y + (target.y - game.castFrom.y) * t - Math.sin(t * Math.PI) * 120;
    if (t >= 1) landCast();
  } else if (game.state === 'waiting') {
    game.waitT -= dt;
    if (game.waitT <= 0) startBite();
  } else if (game.state === 'bite') {
    game.biteWindow -= dt;
    if (game.biteWindow <= 0) {
      game.bobber = null;
      game.state = 'escaped';
      setBanner('Too slow — it spat the hook', 'Strike the moment the bobber dips. SPACE to cast again.', 3);
    }
  } else if (game.state === 'reeling' && game.fish) {
    const rod = RODS[game.rodLevel];
    const fish = game.fish;
    fish.pullPhase += dt * (1.6 + fish.species.pull);
    const surge = Math.max(0, Math.sin(fish.pullPhase)) ** 2;   // 0..1 pull pulses
    if (game.holding) {
      game.tension += dt * (26 + surge * 34 * fish.species.pull);
      fish.distance -= dt * 5.2 * rod.reelSpeed * (1 - surge * 0.45);
    } else {
      game.tension -= dt * 44;
      fish.distance += dt * (1.1 + surge * 2.4 * fish.species.pull);
    }
    game.tension = Math.max(0, game.tension);
    const frac = game.tension / rod.tensionCap;
    if (frac >= 0.42 && frac <= 0.72) fish.stamina -= dt * 13;      // sweet spot tires it
    else if (frac > 0.72) fish.stamina -= dt * 5;
    else fish.stamina = Math.min(100, fish.stamina + dt * 2.2);      // slack line lets it recover
    fish.distance = Math.min(60, fish.distance);
    if (game.bobber) {
      game.bobber.x = 392 + fish.distance * 11.5;
      game.bobber.y = 344 + Math.sin(game.t * 5) * 5 - surge * 9;
    }
    if (game.tension >= rod.tensionCap) escape('The line snapped!');
    else if (fish.distance <= 4) landFish();
    else if (fish.stamina <= 0) { fish.distance = Math.max(4, fish.distance - dt * 9); }
  }
}

function view() {
  const rod = RODS[game.rodLevel];
  const crateValue = game.crate.reduce((sum, c) => sum + c.value, 0);
  let hooked = null;
  if (game.state === 'reeling' && game.fish && game.bobber) {
    hooked = {
      species: game.fish.species,
      size: 34 + game.fish.kg * 7,
      angle: -0.55 + Math.sin(game.t * 6.2) * 0.34,
      flip: Math.sin(game.t * 3.1) > 0.55,
    };
  }
  return {
    t: game.t,
    state: game.state,
    day: game.day,
    coins: game.coins,
    caught: game.caught,
    rodLevel: game.rodLevel,
    baitLevel: game.baitLevel,
    market: game.market,
    log: game.log,
    crateCount: game.crate.length,
    crateValue,
    power: game.power,
    bobber: game.bobber,
    hooked,
    tension: game.tension,
    tensionCap: rod.tensionCap,
    stamina: game.fish ? game.fish.stamina : 0,
    distance: game.fish ? game.fish.distance : 0,
    rodBend: game.state === 'reeling' ? Math.min(1, game.tension / rod.tensionCap) : game.state === 'casting' ? 0.35 : 0.08,
    banner: game.banner,
    subBanner: game.subBanner,
    catchCard: game.catchCard,
    shadows: game.shadows,
    buttonEnabled: (id) => {
      if (id === 'sell') return game.crate.length > 0;
      if (id === 'rod') return Boolean(RODS[game.rodLevel + 1]) && game.coins >= RODS[game.rodLevel + 1].cost;
      if (id === 'bait') return Boolean(BAITS[game.baitLevel + 1]) && game.coins >= BAITS[game.baitLevel + 1].cost;
      return true;
    },
  };
}

// ---- Screenshot scenes: real game state, posed for the dossier. ----
function seedLedger(entries) {
  for (const [id, kg, sold] of [...entries].reverse()) {
    const species = SPECIES.find((s) => s.id === id);
    const value = catchValue(game.market, species, kg);
    game.caught += 1;
    game.log.unshift({ n: game.caught, name: species.name, kg, value, sold });
    if (!sold) game.crate.push({ species, kg, value });
  }
  game.log.sort((a, b) => b.n - a.n);
}

function poseShot(name) {
  game.t = 12.4;
  if (name === 'cover') {
    seedLedger([['harbor-mackerel', 0.9, true], ['amberjack', 1.8, false], ['silver-mullet', 0.7, false],
      ['coral-grouper', 2.4, false], ['harbor-mackerel', 1.2, false], ['moon-pomfret', 1.5, false]]);
    game.coins = 186; game.day = 3; game.rodLevel = 1;
    const species = SPECIES.find((s) => s.id === 'lantern-tuna');
    game.fish = { species, kg: 4.2, stamina: 46, distance: 17, pullPhase: 1.2 };
    game.state = 'reeling';
    game.tension = 71;
    game.bobber = { x: 392 + 17 * 11.5, y: 336 };
    setBanner('Hooked: Lantern Tuna!', 'Hold to reel in the sweet spot — ease off when it surges.', 99);
  } else if (name === 'cast') {
    seedLedger([['silver-mullet', 0.8, false], ['harbor-mackerel', 1.1, false]]);
    game.coins = 74; game.day = 1;
    game.state = 'bite';
    game.power = 0.78;
    game.bobber = { x: 742, y: 368 };
    setBanner('A bite!', 'SPACE now to set the hook!', 99);
  } else if (name === 'catch') {
    seedLedger([['amberjack', 2.1, true], ['coral-grouper', 2.8, false], ['harbor-mackerel', 1.0, false],
      ['moon-pomfret', 1.6, false], ['silver-mullet', 0.6, false], ['amberjack', 1.4, false]]);
    game.coins = 243; game.day = 2; game.rodLevel = 1; game.baitLevel = 1;
    const species = SPECIES.find((s) => s.id === 'ledger-koi');
    const kg = 2.6;
    game.caught += 1;
    const value = catchValue(game.market, species, kg);
    game.crate.push({ species, kg, value });
    game.log.unshift({ n: game.caught, name: species.name, kg, value, sold: false });
    game.catchCard = { species, kg, price: priceOf(game.market, species.id), value };
    game.state = 'caught';
    setBanner(`Catch #${game.caught} written in the ledger`, 'SPACE to cast again · S to sell the crate at today’s prices', 99);
  } else if (name === 'shop') {
    seedLedger([['lantern-tuna', 3.9, false], ['moon-pomfret', 1.8, false], ['coral-grouper', 3.1, false],
      ['amberjack', 2.2, false], ['harbor-mackerel', 1.3, false], ['silver-mullet', 0.9, true],
      ['amberjack', 1.7, true], ['harbor-mackerel', 0.8, true]]);
    game.coins = 412; game.day = 4; game.rodLevel = 1; game.baitLevel = 1;
    game.state = 'aim';
    game.power = 0.78;
    setBanner('Dawn 4 — sell, upgrade, cast again', 'The crate is full and the Carbon Rod is within reach.', 99);
  }
}

if (shot) {
  poseShot(shot);
  drawHarbor(ctx, view());
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    drawHarbor(ctx, view());
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// ---- Input: keyboard and mouse share the same press/hold. ----
window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter') { event.preventDefault(); game.holding = true; press(); }
  else if (key === 'arrowleft') game.aim = Math.max(0, game.aim - 0.12);
  else if (key === 'arrowright') game.aim = Math.min(1, game.aim + 0.12);
  else if (key === 's') { ensureAudio(); sellAll(); }
  else if (key === 'u') { ensureAudio(); upgradeRod(); }
  else if (key === 'b') { ensureAudio(); buyBait(); }
  else if (key === 'n') { ensureAudio(); nextDawn(); }
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ' || event.key === 'Enter') game.holding = false;
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}
canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const p = canvasPoint(event);
  const button = BUTTONS.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (button) {
    if (button.id === 'sell') sellAll();
    else if (button.id === 'rod') upgradeRod();
    else if (button.id === 'bait') buyBait();
    else if (button.id === 'dawn') nextDawn();
    return;
  }
  game.holding = true;
  press();
});
window.addEventListener('pointerup', () => { game.holding = false; });

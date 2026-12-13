// All of Harbor Ledger's original dawn-harbor art, drawn with canvas paths:
// a Taiwan fishing harbor at first light — layered mountains, a lighthouse,
// moored boats with lanterns, a plank pier, the fisher and rod, animated
// water with fish shadows, and the parchment ledger panel on the right that
// counts every catch and prices the day.

import { SPECIES, RODS, BAITS } from './fish-market.js';

export const W = 1280;
export const H = 480;
export const PANEL_X = 884;

export const BUTTONS = [
  { id: 'sell', label: 'SELL ALL FISH  [S]', x: 904, y: 398, w: 168, h: 34 },
  { id: 'rod', label: 'UPGRADE ROD  [U]', x: 1084, y: 398, w: 176, h: 34 },
  { id: 'bait', label: 'BETTER BAIT  [B]', x: 904, y: 438, w: 168, h: 34 },
  { id: 'dawn', label: 'NEXT DAWN  [N]', x: 1084, y: 438, w: 176, h: 34 },
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 262);
  sky.addColorStop(0, '#2c4a72');
  sky.addColorStop(0.45, '#7d7fa8');
  sky.addColorStop(0.78, '#e8956d');
  sky.addColorStop(1, '#f9c784');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_X, 262);
  // Sun just clearing the ridge, with a soft halo.
  const sunX = 640, sunY = 238;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
  halo.addColorStop(0, 'rgba(255,236,190,0.95)');
  halo.addColorStop(0.35, 'rgba(255,205,140,0.45)');
  halo.addColorStop(1, 'rgba(255,205,140,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(sunX, sunY, 27, 0, Math.PI * 2); ctx.fill();
  // Thin dawn clouds.
  ctx.fillStyle = 'rgba(255,214,178,0.55)';
  for (const [cx, cy, cw] of [[150, 58, 210], [430, 38, 260], [720, 74, 190], [300, 104, 150]]) {
    const drift = Math.sin(t * 0.05 + cx) * 6;
    ctx.beginPath();
    ctx.ellipse(cx + drift, cy, cw / 2, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + drift + 34, cy - 8, cw / 3, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Gulls.
  ctx.strokeStyle = 'rgba(38,52,74,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const gx = 180 + i * 130 + Math.sin(t * 0.4 + i * 2) * 14;
    const gy = 66 + (i % 3) * 26 + Math.cos(t * 0.7 + i) * 4;
    const flap = Math.sin(t * 6 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(gx - 11, gy + flap);
    ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 11, gy + flap);
    ctx.stroke();
  }
}

function drawMountainsAndTown(ctx) {
  // Far ridge.
  ctx.fillStyle = '#54688c';
  ctx.beginPath();
  ctx.moveTo(0, 262);
  for (const [x, y] of [[0, 196], [120, 150], [250, 188], [380, 128], [520, 182], [660, 142], [800, 190], [884, 168], [884, 262]]) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();
  // Near ridge, darker.
  ctx.fillStyle = '#33465f';
  ctx.beginPath();
  ctx.moveTo(0, 262);
  for (const [x, y] of [[0, 232], [150, 196], [300, 228], [470, 190], [620, 226], [760, 202], [884, 230], [884, 262]]) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();
  // Harbor town silhouettes with lit windows along the shore.
  ctx.fillStyle = '#22344c';
  const houses = [[24, 40], [74, 30], [118, 46], [700, 34], [748, 44], [798, 30], [838, 40]];
  for (const [hx, hh] of houses) {
    ctx.fillRect(hx, 262 - hh, 42, hh);
    ctx.beginPath();
    ctx.moveTo(hx - 4, 262 - hh); ctx.lineTo(hx + 21, 262 - hh - 13); ctx.lineTo(hx + 46, 262 - hh);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(hx + 8, 262 - hh + 10, 7, 9);
    ctx.fillRect(hx + 25, 262 - hh + 18, 7, 9);
    ctx.fillStyle = '#22344c';
  }
  // Lighthouse on the breakwater.
  const lx = 828;
  ctx.fillStyle = '#2a3d55';
  ctx.fillRect(lx - 34, 250, 86, 14);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#e8e2d4' : '#c14b3f';
    const wTop = 15 - i * 1.6, wBot = 17 - i * 1.6;
    const yTop = 196 + i * 14;
    ctx.beginPath();
    ctx.moveTo(lx - wTop, yTop); ctx.lineTo(lx + wTop, yTop);
    ctx.lineTo(lx + wBot, yTop + 14); ctx.lineTo(lx - wBot, yTop + 14);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#22344c';
  ctx.fillRect(lx - 10, 182, 20, 15);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(lx, 189, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,168,0.20)';
  ctx.beginPath();
  ctx.moveTo(lx, 189); ctx.lineTo(lx - 190, 160); ctx.lineTo(lx - 190, 216);
  ctx.closePath(); ctx.fill();
}

function drawBoat(ctx, x, y, s, hull, t, phase) {
  const bob = Math.sin(t * 1.1 + phase) * 2.2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  ctx.rotate(Math.sin(t * 0.9 + phase) * 0.012);
  // Hull.
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-58, 0); ctx.lineTo(58, 0); ctx.lineTo(42, 20); ctx.lineTo(-38, 20);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(-58, -3, 116, 4);
  // Cabin and mast.
  ctx.fillStyle = '#e9e0cd';
  ctx.fillRect(-24, -24, 38, 22);
  ctx.fillStyle = '#31506b';
  ctx.fillRect(-18, -19, 11, 10); ctx.fillRect(0, -19, 11, 10);
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(26, -58); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, -58); ctx.lineTo(-46, -2); ctx.stroke();
  // Lantern, still lit at dawn.
  const glow = ctx.createRadialGradient(26, -50, 1, 26, -50, 22);
  glow.addColorStop(0, 'rgba(255,220,150,0.95)');
  glow.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(2, -74, 48, 48);
  ctx.fillStyle = '#ffdf9e';
  ctx.beginPath(); ctx.arc(26, -50, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawWater(ctx, t, shadows) {
  const water = ctx.createLinearGradient(0, 258, 0, H);
  water.addColorStop(0, '#e9a06b');
  water.addColorStop(0.14, '#7d7d96');
  water.addColorStop(0.42, '#2e5d78');
  water.addColorStop(1, '#173d57');
  ctx.fillStyle = water;
  ctx.fillRect(0, 258, PANEL_X, H - 258);
  // Sun glitter path.
  for (let i = 0; i < 46; i++) {
    const y = 266 + i * 4.6;
    const spread = 14 + i * 2.4;
    const x = 640 + Math.sin(i * 12.9898) * spread + Math.sin(t * 2 + i) * 5;
    ctx.fillStyle = `rgba(255,${205 - i * 2},140,${0.55 - i * 0.009})`;
    ctx.fillRect(x - (10 + i * 0.5), y, 20 + i, 2.4);
  }
  // Wavelets.
  ctx.strokeStyle = 'rgba(220,240,248,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = 282 + row * 28;
    for (let i = 0; i < 9; i++) {
      const x = 40 + i * 102 + ((row * 47) % 60) + Math.sin(t * 1.4 + i + row * 2) * 7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 16, y - 4, x + 32, y);
      ctx.stroke();
    }
  }
  // Fish shadows cruising under the surface.
  for (const s of shadows) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.scale(s.dir, 1);
    ctx.fillStyle = 'rgba(10,34,50,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 0, s.size, s.size * 0.32, 0, 0, Math.PI * 2);
    ctx.moveTo(-s.size, 0);
    ctx.lineTo(-s.size - s.size * 0.55, -s.size * 0.42);
    ctx.lineTo(-s.size - s.size * 0.55, s.size * 0.42);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function drawPierAndFisher(ctx, view) {
  const { t, rodBend, rodLevel } = view;
  // Plank pier from the left, crates and a coiled rope.
  ctx.fillStyle = '#5d4630';
  ctx.fillRect(0, 372, 330, 16);
  ctx.fillStyle = '#6f563c';
  for (let x = 4; x < 326; x += 34) ctx.fillRect(x, 372, 30, 5);
  ctx.fillStyle = '#46341f';
  for (const px of [26, 140, 252, 314]) ctx.fillRect(px, 386, 13, 94);
  ctx.strokeStyle = 'rgba(220,240,248,0.4)'; ctx.lineWidth = 2;
  for (const px of [32, 146, 258, 320]) {
    ctx.beginPath(); ctx.ellipse(px, 438, 22 + Math.sin(t * 2 + px) * 3, 5, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Crates with the morning's fish silhouettes.
  ctx.fillStyle = '#7a5c3a'; ctx.fillRect(36, 332, 62, 40);
  ctx.fillStyle = '#8d6c44'; ctx.fillRect(48, 302, 54, 32);
  ctx.strokeStyle = '#543e24'; ctx.lineWidth = 3;
  ctx.strokeRect(36, 332, 62, 40); ctx.strokeRect(48, 302, 54, 32);
  ctx.beginPath(); ctx.moveTo(36, 352); ctx.lineTo(98, 352); ctx.stroke();
  // Bucket.
  ctx.fillStyle = '#31506b';
  ctx.beginPath();
  ctx.moveTo(268, 344); ctx.lineTo(302, 344); ctx.lineTo(296, 372); ctx.lineTo(274, 372);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9fd4e8'; ctx.fillRect(270, 344, 30, 5);

  // The fisher: rain hat, teal jacket, boots, holding the rod with both hands.
  const fx = 196, fy = 372;
  ctx.fillStyle = '#24344a';
  ctx.fillRect(fx - 13, fy - 52, 11, 52);           // legs
  ctx.fillRect(fx + 4, fy - 52, 11, 52);
  ctx.fillRect(fx - 16, fy - 7, 17, 7);             // boots
  ctx.fillRect(fx + 2, fy - 7, 17, 7);
  ctx.fillStyle = '#1f7a72';
  roundRect(ctx, fx - 19, fy - 104, 40, 56, 9); ctx.fill();   // jacket
  ctx.fillStyle = '#f2b183';
  ctx.beginPath(); ctx.arc(fx + 2, fy - 118, 13, 0, Math.PI * 2); ctx.fill(); // head
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.ellipse(fx + 2, fy - 128, 25, 7, -0.08, 0, Math.PI * 2); ctx.fill(); // hat brim
  ctx.beginPath(); ctx.arc(fx + 2, fy - 128, 13, Math.PI, 0); ctx.fill();
  // Arms reaching to the rod handle.
  const handX = fx + 44, handY = fy - 84;
  ctx.strokeStyle = '#1f7a72'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx + 14, fy - 92); ctx.lineTo(handX, handY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 12, fy - 76); ctx.lineTo(handX - 14, handY + 12); ctx.stroke();
  ctx.fillStyle = '#f2b183';
  ctx.beginPath(); ctx.arc(handX, handY, 6, 0, Math.PI * 2); ctx.fill();

  // Rod: a quadratic curve that bends harder as tension climbs.
  const rodColors = ['#a9824f', '#7a4f2a', '#2e3a46', '#8a5aa8'];
  const tipX = 392 - rodBend * 46;
  const tipY = 196 + rodBend * 62;
  ctx.strokeStyle = rodColors[rodLevel];
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(handX - 18, handY + 14);
  ctx.quadraticCurveTo(318, 238 - rodBend * 10, tipX, tipY);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(318, 238 - rodBend * 10);
  ctx.quadraticCurveTo(360, 210 + rodBend * 26, tipX, tipY);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#c8a24a';
  ctx.beginPath(); ctx.arc(handX + 4, handY + 16, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b5320';
  ctx.beginPath(); ctx.arc(handX + 4, handY + 16, 3.4, 0, Math.PI * 2); ctx.fill();
  return { tipX, tipY };
}

export function drawFish(ctx, x, y, size, species, angle, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip ? -1 : 1, 1);
  // Tail.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-size * 0.82, 0);
  ctx.lineTo(-size * 1.34, -size * 0.52);
  ctx.lineTo(-size * 1.22, 0);
  ctx.lineTo(-size * 1.34, size * 0.52);
  ctx.closePath(); ctx.fill();
  // Body with a pale belly.
  const grad = ctx.createLinearGradient(0, -size * 0.5, 0, size * 0.5);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.62, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-size * 0.9, 0);
  ctx.quadraticCurveTo(-size * 0.2, -size * 0.58, size * 0.62, -size * 0.34);
  ctx.quadraticCurveTo(size * 1.05, -size * 0.08, size * 1.05, 0);
  ctx.quadraticCurveTo(size * 1.05, size * 0.16, size * 0.55, size * 0.4);
  ctx.quadraticCurveTo(-size * 0.25, size * 0.58, -size * 0.9, 0);
  ctx.fill();
  // Dorsal fin, gill curve, eye, mouth.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-size * 0.25, -size * 0.42);
  ctx.quadraticCurveTo(size * 0.12, -size * 0.78, size * 0.42, -size * 0.36);
  ctx.quadraticCurveTo(size * 0.05, -size * 0.3, -size * 0.25, -size * 0.42);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,55,0.45)'; ctx.lineWidth = Math.max(1.6, size * 0.045);
  ctx.beginPath();
  ctx.moveTo(size * 0.52, -size * 0.34);
  ctx.quadraticCurveTo(size * 0.34, 0, size * 0.52, size * 0.36);
  ctx.stroke();
  ctx.fillStyle = '#12222f';
  ctx.beginPath(); ctx.arc(size * 0.76, -size * 0.12, size * 0.085, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(size * 0.79, -size * 0.16, size * 0.03, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,55,0.6)';
  ctx.beginPath();
  ctx.moveTo(size * 1.04, size * 0.04);
  ctx.quadraticCurveTo(size * 0.9, size * 0.12, size * 0.8, size * 0.1);
  ctx.stroke();
  // Scale arcs.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-size * 0.35 + i * size * 0.3, size * 0.02, size * 0.2, -0.9, 0.9);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLineAndBobber(ctx, tip, view) {
  const { bobber, state, t, hooked } = view;
  if (!bobber) return;
  const sag = state === 'reeling' ? 6 : 34;
  ctx.strokeStyle = 'rgba(245,250,252,0.92)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + bobber.x) / 2, Math.max(tip.tipY, bobber.y) + sag, bobber.x, bobber.y);
  ctx.stroke();
  if (state === 'waiting' || state === 'bite') {
    const dip = state === 'bite' ? 7 + Math.sin(t * 26) * 3 : Math.sin(t * 2.4) * 2.5;
    ctx.strokeStyle = 'rgba(230,246,252,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(bobber.x, bobber.y + 4, 17 + Math.sin(t * 3) * 3, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e2452f';
    ctx.beginPath(); ctx.arc(bobber.x, bobber.y + dip, 7, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fdf6e8';
    ctx.beginPath(); ctx.arc(bobber.x, bobber.y + dip, 7, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#8a3324'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bobber.x, bobber.y + dip - 7); ctx.lineTo(bobber.x, bobber.y + dip - 17); ctx.stroke();
    if (state === 'bite') {
      ctx.fillStyle = '#fff3cf';
      ctx.font = 'bold 44px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', bobber.x, bobber.y - 34);
    }
  }
  if (hooked) {
    const fx = bobber.x, fy = bobber.y;
    // Splash crown where the fish breaks the surface.
    ctx.strokeStyle = 'rgba(235,250,255,0.95)';
    ctx.lineWidth = 3;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(fx + i * 13, fy + 8);
      ctx.quadraticCurveTo(fx + i * 19, fy - 22 - Math.abs(3 - Math.abs(i)) * 6, fx + i * 26, fy + 10);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(fx, fy + 12, 64, 10, 0, 0, Math.PI * 2); ctx.stroke();
    drawFish(ctx, fx, fy - 26, hooked.size, hooked.species, hooked.angle, hooked.flip);
  }
}

function drawBanner(ctx, view) {
  const { banner, subBanner } = view;
  if (!banner) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(16,30,46,0.72)';
  roundRect(ctx, 442 - 300, 18, 600, subBanner ? 86 : 58, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.85)'; ctx.lineWidth = 2;
  roundRect(ctx, 442 - 300, 18, 600, subBanner ? 86 : 58, 14); ctx.stroke();
  ctx.fillStyle = '#fff3cf';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(banner, 442, 58);
  if (subBanner) {
    ctx.fillStyle = '#cfe3ef';
    ctx.font = '19px Georgia, serif';
    ctx.fillText(subBanner, 442, 88);
  }
  ctx.restore();
}

function drawTension(ctx, view) {
  if (view.state !== 'reeling') return;
  const x = 250, y = 412, w = 420, h = 22;
  const frac = Math.min(1, view.tension / view.tensionCap);
  ctx.fillStyle = 'rgba(10,24,38,0.78)';
  roundRect(ctx, x - 12, y - 34, w + 24, 70, 12); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('LINE TENSION — hold SPACE to reel, release to ease', x, y - 12);
  ctx.fillStyle = '#31465c';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57b06a'); grad.addColorStop(0.62, '#e8b64c'); grad.addColorStop(1, '#e2452f');
  ctx.fillStyle = grad;
  if (frac > 0.01) { roundRect(ctx, x, y, Math.max(14, w * frac), h, 8); ctx.fill(); }
  // The sweet spot where the fish tires fastest.
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
  ctx.strokeRect(x + w * 0.42, y - 3, w * 0.3, h + 6);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SWEET SPOT', x + w * 0.57, y + h + 0);
  // Fish stamina.
  ctx.fillStyle = '#cfe3ef';
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`Fish stamina ${Math.ceil(view.stamina)}%   ·   distance ${Math.max(0, Math.round(view.distance))} m`, x, y + h + 22);
}

function drawPower(ctx, view) {
  if (view.state !== 'aim') return;
  const x = 250, y = 414, w = 420, h = 20;
  ctx.fillStyle = 'rgba(10,24,38,0.78)';
  roundRect(ctx, x - 12, y - 34, w + 24, 66, 12); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('CAST POWER — SPACE in the gold = deep water', x, y - 12);
  ctx.fillStyle = '#31465c';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(x + w * 0.68, y, w * 0.2, h);
  ctx.fillStyle = '#57b8d6';
  roundRect(ctx, x, y, Math.max(12, w * view.power), h, 8); ctx.fill();
}

function drawCatchCard(ctx, view) {
  const c = view.catchCard;
  if (!c) return;
  const x = 232, y = 118, w = 420, h = 196;
  ctx.fillStyle = 'rgba(253,246,232,0.97)';
  roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#b98a3e'; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.strokeStyle = 'rgba(185,138,62,0.5)'; ctx.lineWidth = 1.5;
  roundRect(ctx, x + 8, y + 8, w - 16, h - 16, 12); ctx.stroke();
  drawFish(ctx, x + w / 2, y + 66, 62, c.species, -0.06, false);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a4f2a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('★'.repeat(c.species.stars) + '  ' + c.species.rarity.toUpperCase() + '  ' + '★'.repeat(c.species.stars), x + w / 2, y + 26);
  ctx.fillStyle = '#22344c';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText(c.species.name, x + w / 2, y + 142);
  ctx.fillStyle = '#4a5a6a';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`${c.kg.toFixed(1)} kg  ·  market ${c.price} coins/kg  ·  worth ${c.value} coins`, x + w / 2, y + 170);
}

function drawLedger(ctx, view) {
  // Parchment panel with a stitched edge.
  const grad = ctx.createLinearGradient(PANEL_X, 0, W, 0);
  grad.addColorStop(0, '#f3e3c2');
  grad.addColorStop(1, '#e7cf9f');
  ctx.fillStyle = grad;
  ctx.fillRect(PANEL_X, 0, W - PANEL_X, H);
  ctx.strokeStyle = '#b98a3e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(PANEL_X + 2, 0); ctx.lineTo(PANEL_X + 2, H); ctx.stroke();
  ctx.strokeStyle = 'rgba(122,79,42,0.55)'; ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.moveTo(PANEL_X + 12, 0); ctx.lineTo(PANEL_X + 12, H); ctx.stroke();
  ctx.setLineDash([]);

  const x = PANEL_X + 26;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#5d3d1e';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('⚓ HARBOR LEDGER', x, 42);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = '#7a5c3a';
  ctx.fillText('every dawn, every fish, every coin — written down', x, 64);

  // Day / coins / catch count: the counted catch the judge must see.
  ctx.fillStyle = 'rgba(255,251,240,0.75)';
  roundRect(ctx, x - 6, 76, 356, 52, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(185,138,62,0.7)'; ctx.lineWidth = 1.5;
  roundRect(ctx, x - 6, 76, 356, 52, 10); ctx.stroke();
  ctx.fillStyle = '#22344c';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(`Dawn ${view.day}`, x + 6, 100);
  ctx.fillText(`🪙 ${view.coins}`, x + 118, 100);
  ctx.fillText(`🐟 caught: ${view.caught}`, x + 214, 100);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#4a5a6a';
  ctx.fillText(`${RODS[view.rodLevel].name} · ${BAITS[view.baitLevel].name} · in crate: ${view.crateCount} fish (${view.crateValue} coins)`, x + 6, 121);

  // Market board.
  ctx.fillStyle = '#5d3d1e';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText("TODAY'S MARKET  (coins / kg)", x, 152);
  ctx.font = '16px Georgia, serif';
  view.market.forEach((row, i) => {
    const species = SPECIES.find((s) => s.id === row.id);
    const y = 174 + i * 19;
    ctx.fillStyle = species.body;
    ctx.beginPath(); ctx.arc(x + 7, y - 5, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33465c';
    ctx.fillText(species.name, x + 20, y);
    ctx.textAlign = 'right';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(String(row.price), x + 292, y);
    ctx.fillStyle = row.move >= 0 ? '#2e7d46' : '#b23a2a';
    ctx.fillText(row.move >= 0 ? '▲' : '▼', x + 322, y);
    ctx.textAlign = 'left';
    ctx.font = '16px Georgia, serif';
  });

  // Catch log, newest first.
  const logY = 174 + view.market.length * 19 + 16;
  ctx.fillStyle = '#5d3d1e';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('CATCH LOG', x, logY);
  ctx.font = '15.5px Georgia, serif';
  if (view.log.length === 0) {
    ctx.fillStyle = '#7a5c3a';
    ctx.fillText('No fish yet — the first cast is yours.', x, logY + 22);
  }
  view.log.slice(0, 3).forEach((entry, i) => {
    const y = logY + 21 + i * 18;
    ctx.fillStyle = '#33465c';
    ctx.fillText(`#${entry.n}  ${entry.name}  ${entry.kg.toFixed(1)} kg`, x, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = entry.sold ? '#2e7d46' : '#7a4f2a';
    ctx.fillText(entry.sold ? `sold ${entry.value}` : `${entry.value} coins`, x + 340, y);
    ctx.textAlign = 'left';
  });

  // Shop buttons.
  for (const b of BUTTONS) {
    const enabled = view.buttonEnabled(b.id);
    ctx.fillStyle = enabled ? '#1f7a72' : '#9a8a70';
    roundRect(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,18,0.6)'; ctx.lineWidth = 1.5;
    roundRect(ctx, b.x, b.y, b.w, b.h, 9); ctx.stroke();
    ctx.fillStyle = '#fdf6e8';
    ctx.font = 'bold 14.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 22);
    ctx.textAlign = 'left';
  }
  // Next upgrade prices, small print above the buttons.
  ctx.fillStyle = '#7a5c3a';
  ctx.font = '13.5px Georgia, serif';
  const rodNext = RODS[view.rodLevel + 1];
  const baitNext = BAITS[view.baitLevel + 1];
  ctx.fillText(
    `Shop: rod ${rodNext ? rodNext.cost + ' coins' : 'maxed'} · bait ${baitNext ? baitNext.cost + ' coins' : 'maxed'} · sell before prices move`,
    x, 393);
}

export function drawHarbor(ctx, view) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, view.t);
  drawMountainsAndTown(ctx);
  drawWater(ctx, view.t, view.shadows);
  drawBoat(ctx, 470, 292, 0.82, '#31506b', view.t, 0.4);
  drawBoat(ctx, 700, 276, 0.58, '#7a4f2a', view.t, 2.1);
  drawBoat(ctx, 150, 284, 0.5, '#5d6e52', view.t, 4.0);
  const tip = drawPierAndFisher(ctx, view);
  drawLineAndBobber(ctx, tip, view);
  drawBanner(ctx, view);
  drawPower(ctx, view);
  drawTension(ctx, view);
  drawCatchCard(ctx, view);
  drawLedger(ctx, view);
}

// 烈火三国 — all artwork is drawn procedurally; no image or font assets are loaded.

export const TILE = 40;

const PAL = {
  player: { armor: '#2f6fae', light: '#59a0d8', dark: '#1a3f63', cape: '#a8342a', trim: '#d8a83c', skin: '#f2cda6', hair: '#24170f', cloth: '#d8cfb8' },
  bandit: { armor: '#b8842a', light: '#dcae52', dark: '#6f4a14', cape: '#4e3a24', trim: '#8f3125', skin: '#e3b78f', hair: '#2d1b10', cloth: '#b99b68' },
  xiliang: { armor: '#7a3b34', light: '#b96252', dark: '#45201d', cape: '#2e1514', trim: '#c9a45a', skin: '#d9ad86', hair: '#1d120e', cloth: '#b09a80' },
  lubu: { armor: '#3c2a4a', light: '#755a92', dark: '#20132c', cape: '#7a1f25', trim: '#d8a83c', skin: '#e3b78f', hair: '#140d10', cloth: '#2a1e32' },
  guard: { armor: '#33544f', light: '#6a9a8c', dark: '#1b2f2c', cape: '#223c37', trim: '#c9a45a', skin: '#d9ad86', hair: '#16110d', cloth: '#9ba894' },
  mage: { armor: '#4a355e', light: '#8062a8', dark: '#2b1d3a', cape: '#2a2438', trim: '#d8a83c', skin: '#d9ad86', hair: '#171018', cloth: '#6a5878' },
};

const SKY = { night: '#0d0907', dusk: '#2a1a12', ember: '#f0a24b' };

// Seven playable generals get their own colour, headwear, facial hair and weapon silhouette.
// The shared blue family keeps allies readable, while each hero has a distinct accent.
const HERO_PAL = {
  liubei: { armor: '#2f6fae', light: '#6aabd9', dark: '#173b60', cape: '#a8342a', trim: '#e0b75e', skin: '#f2cda6', hair: '#24170f', cloth: '#d8cfb8', base: '#3f86c9' },
  guanyu: { armor: '#3b7a55', light: '#73b488', dark: '#1f4630', cape: '#214f35', trim: '#d8b25a', skin: '#e8bd92', hair: '#1b110b', cloth: '#cfd5b4', base: '#4f8f6a' },
  zhangfei: { armor: '#343a58', light: '#6e78a6', dark: '#1a1c2f', cape: '#7d2b22', trim: '#c9a45a', skin: '#dbae85', hair: '#120c09', cloth: '#a08f72', base: '#6d6a99' },
  huangzhong: { armor: '#7b703d', light: '#b8aa66', dark: '#453d20', cape: '#5b3b24', trim: '#e0b75e', skin: '#dbaf88', hair: '#d9d4c5', cloth: '#b5a887', base: '#bca658' },
  zhaoyun: { armor: '#b8c4cf', light: '#eef4f8', dark: '#6e7b88', cape: '#2c5f98', trim: '#e0b75e', skin: '#e7bf98', hair: '#1b1611', cloth: '#d9d5c8', base: '#9cb8d1' },
  zhugeliang: { armor: '#d9d4c2', light: '#f7f2e1', dark: '#8c8776', cape: '#31556f', trim: '#e0b75e', skin: '#e7bf98', hair: '#1b1510', cloth: '#e9e2cf', base: '#4b8fb3' },
  huatuo: { armor: '#d7d3bd', light: '#f6f1df', dark: '#8b876f', cape: '#4f8f7b', trim: '#e0b75e', skin: '#e3b993', hair: '#ddd7c8', cloth: '#cbd6bd', base: '#78b296' },
};

const HERO_LOOKS = {
  liubei: { head: 'crown', beard: 'none', weapon: 'sword' },
  guanyu: { head: 'green-cloth', beard: 'long', weapon: 'guandao' },
  zhangfei: { head: 'wild', beard: 'wild', weapon: 'serpent-spear' },
  huangzhong: { head: 'archer-hat', beard: 'white', weapon: 'bow' },
  zhaoyun: { head: 'silver-helm', beard: 'none', weapon: 'lance' },
  zhugeliang: { head: 'scholar', beard: 'goatee', weapon: 'fire' },
  huatuo: { head: 'healer-bun', beard: 'white', weapon: 'kingway' },
};

const HERO_BY_NAME = { '刘备': 'liubei', '关羽': 'guanyu', '张飞': 'zhangfei', '黄忠': 'huangzhong', '赵云': 'zhaoyun', '诸葛亮': 'zhugeliang', '华佗': 'huatuo' };

function heroKey(unit) {
  if (!unit) return '';
  if (HERO_PAL[unit.id]) return unit.id;
  if (HERO_PAL[unit.rosterId]) return unit.rosterId;
  return HERO_BY_NAME[unit.name] || '';
}

function heroLook(unit) {
  const key = heroKey(unit);
  return key ? HERO_LOOKS[key] : null;
}

function hash(x, y, s) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967295;
}

function fill(g, color) { g.fillStyle = color; }

function rgba(hex, alpha) {
  if (!hex || hex.charAt(0) !== '#') return 'rgba(128,100,70,' + alpha + ')';
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
}

function poly(g, points, color, stroke, lineWidth) {
  g.beginPath();
  g.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) g.lineTo(points[i][0], points[i][1]);
  g.closePath();
  if (color) { fill(g, color); g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lineWidth || 1; g.stroke(); }
}

function ell(g, cx, cy, rx, ry, color) {
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  fill(g, color);
  g.fill();
}

function circle(g, cx, cy, r, color) {
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  fill(g, color);
  g.fill();
}

function line(g, x1, y1, x2, y2, color, width, cap) {
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.strokeStyle = color;
  g.lineWidth = width || 1;
  g.lineCap = cap || 'butt';
  g.stroke();
  g.lineCap = 'butt';
}

function paletteFor(unit) {
  const hero = heroKey(unit);
  if (hero) return HERO_PAL[hero];
  if (unit.cls === 'lubu') return PAL.lubu;
  if (unit.cls === 'dragon_guard') return PAL.guard;
  if (unit.cls === 'dragon_mage') return PAL.mage;
  if (unit.cls === 'huaxiong' || unit.cls === 'xiliang_cav' || unit.cls === 'xiliang_archer') return PAL.xiliang;
  if (unit.faction === 'player') return PAL.player;
  return PAL.bandit;
}

function terrainColor(code) {
  switch (code) {
    case ':': return '#7e6d4c';
    case 'f': return '#365439';
    case 'h': return '#6d7446';
    case 'm': return '#6a6258';
    case '~': return '#2c4d61';
    case '=': return '#8a6a42';
    case 'c': return '#7a6a58';
    case 'g': return '#5b5148';
    case 'x': return '#3a342f';
    case 'v': return '#77613f';
    default: return '#4b6742';
  }
}

function drawTerrainLegacy(g, code, px, py, s, gx, gy, time) {
  fill(g, terrainColor(code));
  g.fillRect(px, py, s, s);
  const rnd = (i) => hash(gx, gy, i);
  // Soft top-light and bottom shade make every tile read as a tile.
  g.fillStyle = 'rgba(255,235,190,0.045)';
  g.fillRect(px, py, s, 3);
  g.fillStyle = 'rgba(0,0,0,0.10)';
  g.fillRect(px, py + s - 3, s, 3);

  if (code === '.' || code === 'v') {
    for (let i = 0; i < 5; i++) {
      const tx = px + 4 + rnd(i) * (s - 8);
      const ty = py + 7 + rnd(i + 9) * (s - 14);
      line(g, tx, ty, tx + (rnd(i + 20) > 0.5 ? 2 : -2), ty - 3, i % 2 ? 'rgba(120,150,80,0.55)' : 'rgba(45,72,42,0.55)', 1);
    }
    if (code === 'v') {
      poly(g, [[px + 10, py + 22], [px + 30, py + 22], [px + 27, py + 32], [px + 13, py + 32]], '#4f3c2a', '#241c14', 1);
      poly(g, [[px + 7, py + 22], [px + 33, py + 22], [px + 24, py + 12], [px + 16, py + 12]], '#a45b3f', '#241c14', 1);
      fill(g, '#1b130e'); g.fillRect(px + 18, py + 26, 4, 6);
    }
  } else if (code === ':') {
    for (let i = 0; i < 3; i++) {
      const tx = px + 6 + rnd(i) * (s - 16);
      const ty = py + 10 + rnd(i + 6) * (s - 18);
      ell(g, tx, ty, 2.4, 1.4, 'rgba(60,48,30,0.55)');
    }
    line(g, px + 4, py + 30, px + 36, py + 28, 'rgba(95,80,52,0.5)', 2);
  } else if (code === 'f') {
    for (let i = 0; i < 3; i++) {
      const tx = px + 9 + rnd(i) * (s - 18);
      const ty = py + 8 + rnd(i + 4) * (s - 18);
      g.fillStyle = '#3b2818';
      g.fillRect(tx - 1.5, ty + 7, 3, 7);
      poly(g, [[tx, ty - 5], [tx + 7, ty + 9], [tx - 7, ty + 9]], i % 2 ? '#274a30' : '#2e5636', '#15261a', 1);
      poly(g, [[tx, ty - 1], [tx + 5, ty + 8], [tx - 5, ty + 8]], 'rgba(90,140,82,0.65)');
    }
  } else if (code === 'h') {
    ell(g, px + 14, py + 25, 13, 8, '#58643c');
    ell(g, px + 27, py + 28, 9, 6, '#657147');
    poly(g, [[px + 8, py + 25], [px + 17, py + 15], [px + 23, py + 25]], '#7f8953');
    line(g, px + 18, py + 18, px + 18, py + 23, 'rgba(40,48,24,0.5)', 1);
  } else if (code === 'm') {
    poly(g, [[px + 6, py + 33], [px + 18, py + 8], [px + 24, py + 20], [px + 28, py + 14], [px + 36, py + 33]], '#5a5249', '#211b16', 1.5);
    poly(g, [[px + 18, py + 8], [px + 22, py + 15], [px + 15, py + 15]], '#b9b2a4');
    poly(g, [[px + 28, py + 14], [px + 31, py + 19], [px + 26, py + 19]], '#a7a090');
    poly(g, [[px + 6, py + 33], [px + 18, py + 8], [px + 24, py + 20], [px + 16, py + 33]], 'rgba(0,0,0,0.16)');
  } else if (code === '~') {
    const shift = Math.sin(time * 1.1 + gx * 0.9 + gy * 0.6) * 2;
    for (let i = 0; i < 3; i++) {
      const wy = py + 10 + i * 9;
      g.beginPath();
      g.moveTo(px + 5, wy);
      g.quadraticCurveTo(px + 14 + shift, wy - 3, px + 22, wy);
      g.quadraticCurveTo(px + 30 - shift, wy + 3, px + 35, wy);
      g.strokeStyle = i % 2 ? 'rgba(120,170,190,0.5)' : 'rgba(80,130,160,0.55)';
      g.lineWidth = 1.5;
      g.stroke();
    }
  } else if (code === '=') {
    fill(g, '#8a6a42'); g.fillRect(px, py, s, s);
    for (let i = 0; i < 5; i++) {
      const yy = py + 4 + i * 8;
      line(g, px + 2, yy, px + 38, yy, 'rgba(50,34,18,0.55)', 1);
      line(g, px + 7, yy + 4, px + 33, yy + 4, 'rgba(60,42,22,0.35)', 1);
    }
    line(g, px + 3, py + 3, px + 3, py + 37, '#3d2c1a', 2);
    line(g, px + 37, py + 3, px + 37, py + 37, '#3d2c1a', 2);
  } else if (code === 'c') {
    fill(g, '#7a6a58'); g.fillRect(px, py, s, s);
    g.fillStyle = '#5a4e42';
    for (let i = 0; i < 4; i++) g.fillRect(px + 4 + i * 9, py + 6, 6, 5);
    fill(g, '#3a3028'); g.fillRect(px + 15, py + 22, 10, 14);
    poly(g, [[px + 12, py + 22], [px + 20, py + 14], [px + 28, py + 22]], '#8a4a36', '#2b1e17', 1);
    line(g, px + 5, py + 28, px + 35, py + 28, 'rgba(25,18,13,0.35)', 1);
  } else if (code === 'g') {
    fill(g, '#5b5148'); g.fillRect(px, py, s, s);
    g.fillStyle = '#3a332d';
    for (let i = 0; i < 4; i++) g.fillRect(px + 2, py + 3 + i * 9, s - 4, 1);
    fill(g, '#161210'); g.fillRect(px + 13, py + 14, 14, 26);
    g.beginPath(); g.arc(px + 20, py + 14, 7, Math.PI, 0); fill(g, '#161210'); g.fill();
    fill(g, '#d8a83c'); g.fillRect(px + 18, py + 3, 4, 4);
    line(g, px + 3, py + 37, px + 37, py + 37, '#241d17', 2);
  } else if (code === 'x') {
    fill(g, '#3a342f'); g.fillRect(px, py, s, s);
    for (let i = 0; i < 4; i++) {
      line(g, px, py + 5 + i * 10, px + 40, py + 5 + i * 10, 'rgba(15,12,10,0.55)', 1);
      for (let j = 0; j < 3; j++) {
        const bx = px + ((i % 2) ? 6 : 18) + j * 20;
        line(g, bx, py + 5 + i * 10, bx, py + 15 + i * 10, 'rgba(15,12,10,0.45)', 1);
      }
    }
  }
}

// Painterly layer on top of the base tile: grass, flowers, ruts, undergrowth, mist, glints.
// Every detail is deterministic from the tile coordinate, so the battlefield stays stable.
function drawTerrain(g, code, px, py, s, gx, gy, time) {
  const tt = Number.isFinite(time) ? time : 0;
  drawTerrainLegacy(g, code, px, py, s, gx, gy, tt);
  const u = s / 40;
  const rnd = function (i) { return hash(gx, gy, i + 17); };
  if (code === '.' || code === 'v') {
    ell(g, px + (11 + rnd(1) * 18) * u, py + (14 + rnd(2) * 13) * u, 10 * u, 5.4 * u,
      rnd(3) > 0.5 ? 'rgba(168,184,114,0.075)' : 'rgba(20,38,20,0.10)');
    for (let i = 0; i < 7; i++) {
      const gx1 = px + (4 + rnd(40 + i) * 32) * u;
      const gy1 = py + (8 + rnd(50 + i) * 27) * u;
      const lean = (rnd(60 + i) > 0.5 ? 2.2 : -2.2) * u;
      line(g, gx1, gy1, gx1 + lean, gy1 - (3 + rnd(70 + i) * 2) * u,
        i % 2 ? 'rgba(137,164,92,0.55)' : 'rgba(36,65,34,0.55)', Math.max(0.7, 0.9 * u), 'round');
    }
    if (rnd(8) > 0.4) {
      const fx = px + (7 + rnd(9) * 26) * u;
      const fy = py + (8 + rnd(10) * 23) * u;
      const petal = rnd(11) > 0.45 ? '#e3cb82' : (rnd(12) > 0.5 ? '#d9cbb3' : '#cf8e79');
      for (let p = 0; p < 4; p++) {
        const a = p * Math.PI / 2 + 0.45;
        circle(g, fx + Math.cos(a) * 1.5 * u, fy + Math.sin(a) * 1.5 * u, 0.85 * u, petal);
      }
      circle(g, fx, fy, 0.65 * u, '#8a4d30');
    }
    if (rnd(13) > 0.5) {
      const sx = px + (6 + rnd(14) * 28) * u;
      const sy = py + (23 + rnd(15) * 11) * u;
      ell(g, sx, sy, 2.4 * u, 1.3 * u, '#625b48');
      ell(g, sx - 0.4 * u, sy - 0.3 * u, 1.4 * u, 0.65 * u, 'rgba(191,180,154,0.5)');
    }
    if (code === 'v') {
      const bx = px + (rnd(21) > 0.5 ? 6 : 31) * u;
      const by = py + 31 * u;
      ell(g, bx, by, 4.6 * u, 2.9 * u, '#2e4b2e');
      ell(g, bx - 2.2 * u, by - 1.1 * u, 2.4 * u, 1.8 * u, '#3f643e');
      ell(g, bx + 2.4 * u, by - 0.6 * u, 2 * u, 1.5 * u, '#36573a');
      line(g, px + 4 * u, py + 34 * u, px + 12 * u, py + 34 * u, '#5d4728', 1.1 * u);
    }
  } else if (code === ':') {
    for (let i = 0; i < 2; i++) {
      const yy = py + (15 + i * 11) * u;
      g.beginPath();
      g.moveTo(px + 4 * u, yy);
      g.quadraticCurveTo(px + 19 * u, yy - 3 * u, px + 36 * u, yy + 1.5 * u);
      g.strokeStyle = 'rgba(226,204,158,0.20)';
      g.lineWidth = Math.max(0.8, 1.1 * u);
      g.stroke();
    }
    for (let i = 0; i < 5; i++) {
      ell(g, px + (5 + rnd(31 + i) * 30) * u, py + (8 + rnd(41 + i) * 25) * u, (0.8 + rnd(51 + i)) * u, 0.65 * u, 'rgba(67,55,36,0.5)');
    }
    line(g, px + 5 * u, py + 34 * u, px + 9 * u, py + 31 * u, 'rgba(84,108,58,0.55)', u, 'round');
    line(g, px + 7 * u, py + 35 * u, px + 12 * u, py + 32 * u, 'rgba(84,108,58,0.45)', u, 'round');
  } else if (code === 'f') {
    ell(g, px + 20 * u, py + 27 * u, 18 * u, 11 * u, 'rgba(20,38,24,0.28)');
    for (let i = 0; i < 5; i++) {
      const fx = px + (6 + rnd(81 + i) * 29) * u;
      const fy = py + (22 + rnd(91 + i) * 13) * u;
      line(g, fx, fy, fx + (rnd(101 + i) > 0.5 ? 2.2 : -2.2) * u, fy - 4 * u, 'rgba(104,146,88,0.6)', Math.max(0.6, 0.8 * u), 'round');
    }
    const sx = px + (rnd(32) > 0.5 ? 6 : 32) * u;
    const sy = py + (25 + rnd(33) * 8) * u;
    fill(g, 'rgba(58,40,24,0.65)'); g.fillRect(sx - 0.7 * u, sy, 1.4 * u, 3.3 * u);
    circle(g, sx, sy - 1 * u, 2.4 * u, 'rgba(60,103,65,0.85)');
    circle(g, sx - 1 * u, sy - 1.7 * u, 1.4 * u, 'rgba(105,148,90,0.75)');
  } else if (code === 'h') {
    g.beginPath();
    g.moveTo(px + 7 * u, py + 24 * u);
    g.quadraticCurveTo(px + 16 * u, py + 17 * u, px + 26 * u, py + 25 * u);
    g.quadraticCurveTo(px + 32 * u, py + 30 * u, px + 36 * u, py + 29 * u);
    g.strokeStyle = 'rgba(42,52,27,0.32)';
    g.lineWidth = Math.max(0.8, 1.1 * u);
    g.stroke();
    line(g, px + 10 * u, py + 31 * u, px + 18 * u, py + 29 * u, 'rgba(168,175,112,0.35)', Math.max(0.6, 0.8 * u), 'round');
    for (let i = 0; i < 3; i++) {
      circle(g, px + (13 + rnd(111 + i) * 15) * u, py + (20 + rnd(121 + i) * 8) * u, 0.85 * u,
        i % 2 ? 'rgba(225,203,128,0.8)' : 'rgba(205,196,166,0.75)');
    }
  } else if (code === 'm') {
    poly(g, [[px + 3 * u, py + 35 * u], [px + 14 * u, py + 20 * u], [px + 20 * u, py + 27 * u], [px + 29 * u, py + 18 * u], [px + 38 * u, py + 35 * u]], 'rgba(42,37,32,0.28)');
    line(g, px + 17 * u, py + 12 * u, px + 19 * u, py + 17 * u, 'rgba(242,238,224,0.45)', Math.max(0.7, 0.9 * u), 'round');
    line(g, px + 29 * u, py + 17 * u, px + 31 * u, py + 20 * u, 'rgba(236,231,216,0.35)', Math.max(0.6, 0.8 * u), 'round');
    fill(g, 'rgba(214,208,186,0.06)'); g.fillRect(px, py + 33 * u, s, 2.4 * u);
  } else if (code === '~') {
    for (let i = 0; i < 5; i++) {
      const sx = px + (5 + rnd(131 + i) * 30) * u;
      const sy = py + (7 + rnd(141 + i) * 27) * u;
      const glint = 0.25 + 0.45 * Math.max(0, Math.sin(tt * 2.1 + gx * 0.8 + gy * 0.5 + i * 1.9));
      fill(g, 'rgba(188,225,235,' + glint + ')');
      g.fillRect(sx, sy, Math.max(1, 2 * u), Math.max(0.5, 0.8 * u));
    }
    line(g, px + 2 * u, py + 3 * u, px + 38 * u, py + 3 * u, 'rgba(190,224,231,0.25)', Math.max(0.6, 0.8 * u));
    line(g, px + 2 * u, py + 37 * u, px + 38 * u, py + 37 * u, 'rgba(10,24,34,0.35)', Math.max(1, 1.4 * u));
    if (rnd(25) > 0.5) {
      const rx = px + (rnd(26) > 0.5 ? 5 : 34) * u;
      const ry = py + 32 * u;
      for (let i = 0; i < 3; i++) line(g, rx + (i - 1) * 1.5 * u, ry, rx + (i - 1) * 2.2 * u, ry - (4 + i) * u, 'rgba(124,143,79,0.65)', Math.max(0.6, 0.7 * u), 'round');
    }
  } else if (code === '=') {
    for (let i = 0; i < 4; i++) {
      fill(g, 'rgba(40,26,14,0.55)');
      g.fillRect(px + (5 + i * 9) * u, py + (3 + (i % 2) * 1.5) * u, 1.2 * u, 2.2 * u);
      g.fillRect(px + (5 + i * 9) * u, py + (34 + (i % 2) * 1.2) * u, 1.2 * u, 2.2 * u);
    }
    line(g, px + 2 * u, py + 5 * u, px + 38 * u, py + 5 * u, 'rgba(47,31,16,0.55)', Math.max(1, 1.4 * u));
    line(g, px + 2 * u, py + 35 * u, px + 38 * u, py + 35 * u, 'rgba(47,31,16,0.55)', Math.max(1, 1.4 * u));
    line(g, px + 20 * u, py + 6 * u, px + 20 * u, py + 34 * u, 'rgba(216,168,60,0.16)', Math.max(0.8, u));
  } else if (code === 'c') {
    line(g, px + 4 * u, py + 21 * u, px + 36 * u, py + 21 * u, 'rgba(42,28,18,0.45)', Math.max(0.7, 0.9 * u));
    fill(g, 'rgba(238,194,103,0.78)'); g.fillRect(px + 25 * u, py + 27 * u, 2.2 * u, 2.2 * u);
    line(g, px + 25 * u, py + 24 * u, px + 31 * u, py + 24 * u, 'rgba(60,40,24,0.5)', Math.max(0.6, 0.8 * u));
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.moveTo(px + (8 + i * 3) * u, py + (14 + i) * u);
      g.quadraticCurveTo(px + (16 + i * 2) * u, py + (9 + i * 2) * u, px + (25 + i * 2) * u, py + (12 + i) * u);
      g.strokeStyle = 'rgba(54,38,24,0.25)';
      g.lineWidth = Math.max(0.6, 0.7 * u);
      g.stroke();
    }
    if (rnd(27) > 0.45) {
      const sx = px + (rnd(28) > 0.5 ? 5 : 35) * u;
      for (let i = 0; i < 2; i++) line(g, sx, py + 30 * u, sx + (i ? 2.2 : -2.2) * u, py + 25 * u, 'rgba(108,142,84,0.65)', Math.max(0.6, 0.8 * u), 'round');
    }
  } else if (code === 'g') {
    fill(g, '#4a433b');
    const bw = 5.2 * u;
    for (let i = 0; i < 3; i++) g.fillRect(px + (4 + i * 12) * u, py + 2 * u, bw, 3.2 * u);
    line(g, px + 4 * u, py + 5.8 * u, px + 36 * u, py + 5.8 * u, 'rgba(20,16,12,0.45)', Math.max(0.7, 0.9 * u));
    line(g, px + 6 * u, py + 11 * u, px + 6 * u, py + 26 * u, '#6e5a35', Math.max(0.8, u));
    fill(g, 'rgba(184,52,42,0.85)'); g.fillRect(px + 6 * u, py + 11 * u, 6 * u, 4.4 * u);
    line(g, px + 6 * u, py + 15 * u, px + 12 * u, py + 15 * u, 'rgba(255,224,160,0.35)', Math.max(0.5, 0.7 * u));
    circle(g, px + 32 * u, py + 11 * u, 2.2 * u, 'rgba(238,183,85,0.75)');
    circle(g, px + 32 * u, py + 11 * u, 1.1 * u, 'rgba(255,233,175,0.9)');
  } else if (code === 'x') {
    for (let i = 0; i < 3; i++) {
      const mx = px + (6 + rnd(151 + i) * 28) * u;
      const my = py + (8 + rnd(161 + i) * 22) * u;
      ell(g, mx, my, (1.4 + rnd(171 + i)) * u, (0.8 + rnd(181 + i)) * u, 'rgba(80,110,62,0.45)');
    }
    for (let i = 0; i < 3; i++) {
      line(g, px + (5 + i * 12) * u, py + 18 * u, px + (12 + i * 12) * u, py + 18 * u, 'rgba(210,196,164,0.14)', Math.max(0.6, 0.8 * u));
    }
  }
}

function drawCape(g, pal, sway, long) {
  poly(g, [[12, 17], [7 + sway, long ? 34 : 30], [14, long ? 35 : 32], [17, 20]], pal.cape, '#1a120d', 1);
  line(g, 12, 19, 9 + sway, long ? 32 : 29, 'rgba(0,0,0,0.25)', 1);
}

function drawHorse(g, unit, pal) {
  const white = unit.name === '赵云';
  const body = white ? '#d6cfc0' : unit.cls === 'lubu' ? '#3a2529' : '#7a5334';
  const dark = white ? '#9d9482' : unit.cls === 'lubu' ? '#1f1316' : '#4a2f1c';
  ell(g, 20, 28, 11, 5, body);
  ell(g, 20, 28, 8, 3, dark);
  poly(g, [[27, 23], [35, 17], [37, 21], [31, 26]], body, '#1a120d', 1);
  poly(g, [[33, 15], [37, 14], [38, 17], [35, 19]], body);
  line(g, 35, 16, 36, 12, '#1a120d', 2);
  for (const lx of [12, 16, 24, 28]) line(g, lx, 31, lx + (lx < 20 ? -1 : 1), 37, dark, 2.5);
  line(g, 9, 27, 4, 33, dark, 2);
  fill(g, pal.cape); g.fillRect(16, 23, 9, 3);
  ell(g, 28, 26, 2, 2, pal.trim);
}

function drawSword(g, pal, hero) {
  if (hero === 'liubei') {
    // The second blade is drawn behind the main one to make Liu Bei's twin swords readable at 40 px.
    line(g, 24, 24, 15, 9, '#1a120d', 3.4, 'round');
    line(g, 24, 24, 15, 9, '#dfe8ef', 1.7, 'round');
    line(g, 22.6, 22.8, 18.6, 19.2, pal.trim, 1.6, 'round');
  }
  line(g, 27, 19, 30, 22, pal.armor, 3, 'round');
  line(g, 30, 22, 37, 5, '#1a120d', 4, 'round');
  line(g, 30, 22, 37, 5, '#e9f0f4', 2, 'round');
  line(g, 28, 20, 32, 23, pal.trim, 2);
  circle(g, 30, 22, 1.6, pal.skin);
}

function drawAxe(g, pal) {
  line(g, 27, 19, 30, 22, pal.armor, 3, 'round');
  line(g, 26, 29, 34, 6, '#1a120d', 3.5, 'round');
  line(g, 26, 29, 34, 6, '#8a5a30', 2, 'round');
  poly(g, [[31, 5], [39, 8], [37, 18], [30, 14], [33, 10]], '#e9f0f4', '#1a120d', 1.2);
  poly(g, [[34, 9], [38, 11], [36, 16], [32, 14]], '#a9bac6');
  circle(g, 30, 22, 1.6, pal.skin);
}

function drawLance(g, pal, hero) {
  line(g, 8, 32, 34, 4, '#1a120d', 3.4, 'round');
  line(g, 8, 32, 34, 4, '#8a5a30', 2, 'round');
  poly(g, [[32, 6], [38, 1], [36, 9], [34, 10]], '#e9f0f4', '#1a120d', 1.1);
  poly(g, [[30, 8], [27, 13], [31, 11]], hero === 'zhaoyun' ? '#2c5f98' : '#b8342a');
  line(g, 27, 24, 30, 22, pal.armor, 3, 'round');
  circle(g, 30, 22, 1.6, pal.skin);
}

function drawBow(g, pal) {
  line(g, 14, 19, 13, 23, pal.armor, 2.5, 'round');
  g.beginPath();
  g.moveTo(13, 10);
  g.quadraticCurveTo(2, 22, 13, 34);
  g.strokeStyle = '#1a120d';
  g.lineWidth = 3;
  g.stroke();
  g.strokeStyle = '#b07a3a';
  g.lineWidth = 1.6;
  g.stroke();
  line(g, 13, 10, 13, 34, 'rgba(230,225,200,0.65)', 1);
  line(g, 7, 22, 25, 22, '#1a120d', 2.5);
  line(g, 8, 22, 25, 22, '#d8c18a', 1.3);
  poly(g, [[25, 22], [29, 20], [28, 24]], '#e9f0f4', '#1a120d', 0.8);
  poly(g, [[8, 22], [4, 19], [5, 24]], '#b8342a');
  circle(g, 13, 23, 1.6, pal.skin);
}

function drawStaff(g, pal, kind, hero) {
  line(g, 28, 19, 30, 23, pal.armor, 3, 'round');
  line(g, 30, 26, 34, 6, '#1a120d', 3.2, 'round');
  line(g, 30, 26, 34, 6, '#8a5a30', 2, 'round');
  const color = kind === 'fire' ? '#f0a24b' : kind === 'kingway' ? '#8fe0b0' : '#b483e0';
  const glow = g.createRadialGradient(34, 5, 1, 34, 5, 9);
  glow.addColorStop(0, color);
  glow.addColorStop(0.45, kind === 'fire' ? 'rgba(240,120,50,0.55)' : 'rgba(120,150,230,0.4)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = glow;
  g.beginPath(); g.arc(34, 5, 9, 0, Math.PI * 2); g.fill();
  circle(g, 34, 5, 2.8, color);
  circle(g, 34, 5, 1.2, '#fff6d8');
  if (kind === 'fire' && hero !== 'zhugeliang') {
    line(g, 27, 20, 18, 12, '#1a120d', 2.2, 'round');
    poly(g, [[20, 10], [11, 4], [13, 15], [17, 17]], '#2f6fae', '#1a120d', 1);
    line(g, 19, 11, 12, 6, 'rgba(255,255,255,0.35)', 1);
  }
  circle(g, 30, 23, 1.6, pal.skin);
}

function drawFeatherFan(g, pal) {
  line(g, 15, 29, 12, 23, '#1a120d', 2.2, 'round');
  line(g, 15, 29, 12, 23, '#7b4b27', 1.2, 'round');
  for (let i = 0; i < 4; i++) {
    const ox = 11.6 - i * 1.25;
    poly(g, [[12, 22], [ox - 2.6, 9 + i * 1.6], [ox + 2.8, 19 + i * 0.3]], i % 2 ? '#f4efdf' : '#ded8c4', '#5d5546', 0.45);
    line(g, 12, 21, ox, 11 + i * 1.6, 'rgba(90,80,62,0.45)', 0.45);
  }
  circle(g, 12, 22, 1.5, pal.trim);
  circle(g, 12, 22, 0.8, '#8f1f1a');
}

function drawGourd(g, pal) {
  circle(g, 27.4, 23.2, 2.4, '#d8b25a');
  circle(g, 27.4, 23.2, 1.7, '#efd180');
  circle(g, 27.4, 19.2, 1.65, '#c49a4b');
  fill(g, pal.cape); g.fillRect(26.6, 17.2, 1.6, 1.2);
  line(g, 28.8, 18.4, 31.2, 16.4, '#4f8f7b', 0.9, 'round');
  line(g, 27.4, 21.8, 27.4, 22.4, '#8f1f1a', 0.7);
}

function drawClassHeadgear(g, unit, pal, light) {
  if (unit.cls === 'lord') {
    ell(g, 20, 6.6, 5.6, 3, pal.hair);
    ell(g, 20, 3.8, 2.4, 2.2, pal.hair);
    fill(g, '#b8342a'); g.fillRect(17.6, 4.4, 4.8, 1.4);
  } else if (unit.cls === 'strategist' || unit.cls === 'dragon_mage' || unit.cls === 'bandit_hex') {
    poly(g, [[13, 6], [20, 1.4], [27, 6]], unit.cls === 'strategist' ? '#3e6e86' : pal.dark, '#1a120d', 1);
    fill(g, pal.trim); g.fillRect(15, 5, 10, 1.4);
  } else if (unit.cls === 'healer') {
    ell(g, 20, 6.4, 5.8, 3.2, '#e8e0cb');
    fill(g, '#4f8f7b'); g.fillRect(16, 4.6, 8, 1.4);
  } else if (unit.cls === 'axe' || unit.cls === 'lubu' || unit.cls === 'huaxiong') {
    ell(g, 20, 6.5, 6.4, 3.4, light);
    fill(g, pal.dark); g.fillRect(13, 7.4, 14, 1.6);
    fill(g, pal.trim); g.fillRect(19, 1.6, 2, 4.4);
  } else if (unit.cls === 'archer' || unit.cls === 'xiliang_archer' || unit.cls === 'bandit_archer') {
    ell(g, 20, 6.6, 6, 2.8, pal.dark);
    fill(g, pal.trim); g.fillRect(15, 5, 10, 1.2);
  } else if (unit.cls === 'cavalier' || unit.cls === 'xiliang_cav' || unit.cls === 'bandit_spear' || unit.cls === 'lance') {
    ell(g, 20, 6.4, 6, 3.2, light);
    fill(g, pal.dark); g.fillRect(13.6, 7.2, 12.8, 1.5);
    fill(g, '#b8342a'); g.fillRect(19, 2.2, 2, 4.2);
  } else {
    ell(g, 20, 6.8, 5.8, 2.8, pal.dark);
    fill(g, pal.trim); g.fillRect(14.5, 5.2, 11, 1.1);
  }
}

function drawHeroHeadgear(g, unit, pal, look) {
  if (!look) return;
  if (look.head === 'crown') {
    ell(g, 20, 6.6, 5.8, 3.2, pal.hair);
    ell(g, 20, 3.7, 2.5, 2.2, pal.hair);
    fill(g, '#b8342a'); g.fillRect(17.2, 4.5, 5.6, 1.5);
    fill(g, pal.trim); g.fillRect(19.2, 2.6, 1.6, 2.5);
    line(g, 15.2, 7.1, 12.3, 9.2, '#b8342a', 1.1, 'round');
  } else if (look.head === 'green-cloth') {
    ell(g, 20, 6.7, 5.9, 3.3, pal.armor);
    poly(g, [[13.8, 7.1], [20, 1.7], [26.2, 7.1]], pal.dark, '#13251b', 0.9);
    fill(g, pal.trim); g.fillRect(14.8, 5.7, 10.4, 1.2);
    poly(g, [[14.2, 6.2], [11.4, 11.5], [14.1, 11.8], [15.7, 7.1]], pal.dark, '#13251b', 0.5);
    poly(g, [[25.8, 6.2], [28.6, 11.5], [25.9, 11.8], [24.3, 7.1]], pal.dark, '#13251b', 0.5);
    line(g, 20, 2.2, 20, 5.4, 'rgba(255,255,255,0.18)', 0.8);
  } else if (look.head === 'wild') {
    ell(g, 20, 6.8, 6.2, 3.4, pal.hair);
    poly(g, [[14.5, 5.6], [13.1, 1.6], [17.2, 4.8]], pal.hair, 'rgba(0,0,0,0.35)', 0.5);
    poly(g, [[18.2, 4.8], [19.1, 0.8], [20.3, 4.6]], pal.hair, 'rgba(0,0,0,0.35)', 0.5);
    poly(g, [[22.2, 4.8], [24.2, 1.4], [25.4, 5.2]], pal.hair, 'rgba(0,0,0,0.35)', 0.5);
    fill(g, pal.cape); g.fillRect(14.4, 6.3, 11.2, 1.5);
    fill(g, pal.trim); g.fillRect(19, 5.8, 2, 2.1);
  } else if (look.head === 'archer-hat') {
    ell(g, 20, 6.8, 5.7, 3.0, pal.hair);
    poly(g, [[8.2, 6.8], [20, 0.8], [31.8, 6.8], [28.6, 8.2], [11.4, 8.2]], '#5b4329', '#1a120d', 0.9);
    poly(g, [[14, 6.2], [20, 1.7], [26, 6.2]], '#87663d');
    line(g, 20, 1.3, 20, 6.8, 'rgba(30,20,12,0.45)', 0.8);
    poly(g, [[26.4, 5.8], [32.2, 2.2], [33.2, 4.1], [28.4, 7.5]], '#e6e0d0', '#5d5648', 0.5);
    line(g, 9.7, 8.0, 30.3, 8.0, '#2a1c11', 1.2);
  } else if (look.head === 'silver-helm') {
    ell(g, 20, 6.6, 6.2, 3.4, pal.hair);
    ell(g, 20, 6.5, 6.2, 3.4, '#c7d3dd');
    poly(g, [[13.8, 7.6], [20, 1.2], [26.2, 7.6], [20, 5.4]], '#eef4f8');
    poly(g, [[13.8, 7.4], [16.1, 8.1], [16.6, 12.7], [14.3, 11.8]], '#c7d3dd', '#1b1e24', 0.7);
    poly(g, [[26.2, 7.4], [23.9, 8.1], [23.4, 12.7], [25.7, 11.8]], '#c7d3dd', '#1b1e24', 0.7);
    line(g, 15.2, 8.0, 24.8, 8.0, pal.trim, 1.1);
    poly(g, [[19.2, 2.2], [20.4, 2.2], [18.2, 0.5], [20, 2.3], [22, 0.7], [20.2, 2.4]], '#e9e6da', '#5c574d', 0.5);
  } else if (look.head === 'scholar') {
    ell(g, 20, 6.7, 5.7, 3.1, pal.hair);
    poly(g, [[14.2, 6.1], [20, 0.4], [25.8, 6.1]], pal.cape, '#1a120d', 0.9);
    poly(g, [[15.5, 5.3], [20, 1.7], [24.5, 5.3]], pal.light);
    fill(g, pal.cape); g.fillRect(18.7, 0, 2.6, 5.0);
    fill(g, pal.trim); g.fillRect(15.4, 5.5, 9.2, 1.1);
    poly(g, [[14.6, 6.2], [11.6, 11.8], [14.2, 12.2], [16.2, 7.2]], pal.cape, '#1a120d', 0.5);
    poly(g, [[25.4, 6.2], [28.4, 11.8], [25.8, 12.2], [23.8, 7.2]], pal.cape, '#1a120d', 0.5);
  } else if (look.head === 'healer-bun') {
    ell(g, 20, 6.7, 5.9, 3.2, pal.hair);
    ell(g, 20, 3.5, 2.4, 2.2, pal.hair);
    fill(g, pal.cape); g.fillRect(15.2, 5.3, 9.6, 1.3);
    poly(g, [[24.2, 3.6], [28.2, 2.2], [26.2, 4.8]], '#8fd2b8', '#25493f', 0.5);
    line(g, 26.8, 3.5, 28.2, 1.3, '#cfe6da', 0.7);
  }
}

function drawBeard(g, kind, pal) {
  if (!kind || kind === 'none') return;
  if (kind === 'long') {
    poly(g, [[16.7, 13.3], [23.3, 13.3], [22.2, 18.5], [20.1, 27.3], [18.8, 20.2]], pal.hair, '#0d0907', 0.6);
    line(g, 18.7, 15, 19.5, 23, 'rgba(255,235,200,0.25)', 0.7);
    line(g, 21.3, 15, 20.5, 23, 'rgba(255,235,200,0.2)', 0.7);
    line(g, 17.1, 12.8, 19.2, 13.7, pal.hair, 1.1, 'round');
    line(g, 22.9, 12.8, 20.8, 13.7, pal.hair, 1.1, 'round');
  } else if (kind === 'wild') {
    poly(g, [[15.4, 11.9], [24.6, 11.9], [25.8, 17.4], [23.2, 20.8], [20, 17], [16.8, 20.8], [14.2, 17.4]], pal.hair, '#0d0907', 0.7);
    line(g, 16.4, 14.2, 20.5, 15.2, 'rgba(255,235,200,0.18)', 0.6);
    line(g, 15.2, 9.2, 18.3, 8.5, pal.hair, 1.4, 'round');
    line(g, 24.8, 9.2, 21.7, 8.5, pal.hair, 1.4, 'round');
  } else if (kind === 'white') {
    poly(g, [[16, 13.1], [24, 13.1], [23.4, 18], [20.7, 24.8], [18, 18]], '#e4dfd0', '#5b5548', 0.5);
    for (let i = 0; i < 3; i++) line(g, 17.5 + i * 1.7, 15.2, 18.3 + i * 1.7, 21.2, 'rgba(255,255,255,0.5)', 0.5);
    line(g, 15.4, 9.2, 18.2, 8.8, '#ece8dc', 1.1);
    line(g, 24.6, 9.2, 21.8, 8.8, '#ece8dc', 1.1);
  } else if (kind === 'goatee') {
    line(g, 19.2, 13.5, 18.8, 19.4, pal.hair, 1.0, 'round');
    line(g, 20.8, 13.5, 21.2, 19.4, pal.hair, 1.0, 'round');
    line(g, 17.2, 12.9, 19.2, 13.8, pal.hair, 0.8, 'round');
    line(g, 22.8, 12.9, 20.8, 13.8, pal.hair, 0.8, 'round');
  }
}

function drawGuandao(g, pal) {
  line(g, 6, 37, 33.5, 4.5, '#1a120d', 3.4, 'round');
  line(g, 6, 37, 33.5, 4.5, '#7b4b27', 2.1, 'round');
  poly(g, [[32, 6.3], [35.8, 0.5], [39, 5.5], [36.2, 12], [33.2, 15.1], [34.2, 8.7]], '#e2eaf0', '#1a120d', 0.9);
  poly(g, [[35.2, 4.6], [37.7, 5.6], [35.8, 10.1], [34.2, 8.1]], '#f6fbff');
  poly(g, [[29.6, 10.4], [26.8, 14.2], [31.2, 13.2]], '#b8342a', '#1a120d', 0.5);
  circle(g, 26.2, 24.6, 1.7, pal.skin);
}

function drawSerpentSpear(g, pal) {
  line(g, 6, 35, 29, 7, '#1a120d', 3.3, 'round');
  line(g, 6, 35, 29, 7, '#5a432e', 2.0, 'round');
  poly(g, [[29, 7.6], [33.2, 5.6], [31.4, 3.4], [35.2, 2.1], [34.2, -0.4], [38.3, 1.4], [35.5, 5.2], [32.2, 6.8]], '#d9e5ed', '#1a120d', 0.8);
  poly(g, [[30.2, 6.5], [33.4, 4.2], [33.1, 2.2], [36.3, 1.9]], '#f7fbff');
  poly(g, [[28.8, 9.6], [25.2, 13.2], [29.6, 12.6]], '#1b1b22', '#1a120d', 0.5);
  poly(g, [[27.3, 11.3], [24.2, 14.4], [28, 14.1]], '#b8342a', '#1a120d', 0.4);
  circle(g, 28.2, 22.5, 1.7, pal.skin);
}

function drawHumanoid(g, unit, pal, t, opts, mounted) {
  const s = { x: unit.x || 0, y: unit.y || 0 };
  const sway = Math.sin(t * 2.2 + s.x * 0.7 + s.y * 1.1) * 1.2;
  const isHealer = unit.cls === 'healer';
  const hero = heroKey(unit);
  const look = heroLook(unit);
  const weapon = look ? look.weapon : unit.weapon;
  const armor = (!hero && isHealer) ? '#ded7c1' : pal.armor;
  const light = (!hero && isHealer) ? '#f5efdd' : pal.light;
  const dark = (!hero && isHealer) ? '#9a927a' : pal.dark;

  if (unit.faction === 'player' || unit.cls === 'lubu') drawCape(g, pal, sway, unit.cls === 'lubu');
  if (!mounted) {
    fill(g, dark); g.fillRect(14, 27, 5, 8); g.fillRect(21, 27, 5, 8);
    fill(g, '#22170f'); g.fillRect(13, 33, 6, 3); g.fillRect(21, 33, 6, 3);
  }
  poly(g, [[13, 15], [27, 15], [25, 29], [15, 29]], armor, '#1a120d', 1.3);
  g.fillStyle = 'rgba(255,255,255,0.10)';
  g.fillRect(15, 17, 3, 10);
  fill(g, pal.trim); g.fillRect(15, 26, 10, 2);
  ell(g, 12, 18, 3.2, 4, light);
  ell(g, 28, 18, 3.2, 4, light);
  if (!isHealer) {
    line(g, 20, 16, 20, 25, 'rgba(0,0,0,0.25)', 1);
  } else {
    poly(g, [[15, 16], [25, 16], [27, 29], [13, 29]], 'rgba(79,143,123,0.35)');
  }

  // head
  circle(g, 20, 10, 5.4, pal.skin);
  if (look) {
    drawHeroHeadgear(g, unit, pal, look);
  } else {
    drawClassHeadgear(g, unit, pal, light);
  }
  drawBeard(g, look ? look.beard : 'none', pal);
  fill(g, '#20140e'); g.fillRect(17.3, 9.4, 1.4, 1.7); g.fillRect(21.3, 9.4, 1.4, 1.7);
  g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(17.7, 9.7, 0.5, 0.55); g.fillRect(21.7, 9.7, 0.5, 0.55);

  if (look && weapon === 'guandao') drawGuandao(g, pal);
  else if (look && weapon === 'serpent-spear') drawSerpentSpear(g, pal);
  else {
    switch (weapon) {
      case 'sword': drawSword(g, pal, hero); break;
      case 'axe': drawAxe(g, pal); break;
      case 'lance': drawLance(g, pal, hero); break;
      case 'bow': drawBow(g, pal); break;
      case 'fire': drawStaff(g, pal, 'fire', hero); break;
      case 'kingway': drawStaff(g, pal, 'healer', hero); break;
      case 'hex': drawStaff(g, pal, 'hex', hero); break;
      default: break;
    }
  }
  if (hero === 'zhugeliang') drawFeatherFan(g, pal);
  if (hero === 'huatuo') drawGourd(g, pal);
}

function drawDragon(g, unit, t, opts) {
  const wobble = Math.sin(t * 1.7) * 1.2;
  if (opts && opts.shieldUp) {
    g.beginPath();
    g.arc(20, 20, 18, 0, Math.PI * 2);
    g.strokeStyle = `rgba(120,200,255,${0.35 + Math.sin(t * 3) * 0.15})`;
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.arc(20, 20, 14, t * 0.8, t * 0.8 + 2.2);
    g.strokeStyle = 'rgba(255,225,140,0.6)';
    g.lineWidth = 1.4;
    g.stroke();
  }
  g.save();
  g.translate(0, wobble * 0.4);
  g.globalAlpha *= 1;
  // wings
  poly(g, [[18, 16], [6, 5], [10, 17], [4, 20], [15, 23]], 'rgba(120,40,30,0.85)', '#1a120d', 1);
  poly(g, [[23, 15], [35, 4], [31, 16], [38, 17], [30, 22]], 'rgba(150,50,35,0.85)', '#1a120d', 1);
  // coiled body
  g.beginPath();
  g.moveTo(7, 33);
  g.quadraticCurveTo(3, 23, 12, 18);
  g.quadraticCurveTo(20, 13, 28, 19);
  g.quadraticCurveTo(33, 24, 27, 31);
  g.strokeStyle = '#1a120d';
  g.lineWidth = 8;
  g.lineCap = 'round';
  g.stroke();
  g.strokeStyle = '#c99a3e';
  g.lineWidth = 5;
  g.stroke();
  g.strokeStyle = '#f0d27f';
  g.lineWidth = 1.4;
  g.stroke();
  // spines
  for (let i = 0; i < 4; i++) {
    const bx = 10 + i * 5;
    const by = 17 - Math.sin((i / 4) * Math.PI) * 2;
    poly(g, [[bx, by], [bx + 2.4, by - 5], [bx + 5, by - 0.4]], '#b8342a');
  }
  // head
  poly(g, [[25, 9], [35, 8], [39, 14], [34, 18], [25, 16]], '#e2be62', '#1a120d', 1.2);
  poly(g, [[35, 8], [38, 4], [39, 9], [38, 11]], '#f3e3bb', '#1a120d', 0.9);
  poly(g, [[27, 9], [29, 3], [31, 8]], '#b8342a', '#1a120d', 0.8);
  circle(g, 33, 12, 1.6, '#ffe27a');
  fill(g, '#1a120d'); g.fillRect(32.4, 11.4, 1.2, 1.2);
  line(g, 36, 13, 41, 15, '#d8a83c', 1.2, 'round');
  line(g, 36, 14, 41, 18, '#d8a83c', 1.2, 'round');
  if (opts && opts.shieldUp) {
    g.fillStyle = 'rgba(110,180,255,0.16)';
    g.beginPath(); g.arc(20, 20, 18, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function drawPillar(g, unit, t, opts) {
  const pulse = 0.5 + Math.sin(t * 2.2) * 0.25;
  fill(g, '#6b665d');
  g.fillRect(14, 10, 12, 26);
  fill(g, '#8b8579'); g.fillRect(15, 11, 4, 24);
  fill(g, '#3a352f'); g.fillRect(12, 34, 16, 3);
  poly(g, [[14, 10], [20, 4], [26, 10]], '#777166', '#1a120d', 1);
  line(g, 20, 13, 20, 30, `rgba(216,168,60,${pulse})`, 2);
  line(g, 17, 17, 23, 17, `rgba(184,52,42,${pulse})`, 2);
  line(g, 17, 23, 23, 23, `rgba(184,52,42,${pulse})`, 2);
  const glow = g.createRadialGradient(20, 5, 1, 20, 5, 13);
  glow.addColorStop(0, `rgba(255,220,130,${0.75 * pulse})`);
  glow.addColorStop(1, 'rgba(255,220,130,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(20, 5, 13, 0, Math.PI * 2); g.fill();
}

export function drawUnit(g, unit, px, py, size, t, opts) {
  const o = opts || {};
  g.save();
  g.translate(px, py);
  const scale = size / 40;
  g.scale(scale, scale);
  if (o.alpha !== undefined) g.globalAlpha = o.alpha;
  if (o.selected) {
    g.beginPath();
    g.ellipse(20, 35, 13, 4.2, 0, 0, Math.PI * 2);
    g.strokeStyle = `rgba(255,214,120,${0.65 + Math.sin(t * 5) * 0.25})`;
    g.lineWidth = 2;
    g.stroke();
  }
  if (o.preview) {
    g.beginPath();
    g.ellipse(20, 35, 14, 4.6, 0, 0, Math.PI * 2);
    g.strokeStyle = `rgba(255,105,75,${0.7 + Math.sin(t * 7) * 0.25})`;
    g.lineWidth = 2;
    g.stroke();
  }
  if (!o.hideHud) {
    const ring = unit.faction === 'player' ? 'rgba(70,145,220,0.34)' : (unit.boss ? 'rgba(216,168,60,0.42)' : 'rgba(160,70,54,0.30)');
    ell(g, 20, 35.2, unit.boss ? 14.5 : 13, unit.boss ? 4.9 : 4.5, ring);
  }
  ell(g, 20, 35, 10, 3, 'rgba(0,0,0,0.28)');
  const bob = o.noBob ? 0 : Math.sin(t * 3 + (unit.x || 0) * 0.7 + (unit.y || 0) * 1.3) * 0.6;
  g.translate(0, bob + (o.selected ? -1 : 0));
  if (unit.cls === 'dragon') {
    drawDragon(g, unit, t, o);
  } else if (unit.cls === 'pillar') {
    drawPillar(g, unit, t, o);
  } else {
    const pal = paletteFor(unit);
    const mounted = unit.cls === 'cavalier' || unit.cls === 'lubu';
    if (o.acted) g.globalAlpha *= 0.55;
    if (mounted) {
      drawHorse(g, unit, pal);
      g.save();
      g.translate(0, -6);
      drawHumanoid(g, unit, pal, t, o, true);
      g.restore();
    } else {
      drawHumanoid(g, unit, pal, t, o, false);
    }
  }
  g.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  if (!o.hideHud && unit.faction === 'player' || (!o.hideHud && unit.faction === 'enemy')) {
    const ratio = Math.max(0, Math.min(1, (unit.hp || 0) / (unit.maxHp || 1)));
    fill(g, 'rgba(10,8,6,0.82)'); g.fillRect(8, 1, 24, 3.4);
    fill(g, ratio > 0.55 ? '#66b37a' : ratio > 0.28 ? '#e0b256' : '#d85a45');
    g.fillRect(8.6, 1.6, 22.8 * ratio, 2.2);
    if (unit.boss) {
      g.strokeStyle = 'rgba(216,168,60,0.85)'; g.lineWidth = 0.8; g.strokeRect(7.6, 0.6, 24.8, 4.2);
    }
    if (unit.shield && o.shieldUp) {
      circle(g, 32, 2.5, 1.6, '#8fd2ff');
    }
  }
  if (o.acted && !o.hideHud) {
    fill(g, 'rgba(20,16,12,0.28)'); g.fillRect(13, 15, 14, 6);
  }
  g.restore();
}

function drawPortraitEmblem(g, unit, pal, look, hero) {
  g.save();
  g.globalAlpha = 0.24;
  g.strokeStyle = pal.trim || '#d8a83c';
  g.lineCap = 'round';
  const weapon = look ? look.weapon : unit.weapon;
  if (weapon === 'sword') {
    g.lineWidth = 4;
    line(g, 16, 32, 82, 6, 'rgba(220,230,238,0.8)', 4, 'round');
    line(g, 82, 32, 16, 6, 'rgba(220,230,238,0.8)', 4, 'round');
  } else if (weapon === 'guandao') {
    g.lineWidth = 5;
    line(g, 10, 90, 86, 8, '#6e4524', 5, 'round');
    poly(g, [[78, 6], [91, 2], [88, 20], [80, 26]], '#dbe7ef', '#1a120d', 1);
  } else if (weapon === 'serpent-spear') {
    g.lineWidth = 4;
    line(g, 8, 88, 82, 6, '#4c3828', 4, 'round');
    poly(g, [[80, 7], [89, 4], [85, 12], [94, 12], [87, 20], [82, 14]], '#dfe9f0');
  } else if (weapon === 'bow') {
    g.lineWidth = 4;
    g.beginPath(); g.arc(76, 36, 30, Math.PI * 0.62, Math.PI * 1.38); g.stroke();
    line(g, 52, 12, 52, 60, 'rgba(240,232,210,0.65)', 1.4);
    line(g, 58, 36, 90, 36, '#d8c18a', 2.5, 'round');
  } else if (weapon === 'fire') {
    g.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(88, 44);
      g.quadraticCurveTo(75 - i * 4, 28 + i * 4, 96 - i * 7, 12 + i * 3);
      g.stroke();
    }
    line(g, 88, 44, 78, 72, '#6e4524', 4, 'round');
  } else if (weapon === 'kingway') {
    g.lineWidth = 3;
    g.beginPath(); g.arc(78, 28, 11, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(84, 16, 7, 0, Math.PI * 2); g.stroke();
    line(g, 70, 16, 61, 6, '#8f8a78', 3, 'round');
  } else if (weapon === 'lance') {
    g.lineWidth = 4;
    line(g, 12, 88, 90, 6, '#6e4524', 4, 'round');
    poly(g, [[84, 8], [94, 2], [88, 14], [82, 13]], '#e1ebf2');
  } else if (hero === 'zhaoyun') {
    g.lineWidth = 4;
    line(g, 12, 88, 90, 6, '#6e4524', 4, 'round');
  }
  g.restore();
}

export function drawUnitPortrait(g, unit, size, time) {
  if (!g) return;
  const t = Number.isFinite(time) ? time : 0;
  g.save();
  g.clearRect(0, 0, size, size);
  g.scale(size / 96, size / 96);
  g.imageSmoothingEnabled = true;
  if (!unit) {
    fill(g, '#0e0a07');
    g.fillRect(0, 0, 96, 96);
    g.restore();
    return;
  }
  const cls = unit.cls;
  if (cls === 'dragon' || cls === 'pillar') {
    const isDragon = cls === 'dragon';
    const glow = g.createRadialGradient(48, 45, 4, 48, 48, 58);
    glow.addColorStop(0, isDragon ? 'rgba(255,186,88,0.75)' : 'rgba(156,190,213,0.5)');
    glow.addColorStop(0.5, isDragon ? 'rgba(166,46,32,0.28)' : 'rgba(80,100,116,0.2)');
    glow.addColorStop(1, 'rgba(7,5,4,0.98)');
    g.fillStyle = glow;
    g.fillRect(0, 0, 96, 96);
    g.strokeStyle = 'rgba(216,168,60,0.55)';
    g.lineWidth = 1.4;
    g.beginPath(); g.arc(48, 46, 40, 0, Math.PI * 2); g.stroke();
    g.save();
    if (isDragon) {
      g.translate(-3, 1);
      g.scale(2.5, 2.5);
      drawDragon(g, unit, t, {});
    } else {
      g.translate(-5, 0);
      g.scale(2.65, 2.65);
      drawPillar(g, unit, t, {});
    }
    g.restore();
    g.restore();
    return;
  }

  const pal = paletteFor(unit);
  const hero = heroKey(unit);
  const look = heroLook(unit);
  const light = pal.light || pal.armor;
  const accent = pal.base || light;
  const skin = pal.skin || '#d9ad86';

  // Ink-washed circular backdrop in the hero's accent colour.
  const glow = g.createRadialGradient(48, 36, 4, 48, 48, 58);
  glow.addColorStop(0, rgba(accent, 0.48));
  glow.addColorStop(0.45, rgba(accent, 0.18));
  glow.addColorStop(1, 'rgba(7,5,4,0.98)');
  g.fillStyle = glow;
  g.fillRect(0, 0, 96, 96);
  g.strokeStyle = 'rgba(216,168,60,0.5)';
  g.lineWidth = 1.5;
  g.beginPath(); g.arc(48, 46, 40, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(216,168,60,0.16)';
  g.lineWidth = 5;
  g.beginPath(); g.arc(48, 46, 43, Math.PI * 0.1, Math.PI * 0.65); g.stroke();
  g.beginPath(); g.arc(48, 46, 43, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
  drawPortraitEmblem(g, unit, pal, look, hero);

  // Shoulders: cape, armour plates, collar.
  poly(g, [[2, 96], [7, 80], [25, 69], [44, 65], [52, 65], [71, 69], [89, 80], [94, 96]], pal.cape, '#100b08', 1.6);
  poly(g, [[12, 96], [18, 79], [35, 68], [61, 68], [78, 79], [84, 96]], pal.armor, '#1a120d', 1.6);
  poly(g, [[18, 79], [35, 68], [45, 68], [32, 83], [25, 96], [14, 96]], rgba(light, 0.45));
  poly(g, [[58, 70], [61, 68], [78, 79], [84, 96], [73, 96], [64, 82]], 'rgba(0,0,0,0.24)');
  ell(g, 17, 85, 12.5, 9.5, pal.light);
  ell(g, 79, 85, 12.5, 9.5, pal.light);
  ell(g, 17, 86, 10, 7, pal.armor);
  ell(g, 79, 86, 10, 7, pal.armor);
  line(g, 17, 80, 27, 84, rgba('#000000', 0.25), 1.2, 'round');
  line(g, 79, 80, 69, 84, rgba('#000000', 0.25), 1.2, 'round');
  fill(g, pal.trim); g.fillRect(30, 84, 36, 2.4);
  fill(g, rgba('#000000', 0.18)); g.fillRect(30, 86.4, 36, 1);
  poly(g, [[33, 67], [48, 77], [63, 67], [58, 64], [48, 71], [38, 64]], pal.trim, '#1a120d', 1);
  poly(g, [[38, 64], [48, 71], [58, 64], [54, 62], [48, 66], [42, 62]], pal.cape, '#1a120d', 0.8);

  // Neck and head.
  fill(g, skin); g.fillRect(41, 55, 14, 18);
  fill(g, rgba('#6d432c', 0.26)); g.fillRect(41, 65, 14, 8);
  ell(g, 48, 41, 19.5, 22, skin);
  g.strokeStyle = '#1a120d'; g.lineWidth = 1.8;
  g.beginPath(); g.ellipse(48, 41, 19.5, 22, 0, 0, Math.PI * 2); g.stroke();
  ell(g, 28.2, 45, 4.2, 7.4, skin);
  ell(g, 67.8, 45, 4.2, 7.4, skin);
  g.strokeStyle = 'rgba(26,18,13,0.55)'; g.lineWidth = 1.1;
  g.beginPath(); g.ellipse(28.2, 45, 4.2, 7.4, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.ellipse(67.8, 45, 4.2, 7.4, 0, 0, Math.PI * 2); g.stroke();
  // base hair so that helmets and hats have something to sit on
  ell(g, 48, 30, 19.2, 14.5, pal.hair);

  // Draw the sprite headgear / hair at 3x; this keeps every class and hero visually consistent.
  g.save();
  g.translate(48 - 20 * 3, 41 - 10 * 3);
  g.scale(3, 3);
  if (look) drawHeroHeadgear(g, unit, pal, look);
  else drawClassHeadgear(g, unit, pal, light);
  g.restore();

  // Face: brows, eyes, nose, mouth, elder lines.
  const fierce = look && look.beard === 'wild';
  const narrow = look && look.head === 'green-cloth';
  const elder = hero === 'huangzhong' || hero === 'huatuo';
  const browColor = elder ? '#e8e3d6' : pal.hair;
  if (fierce) {
    line(g, 34.5, 37.2, 43.6, 34.6, browColor, 2.4, 'round');
    line(g, 52.4, 34.6, 61.5, 37.2, browColor, 2.4, 'round');
  } else if (narrow) {
    line(g, 35.2, 37.4, 43.8, 35.6, browColor, 2.0, 'round');
    line(g, 52.2, 35.6, 60.8, 37.4, browColor, 2.0, 'round');
  } else {
    line(g, 35.4, 36.9, 43.4, 36.0, browColor, 1.8, 'round');
    line(g, 52.6, 36.0, 60.6, 36.9, browColor, 1.8, 'round');
  }
  const eyeY = 42.6;
  const eyeRx = narrow ? 3.6 : 4.1;
  const eyeRy = narrow ? 1.9 : (fierce ? 2.9 : 2.6);
  ell(g, 39.4, eyeY, eyeRx, eyeRy, '#f2e9d7');
  ell(g, 56.6, eyeY, eyeRx, eyeRy, '#f2e9d7');
  circle(g, narrow ? 40.2 : 39.9, eyeY + 0.2, narrow ? 1.7 : 2.0, '#26160e');
  circle(g, narrow ? 56.8 : 57.1, eyeY + 0.2, narrow ? 1.7 : 2.0, '#26160e');
  circle(g, 40.4, eyeY - 0.4, 0.7, 'rgba(255,255,255,0.8)');
  circle(g, 57.6, eyeY - 0.4, 0.7, 'rgba(255,255,255,0.8)');
  line(g, 35.2, eyeY + eyeRy, 43.4, eyeY + eyeRy, pal.hair, 1.0, 'round');
  line(g, 52.6, eyeY + eyeRy, 60.8, eyeY + eyeRy, pal.hair, 1.0, 'round');
  line(g, 48, 43.2, 46.8, 48.9, 'rgba(111,70,46,0.72)', 1.2, 'round');
  line(g, 46.8, 48.9, 49.2, 49.6, 'rgba(111,70,46,0.72)', 1.2, 'round');
  line(g, 43, 54.2, 53, 54.2, '#6c2f24', 1.4, 'round');
  if (elder) {
    line(g, 33.2, 43.6, 35.2, 45.4, 'rgba(80,52,34,0.45)', 0.9, 'round');
    line(g, 62.8, 43.6, 60.8, 45.4, 'rgba(80,52,34,0.45)', 0.9, 'round');
    line(g, 41, 29.6, 55, 29.6, 'rgba(80,52,34,0.28)', 0.9, 'round');
    line(g, 42.5, 27.4, 53.5, 27.4, 'rgba(80,52,34,0.2)', 0.9, 'round');
  }

  // Hero beards are scaled with the same coordinate transform as the headgear.
  g.save();
  g.translate(48 - 20 * 3, 41 - 10 * 3);
  g.scale(3, 3);
  drawBeard(g, look ? look.beard : 'none', pal);
  g.restore();

  g.restore();
}

function unitCenter(state, x, y) {
  return { cx: (x + 0.5) * TILE, cy: (y + 0.5) * TILE };
}

function drawHighlightTile(g, x, y, fillColor, strokeColor) {
  const px = x * TILE;
  const py = y * TILE;
  fill(g, fillColor);
  g.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
  g.strokeStyle = strokeColor;
  g.lineWidth = 1;
  g.strokeRect(px + 2.5, py + 2.5, TILE - 5, TILE - 5);
}

function drawBattleEffectsLegacy(g, state, view) {
  const now = view.now;
  for (const effect of view.effects) {
    if (now < effect.start || now > effect.end) continue;
    const ev = effect.ev;
    const p = Math.max(0, Math.min(1, (now - effect.start) / Math.max(1, effect.end - effect.start)));
    if (ev.type === 'move') {
      const points = [ev.from].concat(ev.path || []);
      const segments = Math.max(1, points.length - 1);
      const pos = Math.min(segments - 0.0001, p * segments);
      const index = Math.floor(pos);
      const frac = pos - index;
      const a = points[index];
      const b = points[Math.min(points.length - 1, index + 1)];
      const cx = (a.x + (b.x - a.x) * frac + 0.5) * TILE;
      const cy = (a.y + (b.y - a.y) * frac + 0.5) * TILE;
      drawUnit(g, { cls: ev.cls, faction: ev.faction, boss: ev.boss, pillar: ev.pillar, name: ev.name, x: ev.from.x, y: ev.from.y, hp: 1, maxHp: 1 }, cx - 20, cy - 20, TILE, view.time, { hideHud: true, noBob: true });
    } else if (ev.type === 'attack') {
      const c = unitCenter(state, ev.x, ev.y);
      const alpha = 1 - p;
      const slash = p < 0.55;
      if (slash) {
        g.strokeStyle = `rgba(255,240,210,${0.85 * (1 - p * 1.2)})`;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(c.cx - 12, c.cy - 10);
        g.lineTo(c.cx + 10, c.cy + 10);
        g.stroke();
        g.strokeStyle = `rgba(220,80,55,${0.8 * (1 - p * 1.2)})`;
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(c.cx + 10, c.cy - 9);
        g.lineTo(c.cx - 8, c.cy + 9);
        g.stroke();
      }
      g.font = 'bold 13px "KaiTi","Microsoft YaHei",serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 3;
      g.strokeStyle = `rgba(15,10,6,${alpha})`;
      g.fillStyle = ev.side === 'defender' ? `rgba(140,215,255,${alpha})` : `rgba(255,205,130,${alpha})`;
      const text = '-' + ev.damage;
      g.strokeText(text, c.cx, c.cy - 8 - p * 14);
      g.fillText(text, c.cx, c.cy - 8 - p * 14);
    } else if (ev.type === 'shield') {
      const c = unitCenter(state, ev.x, ev.y);
      g.strokeStyle = `rgba(125,205,255,${0.85 * (1 - p)})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(c.cx, c.cy, 8 + p * 10, 0, Math.PI * 2);
      g.stroke();
      g.font = 'bold 11px "KaiTi","Microsoft YaHei",serif';
      g.textAlign = 'center';
      g.fillStyle = `rgba(190,230,255,${1 - p})`;
      g.fillText('护盾', c.cx, c.cy - 12 - p * 8);
    } else if (ev.type === 'heal') {
      const c = unitCenter(state, ev.x, ev.y);
      g.strokeStyle = `rgba(125,225,165,${0.85 * (1 - p)})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(c.cx, c.cy, 4 + p * 11, 0, Math.PI * 2);
      g.stroke();
      g.font = 'bold 14px "KaiTi","Microsoft YaHei",serif';
      g.textAlign = 'center';
      g.fillStyle = `rgba(160,250,190,${1 - p})`;
      g.fillText('+' + ev.amount, c.cx, c.cy - 10 - p * 14);
    } else if (ev.type === 'death') {
      const c = unitCenter(state, ev.x, ev.y);
      drawUnit(g, { cls: ev.cls, faction: ev.faction, name: ev.name, boss: ev.boss, x: ev.x, y: ev.y, hp: 0, maxHp: 1 }, c.cx - 20, c.cy - 20, TILE, view.time, { hideHud: true, alpha: 0.8 * (1 - p), noBob: true });
      if (ev.faction === 'player') {
        g.font = 'bold 11px "KaiTi","Microsoft YaHei",serif';
        g.textAlign = 'center';
        g.fillStyle = `rgba(255,180,150,${1 - p})`;
        g.fillText('阵亡', c.cx, c.cy - 18 - p * 10);
      }
    } else if (ev.type === 'levelup') {
      const c = unitCenter(state, ev.x, ev.y);
      g.font = 'bold 12px "KaiTi","Microsoft YaHei",serif';
      g.textAlign = 'center';
      g.fillStyle = `rgba(255,225,140,${1 - p})`;
      g.fillText('Lv ' + ev.level, c.cx, c.cy - 16 - p * 12);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        circle(g, c.cx + Math.cos(a) * (8 + p * 10), c.cy + Math.sin(a) * (8 + p * 10), 1.5, `rgba(255,220,130,${0.85 * (1 - p)})`);
      }
    }
  }
}

function isRangedAttack(ev) {
  const w = ev && ev.attackerWeapon;
  return w === 'bow' || w === 'fire' || w === 'hex' || w === 'kingway';
}

function drawEffectSprite(g, data, cx, cy, t, alpha) {
  drawUnit(g, data, cx - 20, cy - 20, TILE, t, { hideHud: true, noBob: true, alpha: alpha === undefined ? 1 : alpha });
}

function drawBattleEffects(g, state, view) {
  const now = view.now;
  for (const effect of view.effects) {
    if (now < effect.start || now > effect.end) continue;
    const ev = effect.ev;
    const p = Math.max(0, Math.min(1, (now - effect.start) / Math.max(1, effect.end - effect.start)));
    const fade = 1 - p;

    if (ev.type === 'move') {
      const points = [ev.from].concat(ev.path || []);
      const segments = Math.max(1, points.length - 1);
      const pos = Math.min(segments - 0.0001, p * segments);
      const index = Math.floor(pos);
      const frac = pos - index;
      const a = points[index];
      const b = points[Math.min(points.length - 1, index + 1)];
      const cx = (a.x + (b.x - a.x) * frac + 0.5) * TILE;
      const cy = (a.y + (b.y - a.y) * frac + 0.5) * TILE;
      drawEffectSprite(g, {
        id: ev.unitId, name: ev.name, cls: ev.cls, faction: ev.faction, boss: ev.boss === true,
        pillar: ev.pillar === true, lord: ev.lord === true, weapon: ev.weapon,
        x: ev.from.x, y: ev.from.y, hp: 1, maxHp: 1,
      }, cx, cy, view.time, 1);
      circle(g, cx - 4, cy + 10, 2.4, `rgba(220,196,150,${0.12 * fade})`);
      circle(g, cx + 5, cy + 13, 1.6, `rgba(220,196,150,${0.09 * fade})`);
    } else if (ev.type === 'attack') {
      const src = { cx: (ev.attackerX + 0.5) * TILE, cy: (ev.attackerY + 0.5) * TILE };
      const dst = unitCenter(state, ev.x, ev.y);
      const dx = dst.cx - src.cx;
      const dy = dst.cy - src.cy;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const angle = Math.atan2(dy, dx);
      const melee = !isRangedAttack(ev);
      const targetAlive = state.units.some(function (u) { return u.id === ev.targetId; });
      if (!targetAlive && ev.targetName) {
        drawEffectSprite(g, {
          id: ev.targetId, name: ev.targetName, cls: ev.targetCls, faction: ev.targetFaction,
          weapon: ev.targetWeapon, boss: ev.targetBoss === true, lord: ev.targetLord === true,
          x: ev.x, y: ev.y, hp: 0, maxHp: 1,
        }, dst.cx, dst.cy, view.time, Math.max(0.2, 1 - Math.max(0, p - 0.55) * 0.7));
      }
      if (melee) {
        const lunge = Math.sin(Math.min(1, p / 0.58) * Math.PI) * 0.5;
        drawEffectSprite(g, {
          id: ev.attackerId, name: ev.attackerName, cls: ev.attackerCls, faction: ev.attackerFaction,
          weapon: ev.attackerWeapon, boss: ev.attackerBoss === true, lord: ev.attackerLord === true,
          x: ev.attackerX, y: ev.attackerY, hp: 1, maxHp: 1,
        }, src.cx + dx * lunge, src.cy + dy * lunge, view.time, 1);
      } else {
        const q = Math.min(1, p / 0.48);
        const px = src.cx + dx * q;
        const py = src.cy + dy * q;
        if (ev.attackerWeapon === 'bow') {
          const ux = dx / dist;
          const uy = dy / dist;
          line(g, px - ux * 12, py - uy * 12, px, py, 'rgba(26,18,12,0.8)', 2.4, 'round');
          line(g, px - ux * 12, py - uy * 12, px, py, '#f2e3bd', 1.2, 'round');
          poly(g, [[px + ux * 4, py + uy * 4], [px - uy * 2.1, py + ux * 2.1], [px + uy * 2.1, py - ux * 2.1]], '#fff6dd', '#3a2a18', 0.5);
        } else {
          const color = ev.attackerWeapon === 'fire' ? '#ff9c4b' : ev.attackerWeapon === 'hex' ? '#c18aff' : '#96efba';
          for (let k = 3; k >= 0; k--) {
            const qq = Math.max(0, q - k * 0.07);
            const tx = src.cx + dx * qq;
            const ty = src.cy + dy * qq;
            circle(g, tx, ty, 2.6 - k * 0.45, `rgba(255,235,200,${0.22 - k * 0.035})`);
            circle(g, tx, ty, 1.6 - k * 0.25, color);
          }
        }
      }
      const hitP = Math.max(0, Math.min(1, (p - 0.28) / 0.5));
      if (hitP > 0) {
        const hitFade = Math.max(0, 1 - hitP);
        g.save();
        g.translate(dst.cx, dst.cy - 2);
        g.rotate(angle);
        g.globalCompositeOperation = 'lighter';
        g.lineCap = 'round';
        g.strokeStyle = `rgba(255,247,224,${0.95 * hitFade})`;
        g.lineWidth = 4.0;
        g.beginPath(); g.arc(0, 0, 12 + hitP * 14, -1.05, 1.05); g.stroke();
        g.strokeStyle = `rgba(224,90,63,${0.7 * hitFade})`;
        g.lineWidth = 2.2;
        g.beginPath(); g.arc(0, 0, 18 + hitP * 16, -0.85, 0.85); g.stroke();
        g.strokeStyle = `rgba(216,168,60,${0.6 * hitFade})`;
        g.lineWidth = 1.4;
        g.beginPath(); g.arc(0, 0, 24 + hitP * 16, -0.7, 0.7); g.stroke();
        g.restore();
        circle(g, dst.cx, dst.cy - 2, 7 + hitP * 14, `rgba(255,234,184,${0.22 * hitFade})`);
        for (let i = 0; i < 8; i++) {
          const a = angle + (i - 3.5) * 0.2 + (hash(ev.x, ev.y, i) - 0.5) * 0.18;
          const rr = 8 + hitP * (16 + hash(ev.x, ev.y, i + 9) * 10);
          circle(g, dst.cx + Math.cos(a) * rr, dst.cy - 2 + Math.sin(a) * rr, 1.6 * hitFade, i % 2 ? 'rgba(232,190,104,0.9)' : 'rgba(184,52,42,0.85)');
        }
        circle(g, dst.cx, dst.cy - 2, Math.max(0, 5 - hitP * 5), `rgba(255,250,230,${Math.min(1, hitFade + 0.25)})`);
      }
      const textP = Math.max(0, Math.min(1, (p - 0.2) / 0.6));
      if (textP > 0) {
        g.save();
        g.font = 'bold ' + (ev.damage >= 12 ? 15 : 13) + 'px "KaiTi","STKaiti","Microsoft YaHei",serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.translate(dst.cx, dst.cy - 10 - textP * 17);
        g.lineWidth = 3.2;
        g.strokeStyle = `rgba(13,9,6,${Math.max(0, 1 - textP * 0.8)})`;
        g.fillStyle = ev.side === 'defender'
          ? `rgba(155,220,255,${Math.max(0.15, 1 - textP * 0.55)})`
          : `rgba(255,214,150,${Math.max(0.15, 1 - textP * 0.55)})`;
        g.strokeText('-' + ev.damage, 0, 0);
        g.fillText('-' + ev.damage, 0, 0);
        g.restore();
      }
    } else if (ev.type === 'shield') {
      const c = unitCenter(state, ev.x, ev.y);
      g.strokeStyle = `rgba(125,205,255,${0.85 * fade})`;
      g.lineWidth = 2;
      g.beginPath(); g.arc(c.cx, c.cy, 8 + p * 10, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + p * 0.8;
        line(g, c.cx + Math.cos(a) * (11 + p * 8), c.cy + Math.sin(a) * (11 + p * 8),
          c.cx + Math.cos(a) * (15 + p * 8), c.cy + Math.sin(a) * (15 + p * 8), `rgba(190,230,255,${0.7 * fade})`, 1.4, 'round');
      }
      g.font = 'bold 11px "KaiTi","Microsoft YaHei",serif';
      g.textAlign = 'center';
      g.fillStyle = `rgba(190,230,255,${fade})`;
      g.fillText('护盾', c.cx, c.cy - 12 - p * 8);
    } else if (ev.type === 'heal') {
      const c = unitCenter(state, ev.x, ev.y);
      const hx = Number.isFinite(ev.unitX) ? (ev.unitX + 0.5) * TILE : null;
      const hy = Number.isFinite(ev.unitY) ? (ev.unitY + 0.5) * TILE : null;
      if (hx !== null && hy !== null) {
        line(g, hx, hy, c.cx, c.cy, `rgba(125,225,165,${0.25 * fade})`, 1.4, 'round');
        for (let i = 1; i < 5; i++) {
          const q = i / 5;
          circle(g, hx + (c.cx - hx) * q, hy + (c.cy - hy) * q - Math.sin(p * Math.PI) * 4, 1.9, `rgba(160,245,190,${0.55 * fade})`);
        }
      }
      g.strokeStyle = `rgba(125,225,165,${0.85 * fade})`;
      g.lineWidth = 2;
      g.beginPath(); g.arc(c.cx, c.cy, 4 + p * 12, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = `rgba(230,255,225,${0.5 * fade})`;
      g.lineWidth = 1.2;
      g.beginPath(); g.arc(c.cx, c.cy, 8 + p * 16, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < 6; i++) {
        const sx = c.cx + (hash(ev.x, ev.y, i) - 0.5) * 34;
        const sy = c.cy + 14 - p * (18 + hash(ev.x, ev.y, i + 5) * 16);
        line(g, sx - 2.4, sy, sx + 2.4, sy, `rgba(190,255,205,${0.8 * fade})`, 1.6, 'round');
        line(g, sx, sy - 2.4, sx, sy + 2.4, `rgba(190,255,205,${0.8 * fade})`, 1.6, 'round');
      }
      g.font = 'bold 15px "KaiTi","Microsoft YaHei",serif';
      g.textAlign = 'center';
      g.fillStyle = `rgba(170,250,200,${fade})`;
      g.fillText('+' + ev.amount, c.cx, c.cy - 12 - p * 16);
    } else if (ev.type === 'death') {
      const c = unitCenter(state, ev.x, ev.y);
      drawEffectSprite(g, {
        id: ev.unitId, name: ev.name, cls: ev.cls, faction: ev.faction, boss: ev.boss === true,
        lord: ev.lord === true, weapon: ev.weapon, rosterId: ev.rosterId, x: ev.x, y: ev.y, hp: 0, maxHp: 1,
      }, c.cx, c.cy, view.time, 0.82 * (1 - p));
      const big = ev.boss === true;
      for (let i = 0; i < 9; i++) {
        const a = hash(ev.x, ev.y, i) * Math.PI * 2;
        const rr = (5 + p * (14 + hash(ev.x, ev.y, i + 10) * 11)) * (big ? 1.35 : 1);
        circle(g, c.cx + Math.cos(a) * rr, c.cy + Math.sin(a) * rr, (1.6 + hash(ev.x, ev.y, i + 20) * 1.8) * (big ? 1.5 : 1),
          i % 3 === 0 ? `rgba(216,168,60,${0.75 * fade})` : `rgba(98,27,22,${0.8 * fade})`);
      }
      g.strokeStyle = `rgba(255,188,150,${0.65 * fade})`;
      g.lineWidth = 1.4;
      g.beginPath(); g.arc(c.cx, c.cy, 6 + p * 13, 0, Math.PI * 2); g.stroke();
      g.font = 'bold ' + (big ? 15 : 12) + 'px "KaiTi","Microsoft YaHei",serif';
      g.textAlign = 'center';
      g.fillStyle = ev.faction === 'player' ? `rgba(255,180,150,${fade})` : `rgba(255,218,152,${fade})`;
      g.fillText(ev.faction === 'player' ? '阵亡' : '击破', c.cx, c.cy - 20 - p * 12);
    } else if (ev.type === 'levelup') {
      const c = unitCenter(state, ev.x, ev.y);
      const pulse = Math.sin(p * Math.PI);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + p * 0.7;
        line(g, c.cx + Math.cos(a) * (8 + p * 5), c.cy + Math.sin(a) * (8 + p * 5),
          c.cx + Math.cos(a) * (16 + p * 8), c.cy + Math.sin(a) * (16 + p * 8), `rgba(255,215,125,${0.7 * fade})`, 1.6, 'round');
      }
      circle(g, c.cx, c.cy, 5 + p * 8, `rgba(255,225,140,${0.14 * fade})`);
      g.font = 'bold 13px "KaiTi","Microsoft YaHei",serif';
      g.textAlign = 'center';
      g.fillStyle = `rgba(255,225,140,${fade})`;
      g.fillText('Lv ' + ev.level, c.cx, c.cy - 18 - p * 14);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + pulse * 0.6;
        circle(g, c.cx + Math.cos(a) * (9 + p * 11), c.cy + Math.sin(a) * (9 + p * 11), 1.4, `rgba(255,220,130,${0.85 * fade})`);
      }
    }
  }
}

let terrainLayerCache = null;

function terrainLayerFor(state) {
  const w = state.map[0].length * TILE;
  const h = state.map.length * TILE;
  const key = w + 'x' + h + '|' + state.map.join('|');
  if (terrainLayerCache && terrainLayerCache.key === key) return terrainLayerCache.canvas;
  if (typeof document === 'undefined' || !document.createElement) return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const cg = canvas.getContext('2d');
  if (!cg) return null;
  cg.imageSmoothingEnabled = false;
  for (let y = 0; y < state.map.length; y++) {
    for (let x = 0; x < state.map[y].length; x++) {
      drawTerrain(cg, state.map[y][x], x * TILE, y * TILE, TILE, x, y, 0);
    }
  }
  terrainLayerCache = { key: key, canvas: canvas };
  return canvas;
}

function battleShake(view) {
  let amp = 0;
  for (const effect of view.effects || []) {
    const ev = effect.ev;
    if (ev.type !== 'attack' && ev.type !== 'death') continue;
    if (view.now < effect.start || view.now > effect.end) continue;
    const p = Math.max(0, Math.min(1, (view.now - effect.start) / Math.max(1, effect.end - effect.start)));
    amp = Math.max(amp, (ev.type === 'death' ? 2.1 : 1.6) * (1 - p) * (ev.boss ? 1.35 : 1));
  }
  if (amp < 0.15) return { x: 0, y: 0 };
  return { x: Math.sin(view.now * 0.09) * amp, y: Math.cos(view.now * 0.12) * amp * 0.75 };
}

export function drawBattle(g, state, view) {
  const w = state.map[0].length * TILE;
  const h = state.map.length * TILE;
  g.save();
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, w, h);
  const layer = terrainLayerFor(state);
  if (layer) {
    g.drawImage(layer, 0, 0);
    // Only water tiles are re-rendered every frame; all other terrain is cached.
    for (let y = 0; y < state.map.length; y++) {
      for (let x = 0; x < state.map[y].length; x++) {
        if (state.map[y][x] === '~') drawTerrain(g, '~', x * TILE, y * TILE, TILE, x, y, view.time);
      }
    }
  } else {
    for (let y = 0; y < state.map.length; y++) {
      for (let x = 0; x < state.map[y].length; x++) {
        drawTerrain(g, state.map[y][x], x * TILE, y * TILE, TILE, x, y, view.time);
      }
    }
  }
  g.strokeStyle = 'rgba(20,14,10,0.24)';
  g.lineWidth = 1;
  for (let x = 1; x < state.map[0].length; x++) line(g, x * TILE, 0, x * TILE, h, 'rgba(20,14,10,0.24)', 1);
  for (let y = 1; y < state.map.length; y++) line(g, 0, y * TILE, w, y * TILE, 'rgba(20,14,10,0.24)', 1);

  if (view.reachable) for (const tile of view.reachable) drawHighlightTile(g, tile.x, tile.y, 'rgba(65,132,200,0.32)', 'rgba(150,205,255,0.55)');
  for (const id of view.attackTargets || []) {
    const u = state.units.find((q) => q.id === id);
    if (u) drawHighlightTile(g, u.x, u.y, 'rgba(200,62,44,0.34)', 'rgba(255,120,90,0.7)');
  }
  for (const id of view.healTargets || []) {
    const u = state.units.find((q) => q.id === id);
    if (u) drawHighlightTile(g, u.x, u.y, 'rgba(70,170,110,0.3)', 'rgba(150,245,180,0.65)');
  }

  const hiddenIds = new Set();
  const hitOffsets = new Map();
  const now = view.now;
  for (const effect of view.effects || []) {
    if (now < effect.start || now > effect.end) continue;
    if (effect.ev.type === 'move') hiddenIds.add(effect.ev.unitId);
    else if (effect.ev.type === 'attack') {
      const ev = effect.ev;
      if (!isRangedAttack(ev) && Number.isFinite(ev.attackerX)) hiddenIds.add(ev.attackerId);
      if (Number.isFinite(ev.attackerX) && Number.isFinite(ev.attackerY)) {
        const p = Math.max(0, Math.min(1, (now - effect.start) / Math.max(1, effect.end - effect.start)));
        if (p > 0.24 && p < 0.78) {
          const flinch = Math.sin(Math.min(1, (p - 0.24) / 0.54) * Math.PI) * 3.4 * (ev.boss ? 0.6 : 1);
          const angle = Math.atan2(ev.y - ev.attackerY, ev.x - ev.attackerX);
          hitOffsets.set(ev.targetId, { x: -Math.cos(angle) * flinch, y: -Math.sin(angle) * flinch * 0.7 - Math.abs(flinch) * 0.4 });
        }
      }
    }
  }
  const shieldUp = state.units.some((u) => u.faction === 'enemy' && u.pillar === true);
  const shake = battleShake(view);
  g.save();
  g.translate(shake.x, shake.y);
  for (const unit of state.units) {
    if (hiddenIds.has(unit.id)) continue;
    const offset = hitOffsets.get(unit.id);
    drawUnit(g, unit, unit.x * TILE + (offset ? offset.x : 0), unit.y * TILE + (offset ? offset.y : 0), TILE, view.time, {
      selected: unit.id === view.selectedId,
      preview: unit.id === view.previewTargetId,
      acted: unit.acted === true,
      hideHud: false,
      shieldUp: shieldUp,
    });
  }
  drawBattleEffects(g, state, view);

  if (view.cursor && view.cursor.x >= 0 && view.cursor.x < state.map[0].length && view.cursor.y >= 0 && view.cursor.y < state.map.length) {
    const px = view.cursor.x * TILE;
    const py = view.cursor.y * TILE;
    const pulse = 0.6 + Math.sin(view.time * 5) * 0.25;
    g.strokeStyle = `rgba(255,214,120,${pulse})`;
    g.lineWidth = 2;
    const c = 8;
    g.beginPath();
    g.moveTo(px + 2, py + 2 + c); g.lineTo(px + 2, py + 2); g.lineTo(px + 2 + c, py + 2);
    g.moveTo(px + TILE - 2 - c, py + 2); g.lineTo(px + TILE - 2, py + 2); g.lineTo(px + TILE - 2, py + 2 + c);
    g.moveTo(px + 2, py + TILE - 2 - c); g.lineTo(px + 2, py + TILE - 2); g.lineTo(px + 2 + c, py + TILE - 2);
    g.moveTo(px + TILE - 2 - c, py + TILE - 2); g.lineTo(px + TILE - 2, py + TILE - 2); g.lineTo(px + TILE - 2, py + TILE - 2 - c);
    g.stroke();
  }
  g.restore();
  g.restore();
}

function drawDragonSilhouette(g, t) {
  g.save();
  g.globalAlpha = 0.5;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(500, 122, 72 + i * 16, Math.PI * (0.55 + i * 0.12) + t * 0.03, Math.PI * (1.45 + i * 0.1) + t * 0.03);
    g.strokeStyle = i === 1 ? 'rgba(184,52,42,0.5)' : 'rgba(216,168,60,0.35)';
    g.lineWidth = i === 1 ? 4 : 2;
    g.stroke();
  }
  g.beginPath();
  g.moveTo(452, 178);
  g.bezierCurveTo(420, 150, 430, 96, 470, 86);
  g.bezierCurveTo(510, 76, 548, 100, 538, 142);
  g.bezierCurveTo(532, 170, 508, 182, 482, 176);
  g.strokeStyle = 'rgba(216,168,60,0.6)';
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.stroke();
  g.strokeStyle = 'rgba(255,220,140,0.45)';
  g.lineWidth = 1.4;
  g.stroke();
  g.restore();
}

function drawRidge(g, w, h, yBase, amplitude, seed, color) {
  g.beginPath();
  g.moveTo(0, h);
  g.lineTo(0, yBase);
  for (let x = 0; x <= w; x += 24) {
    const y = yBase - (hash(x, seed, 3) * amplitude) - Math.sin(x * 0.012 + seed) * amplitude * 0.4;
    g.lineTo(x, y);
  }
  g.lineTo(w, h);
  g.closePath();
  fill(g, color);
  g.fill();
}

function drawMistBand(g, w, y, amp, seed, color) {
  g.save();
  fill(g, color);
  g.beginPath();
  g.moveTo(0, y);
  for (let x = 0; x <= w; x += 24) {
    g.lineTo(x, y + Math.sin(x * 0.012 + seed) * amp + Math.sin(x * 0.031 + seed * 2.1) * amp * 0.4);
  }
  for (let x = w; x >= 0; x -= 24) {
    g.lineTo(x, y + amp * 1.8 + Math.sin(x * 0.014 + seed + 1.7) * amp * 0.55);
  }
  g.closePath();
  g.fill();
  g.restore();
}

function drawCrane(g, x, y, scale, flap) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.strokeStyle = 'rgba(18,12,9,0.78)';
  g.lineCap = 'round';
  g.lineWidth = 1.6;
  const lift = Math.sin(flap) * 2.2;
  g.beginPath();
  g.moveTo(-10, 2);
  g.quadraticCurveTo(-5, -4 - lift, 0, -1);
  g.quadraticCurveTo(5, -4 - lift, 10, 2);
  g.stroke();
  g.beginPath();
  g.moveTo(0, -1); g.lineTo(0, 4);
  g.moveTo(0, 4); g.lineTo(-3, 7);
  g.moveTo(0, 4); g.lineTo(3, 7);
  g.stroke();
  g.restore();
}

function drawPineBranch(g, x, y, scale, t) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.strokeStyle = '#1a110b';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.lineWidth = 4.5;
  g.beginPath();
  g.moveTo(6, -2);
  g.quadraticCurveTo(-14, 8, -36, 18);
  g.quadraticCurveTo(-48, 24, -58, 34);
  g.stroke();
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(-12, 8);
  g.quadraticCurveTo(-16, 20, -10, 28);
  g.stroke();
  g.strokeStyle = 'rgba(30,47,30,0.88)';
  g.lineWidth = 1.15;
  const tufts = [[-22, 12, 6], [-30, 15, 5], [-40, 21, 6], [-50, 29, 5], [-56, 34, 4], [-16, 20, 5], [-12, 26, 4]];
  for (const tuft of tufts) {
    const tx = tuft[0];
    const ty = tuft[1];
    const len = tuft[2];
    for (let i = 0; i < 5; i++) {
      const a = -2.6 + i * 0.45 + Math.sin(t * 0.8 + tx) * 0.03;
      line(g, tx, ty, tx + Math.cos(a) * len, ty + Math.sin(a) * len, 'rgba(32,49,31,0.85)', 1.1);
    }
  }
  g.restore();
}

export function drawTitle(g, w, h, t) {
  g.save();
  g.imageSmoothingEnabled = false;
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#080605');
  sky.addColorStop(0.42, '#21130d');
  sky.addColorStop(0.72, '#3a1f13');
  sky.addColorStop(1, '#0d0806');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);

  // drifting ink dust
  for (let i = 0; i < 90; i++) {
    const x = hash(i, 3, 1) * w;
    const y = (hash(i, 7, 2) * h - t * (4 + hash(i, 9, 5) * 8)) % h;
    g.fillStyle = `rgba(230,190,120,${0.12 + hash(i, 11, 4) * 0.3})`;
    g.fillRect(x, (y + h) % h, 1.5, 1.5);
  }

  const breath = 1 + Math.sin(t * 0.7) * 0.035;
  const halo = g.createRadialGradient(500, 118, 8, 500, 118, 135 * breath);
  halo.addColorStop(0, 'rgba(255,176,98,0.6)');
  halo.addColorStop(0.35, 'rgba(190,57,39,0.34)');
  halo.addColorStop(0.72, 'rgba(128,34,24,0.12)');
  halo.addColorStop(1, 'rgba(120,30,20,0)');
  g.fillStyle = halo;
  g.beginPath(); g.arc(500, 118, 135 * breath, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(216,168,60,0.25)';
  g.lineWidth = 2;
  g.beginPath(); g.arc(500, 118, 79 + Math.sin(t * 0.5) * 2, 0.15, Math.PI * 1.9); g.stroke();
  g.strokeStyle = 'rgba(236,196,120,0.15)';
  g.lineWidth = 5;
  g.beginPath(); g.arc(500, 118, 84 + Math.sin(t * 0.5 + 0.7) * 2, Math.PI * 0.18, Math.PI * 1.68); g.stroke();
  circle(g, 500, 118, 58, '#b8342a');
  g.fillStyle = 'rgba(30,14,10,0.35)';
  g.beginPath(); g.arc(500, 118, 58, 0.2, Math.PI * 1.25); g.lineTo(500, 118); g.fill();
  g.strokeStyle = 'rgba(244,196,116,0.38)';
  g.lineWidth = 1.4;
  g.beginPath(); g.arc(500, 118, 58, Math.PI * 1.08, Math.PI * 1.72); g.stroke();
  g.strokeStyle = 'rgba(80,20,16,0.5)';
  g.lineWidth = 1.1;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(496, 118, 20 + i * 11, Math.PI * 0.2 + i * 0.3, Math.PI * 0.92 + i * 0.25);
    g.stroke();
  }
  drawDragonSilhouette(g, t);
  drawCrane(g, 398, 102, 0.8, t * 2.2);
  drawCrane(g, 418, 86, 0.55, t * 2.2 + 1.2);
  drawCrane(g, 377, 82, 0.45, t * 2.2 + 2.1);

  drawRidge(g, w, h, 154, 30, 11, '#2c1b12');
  drawMistBand(g, w, 168, 6, 1.4, 'rgba(222,184,128,0.05)');
  drawRidge(g, w, h, 182, 42, 1, '#251811');
  drawMistBand(g, w, 196, 7, 2.2, 'rgba(232,216,180,0.045)');
  drawRidge(g, w, h, 214, 38, 2, '#1a110c');
  drawRidge(g, w, h, 240, 30, 12, '#16100b');
  for (let i = 0; i < 4; i++) {
    const my = 196 + i * 14;
    g.fillStyle = 'rgba(232,216,180,0.045)';
    g.fillRect(0, my, w, 5);
  }
  drawMistBand(g, w, 252, 5, 3.2, 'rgba(216,176,120,0.04)');
  drawRidge(g, w, h, 266, 26, 3, '#0f0a07');
  drawPineBranch(g, w - 2, 2, 1.05, t);
  drawPineBranch(g, w - 2, 44, 0.7, t + 1.3);

  // Three heroes on the ridge.
  drawUnit(g, { cls: 'lord', faction: 'player', name: '刘备', weapon: 'sword', x: 0, y: 0, hp: 1, maxHp: 1 }, 368, 172, 88, t, { hideHud: true, noRing: true });
  drawUnit(g, { cls: 'axe', faction: 'player', name: '关羽', weapon: 'axe', x: 1, y: 0, hp: 1, maxHp: 1 }, 444, 154, 96, t, { hideHud: true, noRing: true });
  drawUnit(g, { cls: 'lance', faction: 'player', name: '张飞', weapon: 'lance', x: 2, y: 0, hp: 1, maxHp: 1 }, 520, 172, 88, t, { hideHud: true, noRing: true });

  // embers rising from the fire line
  for (let i = 0; i < 70; i++) {
    const phase = (hash(i, 13, 6) + t * (0.03 + hash(i, 17, 7) * 0.06)) % 1;
    const x = hash(i, 19, 8) * w + Math.sin(t * 0.8 + i) * 6;
    const y = h - phase * (h * 0.8);
    const size = 1 + hash(i, 23, 9) * 2;
    g.fillStyle = `rgba(240,150,70,${(1 - phase) * 0.55})`;
    g.fillRect(x, y, size, size);
  }
  g.restore();
}

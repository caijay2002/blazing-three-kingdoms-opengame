// 烈火三国 — deterministic tactics rules.
// Shared by the browser game and the sandboxed rule runtime: no imports, Math.random or Date.now.

export const meta = { minPlayers: 1, maxPlayers: 1, tickRate: 1, serverTick: true };

export const IDLE_LOSS_TICKS = 1800;

export const TERRAIN = {
  '.': { name: '平原', cost: 1, def: 0 },
  ':': { name: '驰道', cost: 1, def: 0 },
  'f': { name: '林地', cost: 2, def: 1 },
  'h': { name: '丘陵', cost: 2, def: 1, high: true },
  'm': { name: '山地', cost: 3, def: 2, high: true, noCavalry: true },
  '~': { name: '河流', cost: 0, def: 0, impassable: true },
  '=': { name: '桥', cost: 1, def: 0 },
  'c': { name: '城邑', cost: 1, def: 2 },
  'g': { name: '关隘', cost: 1, def: 3 },
  'x': { name: '城墙', cost: 0, def: 0, impassable: true },
  'v': { name: '村落', cost: 1, def: 1 },
};

export const CLASS_DEFS = {
  lord: { label: '剑士', weapon: 'sword', move: 5, rangeMin: 1, rangeMax: 1, hp: 20, atk: 9, def: 3, spd: 6, res: 1, growth: { hp: 2, atk: 1, def: 1, spd: 1, res: 0 } },
  axe: { label: '戟兵', weapon: 'axe', move: 4, rangeMin: 1, rangeMax: 1, hp: 24, atk: 11, def: 5, spd: 3, res: 1, growth: { hp: 2, atk: 1, def: 1, spd: 0, res: 0 } },
  lance: { label: '枪兵', weapon: 'lance', move: 5, rangeMin: 1, rangeMax: 1, hp: 22, atk: 9, def: 4, spd: 5, res: 1, growth: { hp: 2, atk: 1, def: 1, spd: 1, res: 0 } },
  cavalier: { label: '轻骑', weapon: 'lance', move: 7, rangeMin: 1, rangeMax: 1, hp: 21, atk: 9, def: 3, spd: 7, res: 1, growth: { hp: 2, atk: 1, def: 1, spd: 1, res: 0 }, cavalry: true },
  archer: { label: '弓手', weapon: 'bow', move: 4, rangeMin: 2, rangeMax: 2, hp: 18, atk: 8, def: 2, spd: 5, res: 1, growth: { hp: 1, atk: 1, def: 1, spd: 1, res: 0 } },
  strategist: { label: '谋士', weapon: 'fire', move: 4, rangeMin: 1, rangeMax: 2, hp: 16, atk: 10, def: 2, spd: 5, res: 4, growth: { hp: 1, atk: 1, def: 0, spd: 1, res: 1 }, magic: true },
  healer: { label: '医者', weapon: 'kingway', move: 4, rangeMin: 1, rangeMax: 1, hp: 17, atk: 4, def: 2, spd: 5, res: 4, growth: { hp: 1, atk: 0, def: 0, spd: 1, res: 1 }, magic: true, heal: 14 },
  bandit_sword: { label: '黄巾刀兵', weapon: 'sword', move: 5, rangeMin: 1, rangeMax: 1, hp: 12, atk: 6, def: 2, spd: 4, res: 1 },
  bandit_spear: { label: '黄巾枪兵', weapon: 'lance', move: 5, rangeMin: 1, rangeMax: 1, hp: 13, atk: 6, def: 2, spd: 4, res: 1 },
  bandit_archer: { label: '黄巾弓手', weapon: 'bow', move: 4, rangeMin: 2, rangeMax: 2, hp: 11, atk: 5, def: 1, spd: 5, res: 1 },
  bandit_hex: { label: '黄巾术士', weapon: 'hex', move: 4, rangeMin: 1, rangeMax: 2, hp: 13, atk: 7, def: 2, spd: 4, res: 3, magic: true },
  bandit_axe: { label: '黄巾力士', weapon: 'axe', move: 4, rangeMin: 1, rangeMax: 1, hp: 20, atk: 8, def: 3, spd: 3, res: 1 },
  huaxiong: { label: '西凉猛将', weapon: 'axe', move: 4, rangeMin: 1, rangeMax: 1, hp: 30, atk: 12, def: 5, spd: 3, res: 2 },
  xiliang_cav: { label: '西凉铁骑', weapon: 'lance', move: 6, rangeMin: 1, rangeMax: 1, hp: 20, atk: 9, def: 3, spd: 6, res: 1, cavalry: true },
  xiliang_archer: { label: '西凉弓手', weapon: 'bow', move: 4, rangeMin: 2, rangeMax: 2, hp: 14, atk: 7, def: 2, spd: 5, res: 1 },
  lubu: { label: '飞将', weapon: 'axe', move: 6, rangeMin: 1, rangeMax: 1, hp: 140, atk: 13, def: 7, spd: 8, res: 3, cavalry: true },
  dragon_guard: { label: '龙卫', weapon: 'sword', move: 5, rangeMin: 1, rangeMax: 1, hp: 24, atk: 10, def: 4, spd: 6, res: 2 },
  dragon_mage: { label: '龙脉术士', weapon: 'hex', move: 4, rangeMin: 1, rangeMax: 2, hp: 20, atk: 10, def: 3, spd: 5, res: 5, magic: true },
  dragon: { label: '黄龙', weapon: 'dragon', move: 4, rangeMin: 1, rangeMax: 2, hp: 55, atk: 13, def: 5, spd: 3, res: 5, magic: true },
  pillar: { label: '命柱', weapon: 'none', move: 0, rangeMin: 0, rangeMax: 0, hp: 26, atk: 0, def: 4, spd: 0, res: 0 },
};

export const ROSTER = {
  liubei: { name: '刘备', title: '仁德之主', cls: 'lord', unlockAt: 0, startLevel: 4, lord: true, bio: '中山靖王之后，织席贩履起家，以仁德聚人。' },
  guanyu: { name: '关羽', title: '青龙武圣', cls: 'axe', unlockAt: 0, startLevel: 4, bio: '义薄云天，千里走单骑。' },
  zhangfei: { name: '张飞', title: '万军取首', cls: 'lance', unlockAt: 0, startLevel: 4, bio: '当阳桥上一声断喝，万军辟易。' },
  huangzhong: { name: '黄忠', title: '老当益壮', cls: 'archer', unlockAt: 1, startLevel: 5, bio: '百步穿杨，老而弥坚。' },
  zhaoyun: { name: '赵云', title: '常胜将军', cls: 'cavalier', unlockAt: 2, startLevel: 5, bio: '长坂坡单骑救主，一身是胆。' },
  zhugeliang: { name: '诸葛亮', title: '卧龙', cls: 'strategist', unlockAt: 3, startLevel: 5, bio: '借东风，定三分，运筹于帷幄之中。' },
  huatuo: { name: '华佗', title: '神医', cls: 'healer', unlockAt: 2, startLevel: 4, bio: '刮骨疗毒，妙手回春。' },
};

export const BONDS = ['guanyu|liubei', 'liubei|zhangfei', 'guanyu|zhangfei'];

export const WEAPON_LABELS = {
  sword: '剑', axe: '戟', lance: '枪', bow: '弓',
  fire: '火计', kingway: '王道', hex: '妖术', dragon: '龙息', none: '无',
};

export const SUPPORT_LETTERS = ['—', 'C', 'B', 'A', 'S'];

const ZERO_GROWTH = { hp: 0, atk: 0, def: 0, spd: 0, res: 0 };
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const TRIANGLE = {
  sword: { axe: 2, lance: -1 },
  axe: { lance: 2, sword: -1 },
  lance: { sword: 2, axe: -1 },
  fire: { kingway: 2, hex: -1 },
  kingway: { hex: 2, fire: -1 },
  hex: { fire: 2, kingway: -1 },
};

const DEPLOY_A = [
  { id: 'liubei', x: 2, y: 6 },
  { id: 'guanyu', x: 1, y: 5 },
  { id: 'zhangfei', x: 3, y: 5 },
  { id: 'huangzhong', x: 2, y: 4 },
  { id: 'zhaoyun', x: 3, y: 6 },
  { id: 'zhugeliang', x: 1, y: 6 },
  { id: 'huatuo', x: 0, y: 5 },
];

const DEPLOY_B = [
  { id: 'liubei', x: 4, y: 3 },
  { id: 'guanyu', x: 4, y: 4 },
  { id: 'zhangfei', x: 4, y: 5 },
  { id: 'huangzhong', x: 3, y: 4 },
  { id: 'zhaoyun', x: 3, y: 3 },
  { id: 'zhugeliang', x: 2, y: 4 },
  { id: 'huatuo', x: 3, y: 5 },
];

const DEPLOY_C = [
  { id: 'liubei', x: 2, y: 5 },
  { id: 'guanyu', x: 1, y: 6 },
  { id: 'zhangfei', x: 2, y: 6 },
  { id: 'huangzhong', x: 1, y: 5 },
  { id: 'zhaoyun', x: 1, y: 4 },
  { id: 'zhugeliang', x: 2, y: 4 },
  { id: 'huatuo', x: 0, y: 5 },
];

export const CHAPTERS = [
  {
    key: 'yellow-turbans', number: '序章', name: '黄巾讨伐', subtitle: '桃园初阵', date: '中平元年 · 184',
    story: '黄巾起于巨鹿，八州震动。涿郡草莽之间，刘备、关羽、张飞三人桃园结义，提一旅乡勇，誓清妖氛。',
    victory: '黄巾溃散，刘关张初战成名。乱世的第一道门，已被推开。',
    objective: { type: 'eliminate', text: '歼灭全部黄巾军' },
    map: [
      '..f.~~.h....',
      '.f..~~...h..',
      '....~~......',
      '.:..==...f..',
      '.:..~~..c...',
      '..h.~~....f.',
      '.....~~.....',
      '..f..~~...h.',
    ],
    deploy: DEPLOY_A,
    enemies: [
      { key: 'bandit_a', cls: 'bandit_sword', x: 8, y: 2 },
      { key: 'bandit_b', cls: 'bandit_spear', x: 7, y: 4 },
      { key: 'bandit_c', cls: 'bandit_archer', x: 9, y: 1 },
      { key: 'bandit_d', cls: 'bandit_sword', x: 7, y: 6 },
      { key: 'bandit_chief', cls: 'bandit_axe', x: 10, y: 3, name: '黄巾头目' },
      { key: 'bandit_mage', cls: 'bandit_hex', x: 9, y: 5, name: '黄巾术士' },
    ],
  },
  {
    key: 'sishui-pass', number: '第一章', name: '汜水关', subtitle: '温酒斩华雄', date: '初平元年 · 190',
    story: '董卓擅权，关东诸侯会盟讨董。华雄据汜水关，连斩数将，联军一时无人敢前。',
    victory: '华雄既破，诸侯军声大振。战后，老将黄忠慕义来投。',
    objective: { type: 'boss', bossKey: 'huaxiong', text: '击败华雄' },
    map: [
      '..f...h.....',
      '.f..h...h...',
      '....c.......',
      '.:...h...:..',
      ':..h......g.',
      ':....f..c...',
      '...h.....f..',
      '..f......h..',
    ],
    deploy: DEPLOY_A,
    enemies: [
      { key: 'huaxiong', cls: 'huaxiong', x: 10, y: 3, boss: true, name: '华雄' },
      { key: 'guard_a', cls: 'bandit_sword', x: 8, y: 2 },
      { key: 'guard_b', cls: 'bandit_sword', x: 9, y: 5 },
      { key: 'guard_c', cls: 'bandit_spear', x: 8, y: 4 },
      { key: 'guard_d', cls: 'bandit_archer', x: 10, y: 1 },
      { key: 'guard_e', cls: 'bandit_hex', x: 10, y: 6 },
    ],
  },
  {
    key: 'hulao-gate', number: '第二章', name: '虎牢关', subtitle: '三英战吕布', date: '初平元年 · 190',
    story: '虎牢关前，吕布一骑当千。联军不可力敌，只能据关死守，等待诸侯合围。守住八回合，便是胜利。',
    victory: '吕布终究未能破关。联军完成了合围，洛阳的门户就此洞开。',
    objective: { type: 'survive', turns: 8, text: '坚守八回合' },
    map: [
      'm.f..x..~~....',
      '..h..x..~~....',
      '.....x..~~....',
      '.:...x.f~~....',
      '.:...g..==....',
      '..f..x..~~....',
      '.....x..~~....',
      'm..h.x..~~....',
    ],
    deploy: DEPLOY_B,
    enemies: [
      { key: 'lubu', cls: 'lubu', x: 11, y: 4, boss: true, name: '吕布' },
      { key: 'cav_a', cls: 'xiliang_cav', x: 12, y: 2 },
      { key: 'cav_b', cls: 'xiliang_cav', x: 11, y: 5 },
      { key: 'archer_a', cls: 'xiliang_archer', x: 12, y: 1 },
      { key: 'hex_a', cls: 'bandit_hex', x: 12, y: 6, name: '西凉术士' },
    ],
  },
  {
    key: 'luoyang-dragon', number: '终章', name: '洛阳龙醒', subtitle: '天命可斩否', date: '初平元年 · 190',
    story: '传国玉玺在洛阳宫阙中裂开，龙气冲霄。三处命柱护着黄龙，也护着所谓天命。军师，你如何看待它？',
    victory: '黄龙伏诛，龙气散入山河。天命不再是某个人手中的玉玺，而回到了每一个愿意举火的人手里。',
    objective: { type: 'boss', bossKey: 'dragon', text: '摧毁三处命柱，击败黄龙' },
    map: [
      'm..f...:...h..',
      '..:...c...c:..',
      '..:.....:.....',
      'f..::.:::.:..h',
      '.....:...:....',
      '..h...:.:...f.',
      '....c....c....',
      'm...f....f..h.',
    ],
    deploy: DEPLOY_C,
    enemies: [
      { key: 'dragon', cls: 'dragon', x: 10, y: 3, boss: true, shield: true, name: '黄龙' },
      { key: 'pillar_a', cls: 'pillar', x: 8, y: 2, structure: true, pillar: true, name: '命柱' },
      { key: 'pillar_b', cls: 'pillar', x: 9, y: 1, structure: true, pillar: true, name: '命柱' },
      { key: 'pillar_c', cls: 'pillar', x: 11, y: 5, structure: true, pillar: true, name: '命柱' },
      { key: 'guard_a', cls: 'dragon_guard', x: 11, y: 3 },
      { key: 'guard_b', cls: 'dragon_guard', x: 12, y: 4 },
      { key: 'mage_a', cls: 'dragon_mage', x: 10, y: 6 },
    ],
  },
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function mapKey(x, y) {
  return y * 100 + x;
}

function inBounds(state, x, y) {
  return y >= 0 && y < state.map.length && x >= 0 && x < state.map[0].length;
}

function clampMorale(value) {
  return Math.max(0, Math.min(100, value));
}

function supportKey(a, b) {
  return a < b ? a + '|' + b : b + '|' + a;
}

function addEvent(state, event) {
  if (!state.events) state.events = [];
  state.events.push(event);
  if (state.events.length > 80) state.events.splice(0, state.events.length - 80);
}

function addLog(state, text) {
  if (!state.log) state.log = [];
  state.log.push(text);
  if (state.log.length > 8) state.log.splice(0, state.log.length - 8);
}

export function terrainAt(state, x, y) {
  if (!inBounds(state, x, y)) return null;
  return TERRAIN[state.map[y][x]] || TERRAIN['.'];
}

export function unitAt(state, x, y) {
  for (const unit of state.units) if (unit.x === x && unit.y === y) return unit;
  return null;
}

export function unitById(state, id) {
  for (const unit of state.units) if (unit.id === id) return unit;
  return null;
}

export function triangleBonus(attacker, defender) {
  const row = TRIANGLE[attacker];
  if (!row) return 0;
  const value = row[defender];
  return typeof value === 'number' ? value : 0;
}

export function shieldActive(state) {
  for (const unit of state.units) if (unit.faction === 'enemy' && unit.pillar) return true;
  return false;
}

export function createCampaign() {
  const roster = {};
  for (const id of Object.keys(ROSTER)) roster[id] = { level: ROSTER[id].startLevel, xp: 0, fallen: false };
  return {
    version: 1,
    cleared: CHAPTERS.map(function () { return false; }),
    restMode: false,
    completed: false,
    roster: roster,
    supports: {},
  };
}

export function normalizeCampaign(raw) {
  const base = createCampaign();
  if (!raw || typeof raw !== 'object') return base;
  const result = clone(base);
  if (Array.isArray(raw.cleared)) result.cleared = CHAPTERS.map(function (_, i) { return raw.cleared[i] === true; });
  result.restMode = raw.restMode === true;
  result.completed = raw.completed === true;
  if (raw.roster && typeof raw.roster === 'object') {
    for (const id of Object.keys(result.roster)) {
      const record = raw.roster[id];
      if (!record || typeof record !== 'object') continue;
      const level = Number.isFinite(record.level) ? Math.max(1, Math.min(20, Math.floor(record.level))) : result.roster[id].level;
      const xp = Number.isFinite(record.xp) ? Math.max(0, Math.min(99, Math.floor(record.xp))) : 0;
      result.roster[id] = { level: level, xp: xp, fallen: record.fallen === true };
    }
  }
  if (raw.supports && typeof raw.supports === 'object') {
    for (const key of Object.keys(raw.supports)) {
      const points = raw.supports[key];
      if (key.indexOf('|') >= 0 && Number.isFinite(points) && points > 0) result.supports[key] = Math.min(60, Math.floor(points));
    }
  }
  return result;
}

export function isChapterUnlocked(campaign, index) {
  if (!campaign || !Number.isInteger(index) || index < 0 || index >= CHAPTERS.length) return false;
  return index === 0 || campaign.cleared[index - 1] === true;
}

export function unlockedChapterLimit(campaign) {
  if (!campaign) return 0;
  let limit = 0;
  for (let i = 1; i < CHAPTERS.length; i++) if (campaign.cleared[i - 1] === true) limit = i;
  return limit;
}

function statsFor(def, level) {
  const growth = def.growth || ZERO_GROWTH;
  const steps = Math.max(0, level - 1);
  return {
    maxHp: def.hp + growth.hp * steps,
    atk: def.atk + growth.atk * steps,
    def: def.def + growth.def * steps,
    spd: def.spd + growth.spd * steps,
    res: def.res + growth.res * steps,
  };
}

function makePlayerUnit(id, record, x, y) {
  const def = ROSTER[id];
  const cls = CLASS_DEFS[def.cls];
  const stats = statsFor(cls, record.level);
  return {
    id: id, rosterId: id, name: def.name, title: def.title, cls: def.cls, bio: def.bio || '',
    faction: 'player', level: record.level, xp: record.xp || 0, x: x, y: y,
    hp: stats.maxHp, maxHp: stats.maxHp, atk: stats.atk, def: stats.def, spd: stats.spd, res: stats.res,
    move: cls.move, rangeMin: cls.rangeMin, rangeMax: cls.rangeMax,
    weapon: cls.weapon, magic: cls.magic === true, cavalry: cls.cavalry === true,
    lord: def.lord === true, boss: false, structure: false, pillar: false, shield: false, mirror: false,
    heal: cls.heal || 0, moved: false, acted: false, key: id, dueled: false,
  };
}

function makeEnemyUnit(spec, index) {
  const cls = CLASS_DEFS[spec.cls];
  const stats = statsFor(cls, 1);
  const id = 'enemy_' + (spec.key || String(index));
  return {
    id: id, rosterId: null, name: spec.name || cls.label, title: '', cls: spec.cls, bio: '',
    faction: 'enemy', level: 1, xp: 0, x: spec.x, y: spec.y,
    hp: stats.maxHp, maxHp: stats.maxHp, atk: stats.atk, def: stats.def, spd: stats.spd, res: stats.res,
    move: cls.move, rangeMin: cls.rangeMin, rangeMax: cls.rangeMax,
    weapon: cls.weapon, magic: cls.magic === true, cavalry: cls.cavalry === true,
    lord: false, boss: spec.boss === true, structure: spec.structure === true, pillar: spec.pillar === true,
    shield: spec.shield === true, mirror: false, heal: cls.heal || 0,
    moved: false, acted: false, key: spec.key || null, dueled: false,
  };
}

function startChapterState(campaign, index) {
  const chapter = CHAPTERS[index];
  const camp = clone(campaign);
  const units = [];
  for (const soldier of chapter.deploy) {
    const def = ROSTER[soldier.id];
    if (!def || def.unlockAt > index) continue;
    const record = camp.roster[soldier.id];
    if (!record || record.fallen) continue;
    if (soldier.x === undefined || soldier.y === undefined) continue;
    units.push(makePlayerUnit(soldier.id, record, soldier.x, soldier.y));
  }
  for (let i = 0; i < chapter.enemies.length; i++) units.push(makeEnemyUnit(chapter.enemies[i], i));
  const state = {
    chapterIndex: index,
    chapterName: chapter.name,
    turn: 1,
    phase: 'player',
    morale: 50,
    idleTicks: 0,
    map: chapter.map.slice(),
    units: units,
    supports: clone(camp.supports),
    fallen: [],
    retreated: [],
    campaign: camp,
    events: [],
    log: ['第 1 回合 · 我方行动'],
    over: false,
    reason: '',
  };
  return state;
}

function moveUnit(state, unit, x, y) {
  const path = findPath(state, unit, x, y) || [{ x: x, y: y }];
  addEvent(state, { type: 'move', unitId: unit.id, name: unit.name, cls: unit.cls, faction: unit.faction, boss: unit.boss === true, pillar: unit.pillar === true, lord: unit.lord === true, weapon: unit.weapon, from: { x: unit.x, y: unit.y }, to: { x: x, y: y }, path: path });
  unit.x = x;
  unit.y = y;
  unit.moved = true;
}

function passableFor(state, unit, x, y) {
  if (!inBounds(state, x, y)) return null;
  const tile = terrainAt(state, x, y);
  if (!tile || tile.impassable) return null;
  if (tile.noCavalry && unit.cavalry) return null;
  const other = unitAt(state, x, y);
  if (other && other.faction !== unit.faction) return null;
  return tile;
}

export function reachableTiles(state, unit) {
  const startKey = mapKey(unit.x, unit.y);
  const best = new Map();
  const nodes = new Map();
  best.set(startKey, 0);
  nodes.set(startKey, { x: unit.x, y: unit.y });
  const open = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (open.length) {
    let bestIndex = 0;
    for (let i = 1; i < open.length; i++) if (open[i].cost < open[bestIndex].cost) bestIndex = i;
    const current = open.splice(bestIndex, 1)[0];
    const currentKey = mapKey(current.x, current.y);
    const known = best.get(currentKey);
    if (known === undefined || current.cost > known) continue;
    for (const dir of DIRS) {
      const nx = current.x + dir[0];
      const ny = current.y + dir[1];
      const tile = passableFor(state, unit, nx, ny);
      if (!tile) continue;
      const cost = current.cost + tile.cost;
      if (cost > unit.move) continue;
      const key = mapKey(nx, ny);
      const previous = best.get(key);
      if (previous !== undefined && previous <= cost) continue;
      best.set(key, cost);
      nodes.set(key, { x: nx, y: ny });
      open.push({ x: nx, y: ny, cost: cost });
    }
  }
  const result = [];
  for (const key of best.keys()) {
    const point = nodes.get(key);
    if (!point) continue;
    const other = unitAt(state, point.x, point.y);
    if (other && other.id !== unit.id) continue;
    result.push({ x: point.x, y: point.y, cost: best.get(key) });
  }
  result.sort(function (a, b) { return a.cost - b.cost || a.y - b.y || a.x - b.x; });
  return result;
}

export function findPath(state, unit, tx, ty) {
  const startKey = mapKey(unit.x, unit.y);
  if (unit.x === tx && unit.y === ty) return [];
  const occupant = unitAt(state, tx, ty);
  if (occupant && occupant.id !== unit.id) return null;
  const best = new Map();
  const parent = new Map();
  const nodes = new Map();
  best.set(startKey, 0);
  nodes.set(startKey, { x: unit.x, y: unit.y });
  const open = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (open.length) {
    let bestIndex = 0;
    for (let i = 1; i < open.length; i++) if (open[i].cost < open[bestIndex].cost) bestIndex = i;
    const current = open.splice(bestIndex, 1)[0];
    const currentKey = mapKey(current.x, current.y);
    const known = best.get(currentKey);
    if (known === undefined || current.cost > known) continue;
    if (current.x === tx && current.y === ty) break;
    for (const dir of DIRS) {
      const nx = current.x + dir[0];
      const ny = current.y + dir[1];
      const tile = passableFor(state, unit, nx, ny);
      if (!tile) continue;
      const cost = current.cost + tile.cost;
      if (cost > unit.move) continue;
      const key = mapKey(nx, ny);
      const previous = best.get(key);
      if (previous !== undefined && previous <= cost) continue;
      best.set(key, cost);
      parent.set(key, currentKey);
      nodes.set(key, { x: nx, y: ny });
      open.push({ x: nx, y: ny, cost: cost });
    }
  }
  const targetKey = mapKey(tx, ty);
  if (!best.has(targetKey)) return null;
  const path = [];
  let key = targetKey;
  while (key !== startKey) {
    const point = nodes.get(key);
    const previous = parent.get(key);
    if (!point || previous === undefined) return null;
    path.unshift({ x: point.x, y: point.y });
    key = previous;
  }
  return path;
}

export function canAttackFrom(unit, ax, ay, tx, ty) {
  if (!unit || unit.weapon === 'none') return false;
  const distance = Math.abs(ax - tx) + Math.abs(ay - ty);
  return distance > 0 && distance >= unit.rangeMin && distance <= unit.rangeMax;
}

export function attackableTargets(state, unit) {
  const result = [];
  for (const target of state.units) {
    if (target.faction === unit.faction) continue;
    if (canAttackFrom(unit, unit.x, unit.y, target.x, target.y)) result.push(target);
  }
  return result;
}

export function healAmount(unit) {
  if (!unit || !(unit.heal > 0)) return 0;
  return unit.heal + Math.max(0, unit.level - 1);
}

export function healableTargets(state, unit) {
  if (!unit || !(unit.heal > 0)) return [];
  const result = [];
  for (const target of state.units) {
    if (target.faction !== unit.faction || target.id === unit.id) continue;
    if (target.hp >= target.maxHp) continue;
    if (Math.abs(target.x - unit.x) + Math.abs(target.y - unit.y) !== 1) continue;
    result.push(target);
  }
  return result;
}

// Duel eligibility: the challenger (not the lord) and an adjacent boss must both be at least half healthy,
// and the boss must not be protected by an active dragon-qi shield or have already been challenged.
export function duelTargetFor(state, unit) {
  if (!state || !unit || unit.faction !== 'player' || unit.acted || unit.lord === true) return null;
  if (unit.hp * 2 < unit.maxHp) return null;
  for (const target of state.units) {
    if (target.faction !== 'enemy' || target.boss !== true || target.dueled === true) continue;
    if (target.shield === true && shieldActive(state)) continue;
    if (target.hp * 2 > target.maxHp) continue;
    if (Math.abs(target.x - unit.x) + Math.abs(target.y - unit.y) !== 1) continue;
    return target;
  }
  return null;
}

export function supportLevel(state, a, b) {
  if (!a || !b || a === b) return 0;
  const key = supportKey(a, b);
  const points = state.supports[key] || 0;
  const bonded = BONDS.indexOf(key) >= 0;
  if (bonded && points >= 22) return 4;
  if (points >= 14) return 3;
  if (points >= 8) return 2;
  if (points >= 3) return 1;
  return 0;
}

export function supportBonus(state, unit, pos) {
  if (!unit || unit.faction !== 'player' || !unit.rosterId) return 0;
  let best = 0;
  for (const other of state.units) {
    if (other.id === unit.id || other.faction !== 'player' || !other.rosterId) continue;
    const distance = Math.abs(other.x - pos.x) + Math.abs(other.y - pos.y);
    if (distance > 3) continue;
    const level = supportLevel(state, unit.rosterId, other.rosterId);
    if (level > best) best = level;
  }
  return best;
}

export function supportPartners(state, unit) {
  if (!unit || !unit.rosterId) return [];
  const result = [];
  for (const other of state.units) {
    if (other.id === unit.id || other.faction !== 'player' || !other.rosterId) continue;
    const key = supportKey(unit.rosterId, other.rosterId);
    const points = state.supports[key] || 0;
    const level = supportLevel(state, unit.rosterId, other.rosterId);
    result.push({ id: other.rosterId, name: other.name, level: level, letter: SUPPORT_LETTERS[level] || '', points: points, bonded: BONDS.indexOf(key) >= 0 });
  }
  result.sort(function (a, b) { return b.level - a.level || b.points - a.points; });
  return result;
}

function moraleBonus(state, faction) {
  if (faction !== 'player') return 0;
  return Math.floor((state.morale - 50) / 25);
}

function strikeDamage(state, attacker, defender, attackerPos, defenderPos) {
  if (defender.shield === true && shieldActive(state)) return 0;
  let power = attacker.atk + moraleBonus(state, attacker.faction) + supportBonus(state, attacker, attackerPos);
  power += triangleBonus(attacker.weapon, defender.weapon);
  if (attacker.weapon === 'bow' && defender.cavalry) power += 3;
  const attackerTerrain = terrainAt(state, attackerPos.x, attackerPos.y);
  if (attackerTerrain && attackerTerrain.high) power += 1;
  let guard;
  if (attacker.magic) {
    guard = defender.res;
  } else {
    const defenderTerrain = terrainAt(state, defenderPos.x, defenderPos.y);
    guard = defender.def + (defenderTerrain ? defenderTerrain.def : 0);
  }
  return Math.max(1, Math.floor(power - guard));
}

function combatPlanAt(state, attacker, defender, attackerPos, defenderPos) {
  const distance = Math.abs(attackerPos.x - defenderPos.x) + Math.abs(attackerPos.y - defenderPos.y);
  const shielded = defender.shield === true && shieldActive(state);
  const attackerDamage = shielded ? 0 : strikeDamage(state, attacker, defender, attackerPos, defenderPos);
  const canCounter = defender.weapon !== 'none' && distance >= defender.rangeMin && distance <= defender.rangeMax;
  const defenderDamage = canCounter ? strikeDamage(state, defender, attacker, defenderPos, attackerPos) : 0;
  const attackerStrikes = attacker.spd >= defender.spd + 4 ? 2 : 1;
  const defenderStrikes = canCounter && defender.spd >= attacker.spd + 4 ? 2 : 1;
  const order = [];
  const rounds = Math.max(attackerStrikes, defenderStrikes);
  for (let i = 0; i < rounds; i++) {
    if (i < attackerStrikes) order.push('attacker');
    if (i < defenderStrikes) order.push('defender');
  }
  return { attackerDamage: attackerDamage, defenderDamage: defenderDamage, attackerStrikes: attackerStrikes, defenderStrikes: defenderStrikes, canCounter: canCounter, shielded: shielded, order: order };
}

export function forecast(state, attackerId, targetId) {
  const attacker = unitById(state, attackerId);
  const target = unitById(state, targetId);
  if (!attacker || !target) return null;
  const plan = combatPlanAt(state, attacker, target, { x: attacker.x, y: attacker.y }, { x: target.x, y: target.y });
  const triangle = triangleBonus(attacker.weapon, target.weapon);
  return {
    attackerId: attackerId, targetId: targetId,
    attackerName: attacker.name, targetName: target.name,
    attackerHp: attacker.hp, attackerMaxHp: attacker.maxHp, targetHp: target.hp, targetMaxHp: target.maxHp,
    attackerDamage: plan.attackerDamage, defenderDamage: plan.defenderDamage,
    attackerStrikes: plan.attackerStrikes, defenderStrikes: plan.defenderStrikes,
    attackerKills: plan.attackerDamage > 0 && plan.attackerDamage * plan.attackerStrikes >= target.hp,
    defenderKills: plan.defenderDamage > 0 && plan.defenderDamage * plan.defenderStrikes >= attacker.hp,
    canCounter: plan.canCounter, shielded: plan.shielded,
    triangle: triangle > 0 ? 'advantage' : triangle < 0 ? 'disadvantage' : 'neutral',
  };
}

function gainXp(state, unit, amount) {
  if (!unit || unit.faction !== 'player' || !state.units.includes(unit)) return;
  if (unit.level >= 20) {
    unit.xp = Math.min(99, unit.xp + amount);
    return;
  }
  unit.xp += amount;
  while (unit.xp >= 100 && unit.level < 20) {
    unit.xp -= 100;
    unit.level += 1;
    const cls = CLASS_DEFS[unit.cls];
    const growth = (cls && cls.growth) || ZERO_GROWTH;
    unit.maxHp += growth.hp;
    unit.hp = Math.min(unit.maxHp, unit.hp + growth.hp);
    unit.atk += growth.atk;
    unit.def += growth.def;
    unit.spd += growth.spd;
    unit.res += growth.res;
    addEvent(state, { type: 'levelup', unitId: unit.id, name: unit.name, x: unit.x, y: unit.y, level: unit.level });
    addLog(state, '✦ ' + unit.name + ' 升到了 ' + unit.level + ' 级');
  }
  if (unit.level >= 20) unit.xp = Math.min(99, unit.xp);
}

function killUnit(state, unit) {
  const index = state.units.indexOf(unit);
  if (index >= 0) state.units.splice(index, 1);
  unit.hp = 0;
  addEvent(state, { type: 'death', unitId: unit.id, name: unit.name, faction: unit.faction, x: unit.x, y: unit.y, cls: unit.cls, boss: unit.boss === true, lord: unit.lord === true, weapon: unit.weapon, rosterId: unit.rosterId || null });
  if (unit.faction === 'player') {
    state.fallen.push(clone(unit));
    state.morale = clampMorale(state.morale - 10);
    addLog(state, '⚔ ' + unit.name + ' 阵亡');
    if (unit.lord) loseGame(state, unit.name + ' 战死，全军无主');
    else if (!state.units.some(function (u) { return u.faction === 'player'; })) loseGame(state, '全军覆没');
  } else {
    state.morale = clampMorale(state.morale + (unit.boss ? 8 : unit.pillar ? 3 : 5));
    if (unit.pillar) {
      addLog(state, '命柱崩毁');
      if (!state.units.some(function (u) { return u.faction === 'enemy' && u.pillar; })) {
        addEvent(state, { type: 'shieldBreak' });
        addLog(state, '龙气护盾破碎！');
      }
    }
    if (unit.boss) addLog(state, '⚔ ' + unit.name + ' 倒下了');
  }
}

function resolveDuel(state, unit, target) {
  const rounds = [];
  const challengerStartHp = unit.hp;
  const bossStartHp = target.hp;
  let challengerHp = unit.hp;
  let bossHp = target.hp;
  target.dueled = true;
  const challengerPos = { x: unit.x, y: unit.y };
  const bossPos = { x: target.x, y: target.y };
  let winner = null;
  for (let round = 0; round < 8; round++) {
    const hitOnBoss = strikeDamage(state, unit, target, challengerPos, bossPos);
    bossHp = Math.max(0, bossHp - hitOnBoss);
    rounds.push({ side: 'challenger', damage: hitOnBoss, challengerHp: challengerHp, bossHp: bossHp });
    if (bossHp <= 0) { winner = 'challenger'; break; }
    const hitOnChallenger = strikeDamage(state, target, unit, bossPos, challengerPos);
    challengerHp = Math.max(0, challengerHp - hitOnChallenger);
    rounds.push({ side: 'boss', damage: hitOnChallenger, challengerHp: challengerHp, bossHp: bossHp });
    if (challengerHp <= 0) { winner = 'boss'; break; }
  }
  if (!winner) {
    const challengerRatio = challengerHp / unit.maxHp;
    const bossRatio = bossHp / target.maxHp;
    winner = challengerRatio >= bossRatio ? 'challenger' : 'boss';
  }
  unit.hp = Math.max(0, challengerHp);
  target.hp = Math.max(0, bossHp);
  addEvent(state, {
    type: 'duel',
    challengerId: unit.id, challengerName: unit.name, challengerTitle: unit.title || '', challengerClass: unit.cls,
    bossId: target.id, bossName: target.name, bossTitle: target.title || '', bossClass: target.cls,
    challengerStartHp: challengerStartHp, challengerMaxHp: unit.maxHp,
    bossStartHp: bossStartHp, bossMaxHp: target.maxHp,
    challengerHp: unit.hp, bossHp: target.hp,
    rounds: rounds, winner: winner,
    challengerX: challengerPos.x, challengerY: challengerPos.y, bossX: bossPos.x, bossY: bossPos.y,
  });
  addLog(state, '⚔ 单挑！' + unit.name + ' 对 ' + target.name);
  unit.acted = true;
  unit.moved = true;
  if (winner === 'challenger') {
    state.morale = clampMorale(state.morale + 15);
    addLog(state, '⚔ ' + unit.name + ' 胜出，' + target.name + ' 败退');
    const index = state.units.indexOf(target);
    if (index >= 0) state.units.splice(index, 1);
    target.hp = 0;
    addEvent(state, { type: 'death', unitId: target.id, name: target.name, faction: 'enemy', x: target.x, y: target.y, cls: target.cls, boss: true, lord: false, weapon: target.weapon, rosterId: target.rosterId || null });
    if (unit.hp < 1) unit.hp = 1;
    gainXp(state, unit, 40);
    checkVictory(state);
  } else {
    state.morale = clampMorale(state.morale - 8);
    addLog(state, '⚔ ' + unit.name + ' 败退，' + target.name + ' 胜出');
    if (unit.hp < 1) unit.hp = 1;
    const index = state.units.indexOf(unit);
    if (index >= 0) state.units.splice(index, 1);
    state.retreated = state.retreated || [];
    state.retreated.push(clone(unit));
    addEvent(state, { type: 'retreat', unitId: unit.id, name: unit.name, faction: 'player', x: unit.x, y: unit.y, cls: unit.cls });
    if (!state.units.some(function (u) { return u.faction === 'player'; })) loseGame(state, '全军覆没');
    checkVictory(state);
  }
  return winner;
}

function resolveAttack(state, attacker, defender, plan) {
  let attackerDealt = 0;
  let defenderDealt = 0;
  for (const side of plan.order) {
    if (!state.units.includes(attacker) || !state.units.includes(defender)) break;
    if (side === 'attacker') {
      if (plan.attackerDamage <= 0) {
        addEvent(state, { type: 'shield', attackerId: attacker.id, targetId: defender.id, x: defender.x, y: defender.y });
        addLog(state, '龙气护盾挡下了 ' + attacker.name + ' 的攻击');
        continue;
      }
      defender.hp -= plan.attackerDamage;
      attackerDealt += plan.attackerDamage;
      addEvent(state, { type: 'attack', side: 'attacker', attackerId: attacker.id, targetId: defender.id, x: defender.x, y: defender.y, damage: plan.attackerDamage, hp: Math.max(0, defender.hp), attackerName: attacker.name, attackerCls: attacker.cls, attackerFaction: attacker.faction, attackerWeapon: attacker.weapon, attackerBoss: attacker.boss === true, attackerLord: attacker.lord === true, attackerX: attacker.x, attackerY: attacker.y, targetName: defender.name, targetCls: defender.cls, targetFaction: defender.faction, targetBoss: defender.boss === true, targetWeapon: defender.weapon, targetLord: defender.lord === true });
      addLog(state, attacker.name + ' 对 ' + defender.name + ' 造成 ' + plan.attackerDamage + ' 点伤害');
      if (defender.hp <= 0) {
        defender.hp = 0;
        killUnit(state, defender);
        break;
      }
    } else {
      if (plan.defenderDamage <= 0) continue;
      attacker.hp -= plan.defenderDamage;
      defenderDealt += plan.defenderDamage;
      addEvent(state, { type: 'attack', side: 'defender', attackerId: defender.id, targetId: attacker.id, x: attacker.x, y: attacker.y, damage: plan.defenderDamage, hp: Math.max(0, attacker.hp), attackerName: defender.name, attackerCls: defender.cls, attackerFaction: defender.faction, attackerWeapon: defender.weapon, attackerBoss: defender.boss === true, attackerLord: defender.lord === true, attackerX: defender.x, attackerY: defender.y, targetName: attacker.name, targetCls: attacker.cls, targetFaction: attacker.faction, targetBoss: attacker.boss === true, targetWeapon: attacker.weapon, targetLord: attacker.lord === true });
      addLog(state, defender.name + ' 反击 ' + attacker.name + '，造成 ' + plan.defenderDamage + ' 点伤害');
      if (attacker.hp <= 0) {
        attacker.hp = 0;
        killUnit(state, attacker);
        break;
      }
    }
  }
  const attackerAlive = state.units.includes(attacker);
  const defenderAlive = state.units.includes(defender);
  if (attackerAlive && attacker.faction === 'player' && attackerDealt > 0) gainXp(state, attacker, defenderAlive ? 6 : 28);
  if (defenderAlive && defender.faction === 'player' && defenderDealt > 0) gainXp(state, defender, attackerAlive ? 6 : 28);
  checkVictory(state);
}

function attackUnit(state, attacker, target) {
  const plan = combatPlanAt(state, attacker, target, { x: attacker.x, y: attacker.y }, { x: target.x, y: target.y });
  resolveAttack(state, attacker, target, plan);
  if (state.units.includes(attacker)) {
    attacker.acted = true;
    attacker.moved = true;
  }
}

function commitCampaign(state) {
  const camp = clone(state.campaign);
  camp.cleared[state.chapterIndex] = true;
  camp.completed = camp.cleared.every(function (done) { return done === true; });
  function record(unit, dead) {
    if (!unit || !unit.rosterId) return;
    const entry = camp.roster[unit.rosterId];
    if (!entry) return;
    entry.level = unit.level;
    entry.xp = unit.xp;
    if (dead) {
      if (!camp.restMode) entry.fallen = true;
    } else {
      entry.fallen = false;
    }
  }
  for (const unit of state.units) if (unit.faction === 'player') record(unit, false);
  for (const unit of state.fallen) record(unit, true);
  for (const unit of state.retreated || []) record(unit, false);
  camp.supports = clone(state.supports);
  state.campaign = camp;
}

function checkVictory(state) {
  if (state.over || state.phase === 'won' || state.phase === 'lost') return;
  const chapter = CHAPTERS[state.chapterIndex];
  const objective = chapter.objective;
  const enemies = state.units.filter(function (unit) { return unit.faction === 'enemy'; });
  if (objective.type === 'eliminate') {
    if (!enemies.length) winGame(state);
    return;
  }
  if (objective.type === 'boss') {
    if (!enemies.some(function (unit) { return unit.key === objective.bossKey; })) winGame(state);
    return;
  }
  if (objective.type === 'survive') {
    if (!enemies.length) winGame(state);
  }
}

function winGame(state) {
  if (state.over) return;
  state.phase = 'won';
  state.over = true;
  commitCampaign(state);
  addEvent(state, { type: 'win' });
  addLog(state, '✦ 战斗胜利');
}

function loseGame(state, reason) {
  if (state.over) return;
  state.phase = 'lost';
  state.over = true;
  state.reason = reason || '战败';
  addEvent(state, { type: 'lose' });
  addLog(state, '✖ 战败：' + state.reason);
}

function accrueSupports(state) {
  const players = state.units.filter(function (unit) { return unit.faction === 'player' && unit.rosterId; });
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i];
      const b = players[j];
      if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 3) continue;
      const key = supportKey(a.rosterId, b.rosterId);
      state.supports[key] = Math.min(60, (state.supports[key] || 0) + 1);
    }
  }
}

function enemyAct(state, unit) {
  const players = state.units.filter(function (u) { return u.faction === 'player'; });
  if (!players.length) return;
  const reach = reachableTiles(state, unit);
  let best = null;
  for (const tile of reach) {
    for (const target of players) {
      if (!canAttackFrom(unit, tile.x, tile.y, target.x, target.y)) continue;
      const plan = combatPlanAt(state, unit, target, { x: tile.x, y: tile.y }, { x: target.x, y: target.y });
      if (plan.attackerDamage <= 0) continue;
      const dealt = Math.min(target.hp, plan.attackerDamage * plan.attackerStrikes);
      let score = dealt * 10;
      if (dealt >= target.hp) score += 80;
      if (target.lord) score += 18;
      const taken = Math.min(unit.hp, plan.defenderDamage * plan.defenderStrikes);
      score -= taken * 2;
      const tileDef = terrainAt(state, tile.x, tile.y);
      if (tileDef) score += tileDef.def * 2;
      if (!best || score > best.score) best = { tile: tile, target: target, score: score };
    }
  }
  if (best && best.score > 0) {
    if (best.tile.x !== unit.x || best.tile.y !== unit.y) moveUnit(state, unit, best.tile.x, best.tile.y);
    attackUnit(state, unit, best.target);
    return;
  }
  let nearest = null;
  for (const tile of reach) {
    let distance = 999;
    for (const target of players) {
      const d = Math.abs(target.x - tile.x) + Math.abs(target.y - tile.y);
      if (d < distance) distance = d;
    }
    const tileDef = terrainAt(state, tile.x, tile.y);
    const score = -distance * 10 + (tileDef ? tileDef.def : 0);
    if (!nearest || score > nearest.score) nearest = { tile: tile, score: score };
  }
  if (nearest && (nearest.tile.x !== unit.x || nearest.tile.y !== unit.y)) moveUnit(state, unit, nearest.tile.x, nearest.tile.y);
  unit.acted = true;
}

function runEnemyPhase(state) {
  state.phase = 'enemy';
  addEvent(state, { type: 'turn', side: 'enemy', turn: state.turn });
  addLog(state, '—— 敌军行动 ——');
  const actors = state.units.filter(function (unit) { return unit.faction === 'enemy'; });
  for (const actor of actors) {
    if (state.phase !== 'enemy') break;
    if (!state.units.includes(actor)) continue;
    if (actor.structure || actor.weapon === 'none') continue;
    enemyAct(state, actor);
  }
  if (state.over) return;
  const chapter = CHAPTERS[state.chapterIndex];
  if (chapter.objective.type === 'survive' && state.turn >= chapter.objective.turns) {
    winGame(state);
    return;
  }
  state.turn += 1;
  state.phase = 'player';
  for (const unit of state.units) {
    if (unit.faction === 'player') {
      unit.moved = false;
      unit.acted = false;
    }
  }
  addEvent(state, { type: 'turn', side: 'player', turn: state.turn });
  addLog(state, '第 ' + state.turn + ' 回合 · 我方行动');
}

export function chapterProgress(state) {
  const chapter = CHAPTERS[state.chapterIndex];
  const objective = chapter.objective;
  const enemies = state.units.filter(function (unit) { return unit.faction === 'enemy'; });
  const pillars = enemies.filter(function (unit) { return unit.pillar === true; });
  if (objective.type === 'eliminate') {
    return { type: objective.type, text: objective.text, remaining: enemies.length, total: chapter.enemies.length, detail: '剩余敌军 ' + enemies.length };
  }
  if (objective.type === 'boss') {
    const boss = enemies.find(function (unit) { return unit.key === objective.bossKey; }) || null;
    let detail = boss ? ('目标：' + boss.name) : '目标已击败';
    if (objective.bossKey === 'dragon') detail = '命柱 ' + pillars.length + '/3' + (pillars.length ? ' · 龙气护盾' : ' · 护盾已破');
    return { type: objective.type, text: objective.text, remaining: enemies.length, total: chapter.enemies.length, bossAlive: !!boss, pillars: pillars.length, shield: shieldActive(state), detail: detail };
  }
  if (objective.type === 'survive') {
    return { type: objective.type, text: objective.text, turn: state.turn, turns: objective.turns, remaining: Math.max(0, objective.turns - state.turn + 1), detail: '坚守至第 ' + objective.turns + ' 回合结束' };
  }
  return { type: objective.type, text: objective.text, detail: '' };
}

export function setup(ctx, players) {
  return startChapterState(createCampaign(), 0);
}

export function validateAction(state, playerId, action, ctx) {
  if (!state || !action || typeof action !== 'object') return false;
  if (action.type === 'startChapter') {
    if (!Number.isInteger(action.chapter) || action.chapter < 0 || action.chapter >= CHAPTERS.length) return false;
    const campaign = normalizeCampaign(action.campaign || state.campaign);
    return action.chapter <= unlockedChapterLimit(campaign);
  }
  if (action.type === 'advance') return state.phase === 'won' && state.chapterIndex < CHAPTERS.length - 1;
  if (state.phase !== 'player') return false;
  if (playerId !== 'player-1') return false;
  if (action.type === 'endTurn') return true;
  const unit = state.units.find(function (u) { return u.id === action.unitId && u.faction === 'player'; });
  if (!unit || unit.acted) return false;
  if (action.type === 'wait') return true;
  if (action.type === 'move') {
    if (unit.moved) return false;
    if (!Number.isInteger(action.x) || !Number.isInteger(action.y)) return false;
    if (action.x === unit.x && action.y === unit.y) return false;
    return reachableTiles(state, unit).some(function (t) { return t.x === action.x && t.y === action.y; });
  }
  if (action.type === 'attack') {
    const target = state.units.find(function (u) { return u.id === action.targetId && u.faction === 'enemy'; });
    return !!target && canAttackFrom(unit, unit.x, unit.y, target.x, target.y);
  }
  if (action.type === 'heal') {
    if (!(unit.heal > 0)) return false;
    const target = state.units.find(function (u) { return u.id === action.targetId && u.faction === 'player' && u.id !== unit.id; });
    if (!target || target.hp >= target.maxHp) return false;
    return Math.abs(target.x - unit.x) + Math.abs(target.y - unit.y) === 1;
  }
  if (action.type === 'duel') {
    const target = duelTargetFor(state, unit);
    return !!target && target.id === action.targetId;
  }
  return false;
}

export function applyAction(state, playerId, action, ctx) {
  if (!state || !action || typeof action !== 'object') return state;
  if (action.type === 'tick') {
    if (state.phase === 'won' || state.phase === 'lost') return state;
    state.idleTicks = (state.idleTicks || 0) + 1;
    if (state.idleTicks >= IDLE_LOSS_TICKS) {
      state.idleTicks = 0;
      loseGame(state, '军心涣散，错失战机');
    }
    return state;
  }
  if (action.type === 'startChapter') {
    const campaign = normalizeCampaign(action.campaign || state.campaign);
    let index = Number.isInteger(action.chapter) ? action.chapter : 0;
    index = Math.max(0, Math.min(CHAPTERS.length - 1, index));
    return startChapterState(campaign, index);
  }
  if (action.type === 'advance') {
    if (state.phase === 'won' && state.chapterIndex < CHAPTERS.length - 1) return startChapterState(state.campaign, state.chapterIndex + 1);
    return state;
  }
  if (state.phase !== 'player') return state;
  state.events = [];
  state.idleTicks = 0;
  if (action.type === 'endTurn') {
    accrueSupports(state);
    runEnemyPhase(state);
    return state;
  }
  const unit = state.units.find(function (u) { return u.id === action.unitId && u.faction === 'player'; });
  if (!unit || unit.acted) return state;
  if (action.type === 'move') {
    if (unit.moved) return state;
    const tx = action.x;
    const ty = action.y;
    if (!Number.isInteger(tx) || !Number.isInteger(ty)) return state;
    if (tx === unit.x && ty === unit.y) return state;
    const allowed = reachableTiles(state, unit).some(function (t) { return t.x === tx && t.y === ty; });
    if (!allowed) return state;
    moveUnit(state, unit, tx, ty);
    return state;
  }
  if (action.type === 'attack') {
    const target = state.units.find(function (u) { return u.id === action.targetId && u.faction === 'enemy'; });
    if (!target) return state;
    if (!canAttackFrom(unit, unit.x, unit.y, target.x, target.y)) return state;
    attackUnit(state, unit, target);
    return state;
  }
  if (action.type === 'heal') {
    if (!(unit.heal > 0)) return state;
    const target = state.units.find(function (u) { return u.id === action.targetId && u.faction === 'player' && u.id !== unit.id; });
    if (!target || target.hp >= target.maxHp) return state;
    if (Math.abs(target.x - unit.x) + Math.abs(target.y - unit.y) !== 1) return state;
    const amount = Math.min(healAmount(unit), target.maxHp - target.hp);
    target.hp += amount;
    unit.acted = true;
    unit.moved = true;
    addEvent(state, { type: 'heal', unitId: unit.id, targetId: target.id, x: target.x, y: target.y, amount: amount, unitX: unit.x, unitY: unit.y, unitCls: unit.cls, unitFaction: unit.faction, targetName: target.name });
    addLog(state, unit.name + ' 为 ' + target.name + ' 恢复 ' + amount + ' 点生命');
    gainXp(state, unit, 10);
    return state;
  }
  if (action.type === 'duel') {
    const target = duelTargetFor(state, unit);
    if (!target || target.id !== action.targetId) return state;
    resolveDuel(state, unit, target);
    return state;
  }
  if (action.type === 'wait') {
    unit.acted = true;
    unit.moved = true;
    return state;
  }
  return state;
}

export function isGameOver(state, ctx) {
  if (state.phase === 'won') return { over: true, winners: ['player-1'] };
  if (state.phase === 'lost') return { over: true, winners: [] };
  return { over: false };
}

export function viewFor(state, playerId, ctx) {
  return clone(state);
}

export function summarize(state) {
  const chapter = CHAPTERS[state.chapterIndex];
  return {
    chapterIndex: state.chapterIndex,
    chapter: chapter.name,
    turn: state.turn,
    phase: state.phase,
    over: state.over === true,
    result: state.phase === 'won' ? 'win' : state.phase === 'lost' ? 'loss' : null,
    morale: state.morale,
    units: state.units.filter(function (u) { return u.faction === 'player'; }).map(function (u) { return { id: u.id, name: u.name, x: u.x, y: u.y, hp: u.hp, maxHp: u.maxHp, level: u.level, acted: u.acted, moved: u.moved }; }),
    enemies: state.units.filter(function (u) { return u.faction === 'enemy'; }).map(function (u) { return { id: u.id, name: u.name, x: u.x, y: u.y, hp: u.hp, boss: u.boss === true, pillar: u.pillar === true }; }),
    fallen: state.fallen.map(function (u) { return u.name; }),
    cleared: state.campaign.cleared.slice(),
    supports: Object.keys(state.supports).length,
    objective: chapterProgress(state),
    log: state.log.slice(-3),
  };
}

function autoThreat(state, unit, x, y, skipId) {
  let total = 0;
  const terrain = terrainAt(state, x, y);
  const tileDef = terrain ? terrain.def : 0;
  for (const enemy of state.units) {
    if (enemy.faction !== 'enemy' || enemy.structure || enemy.weapon === 'none') continue;
    if (skipId && enemy.id === skipId) continue;
    const distance = Math.abs(enemy.x - x) + Math.abs(enemy.y - y);
    if (distance > enemy.move + enemy.rangeMax) continue;
    let power = enemy.atk + triangleBonus(enemy.weapon, unit.weapon);
    if (enemy.weapon === 'bow' && unit.cavalry) power += 3;
    let guard;
    if (enemy.magic) guard = unit.res;
    else guard = unit.def + tileDef;
    let damage = Math.max(1, Math.floor(power - guard));
    if (enemy.spd >= unit.spd + 4) damage *= 2;
    total += damage;
  }
  return total;
}

function autoAttackScore(state, unit, tile, target) {
  const plan = combatPlanAt(state, unit, target, { x: tile.x, y: tile.y }, { x: target.x, y: target.y });
  if (plan.attackerDamage <= 0) return null;
  const totalOut = plan.attackerDamage * plan.attackerStrikes;
  const kills = totalOut >= target.hp;
  let counters = 0;
  if (plan.canCounter) {
    if (plan.attackerDamage >= target.hp) counters = 0;
    else if (plan.attackerStrikes >= 2 && plan.attackerDamage * 2 >= target.hp) counters = Math.min(1, plan.defenderStrikes);
    else counters = plan.defenderStrikes;
  }
  const taken = plan.defenderDamage * counters;
  const remaining = unit.hp - taken;
  if (remaining <= 0) return null;
  const exposure = autoThreat(state, unit, tile.x, tile.y, kills ? target.id : null);
  if (unit.lord && exposure > remaining * 0.35) return null;
  if (!unit.lord && exposure > remaining * 0.8) return null;
  const terrain = terrainAt(state, tile.x, tile.y);
  let value = kills ? 120 + target.hp * 2 + (target.boss ? 60 : 0) + (target.pillar ? 40 : 0) : plan.attackerDamage * plan.attackerStrikes * 10;
  value -= taken * 2;
  value -= exposure * (unit.lord ? 3 : 1.5);
  value += (terrain ? terrain.def : 0) * 3;
  value += supportBonus(state, unit, tile) * 3;
  value -= Math.abs(tile.x - unit.x) + Math.abs(tile.y - unit.y);
  return { tile: tile, target: target, score: value, kills: kills };
}

function autoNearestDistance(state, unit, x, y) {
  let best = 999;
  for (const enemy of state.units) {
    if (enemy.faction !== 'enemy' || enemy.structure) continue;
    const d = Math.abs(enemy.x - x) + Math.abs(enemy.y - y);
    if (d < best) best = d;
  }
  return best;
}

function autoMoveScore(state, unit, tile) {
  const terrain = terrainAt(state, tile.x, tile.y);
  const threat = autoThreat(state, unit, tile.x, tile.y, 0);
  const distance = autoNearestDistance(state, unit, tile.x, tile.y);
  let nearestAlly = 999;
  for (const other of state.units) {
    if (other.faction !== 'player' || other.id === unit.id) continue;
    const d = Math.abs(other.x - tile.x) + Math.abs(other.y - tile.y);
    if (d < nearestAlly) nearestAlly = d;
  }
  const guard = unit.lord || unit.hp <= unit.maxHp * 0.5;
  if (guard) return -threat * 5 + distance * 2 + (terrain ? terrain.def : 0) * 2 + (nearestAlly <= 3 ? 4 : -20);
  return -distance * 10 - threat * 2.5 + (terrain ? terrain.def : 0) * 2 + (nearestAlly <= 3 ? 6 : 0);
}

function autoAttackChoice(state, unit, ax, ay) {
  let best = null;
  for (const target of state.units) {
    if (target.faction === unit.faction) continue;
    if (!canAttackFrom(unit, ax, ay, target.x, target.y)) continue;
    const choice = autoAttackScore(state, unit, { x: ax, y: ay }, target);
    if (!choice) continue;
    if (!best || choice.score > best.score) best = choice;
  }
  return best;
}

function planAutoActions(state, unit) {
  const actions = [];
  if (unit.acted) return actions;
  if (unit.heal > 0) {
    const heals = healableTargets(state, unit);
    if (heals.length) {
      heals.sort(function (a, b) { return (a.hp / a.maxHp) - (b.hp / b.maxHp); });
      actions.push({ type: 'heal', unitId: unit.id, targetId: heals[0].id });
      return actions;
    }
    if (!unit.moved) {
      const healReach = reachableTiles(state, unit);
      let bestHeal = null;
      for (const tile of healReach) {
        if (tile.x === unit.x && tile.y === unit.y) continue;
        for (const ally of state.units) {
          if (ally.faction !== 'player' || ally.id === unit.id || ally.hp >= ally.maxHp) continue;
          if (Math.abs(ally.x - tile.x) + Math.abs(ally.y - tile.y) !== 1) continue;
          const threat = autoThreat(state, unit, tile.x, tile.y, 0);
          if (threat > unit.maxHp * 0.3) continue;
          const terrain = terrainAt(state, tile.x, tile.y);
          const score = (1 - ally.hp / ally.maxHp) * 100 - threat * 2 + (terrain ? terrain.def : 0) * 2;
          if (!bestHeal || score > bestHeal.score) bestHeal = { tile: tile, target: ally, score: score };
        }
      }
      if (bestHeal) {
        actions.push({ type: 'move', unitId: unit.id, x: bestHeal.tile.x, y: bestHeal.tile.y });
        actions.push({ type: 'heal', unitId: unit.id, targetId: bestHeal.target.id });
        return actions;
      }
    }
  }
  const reach = reachableTiles(state, unit);
  let bestAttack = null;
  if (!unit.moved) {
    for (const tile of reach) {
      for (const target of state.units) {
        if (target.faction === unit.faction) continue;
        if (!canAttackFrom(unit, tile.x, tile.y, target.x, target.y)) continue;
        const choice = autoAttackScore(state, unit, tile, target);
        if (!choice) continue;
        if (!bestAttack || choice.score > bestAttack.score) bestAttack = choice;
      }
    }
  } else {
    bestAttack = autoAttackChoice(state, unit, unit.x, unit.y);
  }
  if (bestAttack && bestAttack.score > 0) {
    if (bestAttack.tile.x !== unit.x || bestAttack.tile.y !== unit.y) actions.push({ type: 'move', unitId: unit.id, x: bestAttack.tile.x, y: bestAttack.tile.y });
    actions.push({ type: 'attack', unitId: unit.id, targetId: bestAttack.target.id });
    return actions;
  }
  if (!unit.moved) {
    const currentThreat = autoThreat(state, unit, unit.x, unit.y, 0);
    const stay = autoMoveScore(state, unit, { x: unit.x, y: unit.y });
    let bestMove = null;
    for (const tile of reach) {
      if (tile.x === unit.x && tile.y === unit.y) continue;
      const limit = unit.hp * (unit.lord ? 0.2 : 0.4);
      const threat = autoThreat(state, unit, tile.x, tile.y, 0);
      if (threat > limit && threat >= currentThreat) continue;
      const score = autoMoveScore(state, unit, tile);
      if (score > stay + 0.5 && (!bestMove || score > bestMove.score)) bestMove = { tile: tile, score: score };
    }
    if (bestMove) {
      actions.push({ type: 'move', unitId: unit.id, x: bestMove.tile.x, y: bestMove.tile.y });
      return actions;
    }
  }
  actions.push({ type: 'wait', unitId: unit.id });
  return actions;
}

export function autoPlanActions(state, unitId) {
  const unit = unitById(state, unitId);
  if (!unit || unit.faction !== 'player' || unit.acted) return [];
  return planAutoActions(state, unit);
}

export function referenceRoute(index) {
  if (index !== 0) return [];
  const ctx = { tick: 0, now: 0, random: function () { return 0.5; } };
  let s = setup(ctx, ['player-1']);
  const route = [];
  let tick = 1;
  let guard = 0;
  while (!isGameOver(s, ctx).over && guard < 200 && route.length < 990) {
    guard += 1;
    const acting = s.units.filter(function (u) { return u.faction === 'player' && !u.acted; }).map(function (u) { return u.id; });
    for (const id of acting) {
      if (isGameOver(s, ctx).over) break;
      let unit = s.units.find(function (u) { return u.id === id; });
      if (!unit || unit.acted) continue;
      const planned = planAutoActions(s, unit);
      for (const action of planned) {
        if (isGameOver(s, ctx).over) break;
        if (!validateAction(s, 'player-1', action, ctx)) continue;
        s = applyAction(s, 'player-1', action, ctx);
        route.push({ fromTick: tick, toTick: tick, action: action });
        tick += 1;
      }
      unit = s.units.find(function (u) { return u.id === id; });
      if (unit && !unit.acted && !isGameOver(s, ctx).over) {
        const wait = { type: 'wait', unitId: id };
        if (validateAction(s, 'player-1', wait, ctx)) {
          s = applyAction(s, 'player-1', wait, ctx);
          route.push({ fromTick: tick, toTick: tick, action: wait });
          tick += 1;
        }
      }
      if (route.length >= 990) break;
    }
    if (isGameOver(s, ctx).over) break;
    const end = { type: 'endTurn' };
    if (!validateAction(s, 'player-1', end, ctx)) break;
    s = applyAction(s, 'player-1', end, ctx);
    route.push({ fromTick: tick, toTick: tick, action: end });
    tick += 1;
  }
  return route;
}

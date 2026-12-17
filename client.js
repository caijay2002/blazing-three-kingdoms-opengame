import * as Logic from './logic.js';
import { TILE, drawTitle, drawBattle, drawUnitPortrait } from './src/art.js';
import { createAudioEngine } from './src/audio.js';

const PLAYER_ID = 'player-1';
const SAVE_KEY = 'blazing-three-kingdoms-save-v1';
const WINDOW_NAME_PREFIX = 'blazing-three-kingdoms-save-v1:';
const TITLE_W = 640;
const TITLE_H = 360;

function $(id) { return document.getElementById(id); }

const dom = {
  game: $('game'), stage: $('stage'), board: $('board'),
  chapterNumber: $('chapter-number'), chapterName: $('chapter-name'), chapterSubtitle: $('chapter-subtitle'),
  turnLabel: $('turn-label'), phaseLabel: $('phase-label'), moraleFill: $('morale-fill'), moraleValue: $('morale-value'),
  btnHelp: $('btn-help'), btnSound: $('btn-sound'), btnMenu: $('btn-menu'),
  objectiveText: $('objective-text'), objectiveDetail: $('objective-detail'),
  unitEmpty: $('unit-empty'), unitCard: $('unit-card'), unitPortrait: $('unit-portrait'),
  unitName: $('unit-name'), unitTitle: $('unit-title'), unitClass: $('unit-class'), unitWeapon: $('unit-weapon'), unitLevel: $('unit-level'),
  unitHpFill: $('unit-hp-fill'), unitHp: $('unit-hp'), unitXpFill: $('unit-xp-fill'), unitXp: $('unit-xp'), unitXpRow: $('unit-xp-row'),
  unitStats: $('unit-stats'), unitSupport: $('unit-support'), unitForecast: $('unit-forecast'),
  terrainInfo: $('terrain-info'), logList: $('log-list'),
  btnDuel: $('btn-duel'), btnConfirm: $('btn-confirm'), btnWait: $('btn-wait'), btnCancel: $('btn-cancel'), btnEnd: $('btn-end'),
  hintbar: $('hintbar'), banner: $('banner'), toast: $('toast'), duelLayer: $('duel-layer'), screen: $('screen'),
};

const g = dom.board ? dom.board.getContext('2d') : null;
const audio = createAudioEngine();

const ui = {
  mode: 'title',
  screen: 'title',
  helpReturn: 'title',
  hydrated: false,
  soundOn: true,
  hostPaused: false,
  campaign: Logic.createCampaign(),
  state: null,
  chapterIndex: 0,
  chapterCampaign: null,
  battleActive: false,
  selectedId: null,
  previewTargetId: null,
  portraitKey: null,
  cursor: { x: 0, y: 0 },
  reachable: [],
  attackTargets: [],
  healTargets: [],
  effects: [],
  busyUntil: 0,
  resultTimer: null,
  endTurnArmedAt: 0,
  resetArmedAt: 0,
  hookTick: 0,
  fps: 60,
  frameCount: 0,
  lastFpsAt: performance.now(),
  logicCtx: { tick: 0, now: 0, random: function () { return Math.random(); } },
};

function unlockAudio() {
  try { audio.unlock(); } catch (error) {}
}

function sdkLifecycle(name) {
  try {
    const sdk = window.OpenDesignGameSDK;
    const target = sdk && sdk.lifecycle;
    if (target && typeof target[name] === 'function') target[name]();
  } catch (error) {}
}

function applyHostAudio(enabled) {
  const next = enabled !== false;
  if (next === ui.soundOn) {
    try { audio.setEnabled(next); } catch (error) {}
    return;
  }
  ui.soundOn = next;
  try { audio.setEnabled(next); } catch (error) {}
  updateSoundUI();
}

function initSdk() {
  const sdk = window.OpenDesignGameSDK;
  if (!sdk) return;
  try {
    if (typeof sdk.init === 'function') Promise.resolve(sdk.init()).catch(function () {});
  } catch (error) {}
  try {
    if (sdk.platform && typeof sdk.platform.onAudioChange === 'function') {
      sdk.platform.onAudioChange(function (enabled) { applyHostAudio(enabled); });
    }
    if (sdk.platform && typeof sdk.platform.onPauseChange === 'function') {
      sdk.platform.onPauseChange(function (paused) {
        ui.hostPaused = !!paused;
        try { audio.pause(ui.hostPaused || document.hidden); } catch (error) {}
      });
    }
  } catch (error) {}
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      sdkLifecycle('firstFrameReady');
      sdkLifecycle('ready');
    });
  });
}

function wait(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

function isSavePayload(value) {
  return !!value && typeof value === 'object' && !!value.campaign && typeof value.campaign === 'object';
}

async function readSave() {
  const sdk = window.OpenDesignGameSDK;
  if (sdk && sdk.storage && typeof sdk.storage.getJson === 'function') {
    try {
      const value = await Promise.race([
        Promise.resolve(sdk.storage.getJson(SAVE_KEY, null)),
        wait(1200).then(function () { return null; }),
      ]);
      if (isSavePayload(value)) return value;
    } catch (error) {}
  }
  try {
    const raw = window.localStorage ? window.localStorage.getItem(SAVE_KEY) : null;
    if (raw) {
      const value = JSON.parse(raw);
      if (isSavePayload(value)) return value;
    }
  } catch (error) {}
  try {
    const named = typeof window.name === 'string' ? window.name : '';
    if (named.indexOf(WINDOW_NAME_PREFIX) === 0) {
      const value = JSON.parse(named.slice(WINDOW_NAME_PREFIX.length));
      if (isSavePayload(value)) return value;
    }
  } catch (error) {}
  return null;
}

function persistSave() {
  const payload = { campaign: ui.campaign, soundOn: ui.soundOn };
  try {
    const sdk = window.OpenDesignGameSDK;
    if (sdk && sdk.storage && typeof sdk.storage.setJson === 'function') {
      Promise.resolve(sdk.storage.setJson(SAVE_KEY, payload)).catch(function () {});
    }
  } catch (error) {}
  try {
    if (window.localStorage) window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch (error) {}
  try {
    // Studio's sandboxed preview uses an in-memory SDK storage provider; the named window survives a reload in the same tab.
    window.name = WINDOW_NAME_PREFIX + JSON.stringify(payload);
  } catch (error) {}
}

async function hydrate() {
  let saved = null;
  try { saved = await readSave(); } catch (error) {}
  if (saved && typeof saved === 'object') {
    try {
      if (saved.campaign) ui.campaign = Logic.normalizeCampaign(saved.campaign);
      if (saved.soundOn === false) ui.soundOn = false;
    } catch (error) {}
  }
  ui.hydrated = true;
  if (ui.soundOn === false) { try { audio.setEnabled(false); } catch (error) {} }
  if (ui.mode === 'title' && ui.screen === 'title') renderTitle();
  updateSoundUI();
}

function updateSoundUI() {
  if (dom.btnSound) {
    dom.btnSound.classList.toggle('off', !ui.soundOn);
    dom.btnSound.setAttribute('aria-pressed', ui.soundOn ? 'true' : 'false');
    dom.btnSound.textContent = ui.soundOn ? '音' : '静';
  }
  const titleToggle = $('toggle-sound-title');
  if (titleToggle) {
    titleToggle.classList.toggle('on', ui.soundOn);
    titleToggle.classList.toggle('off', !ui.soundOn);
    titleToggle.setAttribute('aria-pressed', ui.soundOn ? 'true' : 'false');
    titleToggle.innerHTML = '音效 <span>' + (ui.soundOn ? '开' : '关') + '</span>';
  }
  const menuSound = $('btn-menu-sound');
  if (menuSound) {
    menuSound.classList.toggle('on', ui.soundOn);
    menuSound.setAttribute('aria-pressed', ui.soundOn ? 'true' : 'false');
    menuSound.textContent = '音效 ' + (ui.soundOn ? '开' : '关');
  }
}

function toggleSound() {
  unlockAudio();
  const next = !ui.soundOn;
  ui.soundOn = next;
  try { audio.setEnabled(next); } catch (error) {}
  persistSave();
  updateSoundUI();
  if (next) try { audio.sfx('click'); } catch (error) {}
}

function showBanner(text, tone) {
  if (!dom.banner) return;
  dom.banner.textContent = text;
  dom.banner.className = 'banner' + (tone ? ' ' + tone : '');
  dom.banner.hidden = false;
  dom.banner.style.animation = 'none';
  void dom.banner.offsetWidth;
  dom.banner.style.animation = '';
  if (showBanner.timer) clearTimeout(showBanner.timer);
  showBanner.timer = setTimeout(function () { dom.banner.hidden = true; }, 1500);
}

function showToast(text, duration) {
  if (!dom.toast) return;
  dom.toast.textContent = text;
  dom.toast.hidden = false;
  dom.toast.classList.remove('fade');
  void dom.toast.offsetWidth;
  dom.toast.classList.add('fade');
  if (showToast.timer) clearTimeout(showToast.timer);
  showToast.timer = setTimeout(function () { dom.toast.hidden = true; }, duration || 2200);
}

function fitCanvas() {
  if (!dom.stage || !dom.board) return;
  const stage = dom.stage;
  const board = dom.board;
  if (!stage.clientWidth || !stage.clientHeight) return;
  const pad = 12;
  const availableW = Math.max(1, stage.clientWidth - pad * 2);
  const availableH = Math.max(1, stage.clientHeight - pad * 2);
  const ratio = board.width / board.height;
  let width = availableW;
  let height = width / ratio;
  if (height > availableH) {
    height = availableH;
    width = height * ratio;
  }
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) return;
  board.style.width = Math.floor(width) + 'px';
  board.style.height = Math.floor(height) + 'px';
}

function nextChapterIndex() {
  for (let i = 0; i < Logic.CHAPTERS.length; i++) {
    if (Logic.isChapterUnlocked(ui.campaign, i) && !ui.campaign.cleared[i]) return i;
  }
  return Math.min(Logic.unlockedChapterLimit(ui.campaign), Logic.CHAPTERS.length - 1);
}

function chapterStatus(index) {
  if (ui.campaign.cleared[index]) return '已通关';
  return index === nextChapterIndex() ? '可出征' : '可重玩';
}

function renderTitle() {
  if (!dom.screen) return;
  ui.screen = 'title';
  ui.mode = 'title';
  dom.game.dataset.mode = 'title';
  dom.screen.className = 'screen title-mode';
  dom.screen.hidden = false;
  const clearedCount = ui.campaign.cleared.filter(function (value) { return value === true; }).length;
  const nextIndex = nextChapterIndex();
  let startLabel = '开始出征';
  if (!ui.hydrated) startLabel = '载入中…';
  else if (clearedCount > 0) startLabel = ui.campaign.completed ? '重温终章' : '继续征程';
  const restMode = ui.campaign.restMode === true;
  const cards = Logic.CHAPTERS.map(function (chapter, index) {
    const unlocked = Logic.isChapterUnlocked(ui.campaign, index);
    const cleared = ui.campaign.cleared[index] === true;
    const status = cleared ? '已通关' : (unlocked ? chapterStatus(index) : '未解锁');
    const joiners = Object.keys(Logic.ROSTER).filter(function (id) { return Logic.ROSTER[id].unlockAt === index; }).map(function (id) { return Logic.ROSTER[id].name; });
    const joinLabel = index === 0 ? '初始武将 · ' + joiners.join('、') : (joiners.length ? '新同伴 · ' + joiners.join('、') : '');
    return '<button class="chapter-card ' + (cleared ? 'cleared' : unlocked ? 'open' : 'locked') + '" type="button" data-chapter="' + index + '"' + (unlocked && ui.hydrated ? '' : ' disabled') + '>'
      + '<span class="cc-top"><span class="cc-number">' + chapter.number + '</span><span class="cc-status">' + status + '</span></span>'
      + '<strong class="cc-name">' + chapter.name + '</strong>'
      + '<span class="cc-sub">' + chapter.subtitle + '</span>'
      + '<span class="cc-obj">' + chapter.objective.text + '</span>'
      + (joinLabel ? '<span class="cc-new">' + joinLabel + '</span>' : '')
      + '</button>';
  }).join('');
  dom.screen.innerHTML = ''
    + '<div class="title-screen">'
    +   '<div class="title-copy">'
    +     '<p class="kicker">汉末风云 · 方格战棋</p>'
    +     '<h1 class="title-logo">烈火<span>三国</span></h1>'
    +     '<p class="title-tag">「当天命可以被斩断，你还愿意相信人吗？」</p>'
    +     '<p class="title-desc">传国玉玺封着一条黄龙，也封着百年的乱世。带刘备、关羽、张飞走过黄巾、汜水、虎牢与洛阳。</p>'
    +     '<div class="title-actions">'
    +       '<button id="start" class="btn primary large" type="button"' + (ui.hydrated ? '' : ' disabled') + '>' + startLabel + '</button>'
    +       '<button id="btn-help-title" class="btn ghost" type="button">玩法与操作</button>'
    +     '</div>'
    +     '<div class="title-toggles">'
    +       '<button id="toggle-rest" class="toggle ' + (restMode ? 'on' : 'off') + '" type="button" aria-pressed="' + (restMode ? 'true' : 'false') + '">休养模式 <span>' + (restMode ? '开' : '关') + '</span></button>'
    +       '<button id="toggle-sound-title" class="toggle ' + (ui.soundOn ? 'on' : 'off') + '" type="button" aria-pressed="' + (ui.soundOn ? 'true' : 'false') + '">音效 <span>' + (ui.soundOn ? '开' : '关') + '</span></button>'
    +       '<button id="btn-newgame" class="text-btn" type="button">' + (ui.resetArmedAt && performance.now() - ui.resetArmedAt < 3000 ? '再次点击确认重置' : '重置进度') + '</button>'
    +     '</div>'
    +     '<p class="title-note">' + (clearedCount > 0 ? '已通关 ' + clearedCount + ' / ' + Logic.CHAPTERS.length + ' 章' : '初次出征 · 序章即为教学') + ' · ' + (restMode ? '休养模式：战败武将战后归队' : '永久死亡：阵亡武将永久离队') + (ui.campaign.completed ? ' · 已见终章' : '') + '</p>'
    +   '</div>'
    +   '<div class="chapter-select">'
    +     '<div class="chapter-select-label">战役 · CAMPAIGN</div>'
    +     '<div class="chapter-grid">' + cards + '</div>'
    +   '</div>'
    + '</div>';

  const startButton = $('start');
  if (startButton) startButton.addEventListener('click', function () {
    unlockAudio();
    if (!ui.hydrated) return;
    try { audio.sfx('click'); } catch (error) {}
    startNextChapter();
  });
  const helpButton = $('btn-help-title');
  if (helpButton) helpButton.addEventListener('click', function () { unlockAudio(); openHelp('title'); });
  const restButton = $('toggle-rest');
  if (restButton) restButton.addEventListener('click', function () {
    unlockAudio();
    if (!ui.hydrated) return;
    ui.campaign.restMode = !(ui.campaign.restMode === true);
    persistSave();
    try { audio.sfx('click'); } catch (error) {}
    renderTitle();
  });
  const titleSound = $('toggle-sound-title');
  if (titleSound) titleSound.addEventListener('click', toggleSound);
  const newGameButton = $('btn-newgame');
  if (newGameButton) newGameButton.addEventListener('click', function () {
    unlockAudio();
    if (!ui.hydrated) return;
    const now = performance.now();
    if (ui.resetArmedAt && now - ui.resetArmedAt < 3000) {
      ui.resetArmedAt = 0;
      ui.campaign = Logic.createCampaign();
      persistSave();
      try { audio.sfx('click'); } catch (error) {}
      renderTitle();
    } else {
      ui.resetArmedAt = now;
      newGameButton.textContent = '再次点击确认重置';
      showToast('再次点击「确认重置」以清空战役进度', 2600);
    }
  });
  const chapterButtons = dom.screen.querySelectorAll('.chapter-card');
  for (let i = 0; i < chapterButtons.length; i++) {
    chapterButtons[i].addEventListener('click', function (event) {
      const button = event.currentTarget;
      if (!button || button.disabled) return;
      unlockAudio();
      const index = Number(button.dataset.chapter);
      try { audio.sfx('click'); } catch (error) {}
      startChapter(index);
    });
  }
}

function renderHelp() {
  ui.screen = 'help';
  dom.screen.className = 'screen battle-overlay';
  dom.screen.hidden = false;
  dom.screen.innerHTML = ''
    + '<div class="panel help-panel">'
    +   '<div class="help-head"><span class="kicker">兵法</span><h2>玩法与操作</h2></div>'
    +   '<div class="help-grid">'
    +     '<section><h3>武器三角</h3><p><b>枪</b> 克 <b>剑</b>，<b>剑</b> 克 <b>戟</b>，<b>戟</b> 克 <b>枪</b>。克制 +2 伤害，被克 -1。弓对骑兵 +3，不受三角克制。</p></section>'
    +     '<section><h3>谋略三角</h3><p><b>火计</b> 克 <b>王道</b>，<b>王道</b> 克 <b>妖术</b>，<b>妖术</b> 克 <b>火计</b>。谋略伤害看双方的法抗，并忽略地形防御。</p></section>'
    +     '<section><h3>地形</h3><p>平原/驰道消耗 1；林地消耗 2，防御 +1；丘陵消耗 2，防御 +1 且高地攻击 +1；山地消耗 3，防御 +2，骑兵不可进入；河流通行需走桥；城邑 +2，关隘 +3；城墙不可通行。</p></section>'
    +     '<section><h3>行动</h3><p>点选我方武将 → 点蓝色格移动；红格为可攻击目标，绿格为可治疗友军。再次点击目标（或按 Enter / 点「出击」）确认。每名武将每回合可移动一次并攻击/治疗/待机一次。</p></section>'
    +     '<section><h3>单挑</h3><p>我方非主公武将体力不低于一半，且与体力不高于一半、未受龙气护盾保护、未单挑过的敌军主将相邻时，按钮栏出现「单挑」（或按 R）。双方轮流交手，败者重伤退场：胜者士气 +15，获胜的我方武将额外获得 40 经验。主公不参与单挑。</p></section>'
    +     '<section><h3>士气与羁绊</h3><p>击破敌将提升士气，失去友军则士气下降，士气改变我方伤害。同名将相邻三格内并肩作战会累积羁绊（C/B/A，义结可至 S），提升攻击伤害。</p></section>'
    +     '<section><h3>经验与永久死亡</h3><p>击破敌军获得经验，满 100 升级。默认阵亡武将永久离队；开启「休养模式」后，战败武将在战后归队。主公刘备阵亡则立即战败。</p></section>'
    +     '<section><h3>操作</h3><p>方向键/WASD 移动光标，Enter/空格确认，Tab 选择下一名可行动武将，E 结束回合，Esc 取消，M 静音，H 规则。鼠标与触屏可直接点选棋盘和按钮。</p></section>'
    +     '<section><h3>兵种</h3><p>剑士、戟兵、枪兵、轻骑、弓手、谋士（火计/妖术）、医者（王道）。医者可移动后贴身治疗；弓手射程 2，近身无法反击。</p></section>'
    +   '</div>'
    +   '<div class="screen-actions"><button id="btn-help-back" class="btn primary" type="button">返回</button></div>'
    + '</div>';
  const back = $('btn-help-back');
  if (back) back.addEventListener('click', function () { unlockAudio(); try { audio.sfx('click'); } catch (error) {} closeHelp(); });
}

function openHelp(returnTo) {
  ui.helpReturn = returnTo || (ui.mode === 'title' ? 'title' : 'battle');
  renderHelp();
}

function closeHelp() {
  if (ui.helpReturn === 'menu') {
    ui.screen = 'menu';
    renderMenu();
  } else if (ui.helpReturn === 'title' || ui.mode === 'title') {
    renderTitle();
  } else {
    ui.screen = null;
    dom.screen.hidden = true;
    updateHud();
  }
}

function renderMenu() {
  if (ui.mode !== 'battle' || !ui.state) return;
  ui.screen = 'menu';
  dom.screen.className = 'screen battle-overlay';
  dom.screen.hidden = false;
  const chapter = Logic.CHAPTERS[ui.chapterIndex];
  dom.screen.innerHTML = ''
    + '<div class="panel menu-panel">'
    +   '<div class="menu-head"><span class="kicker">' + chapter.number + '</span><h2>' + chapter.name + '</h2><p class="muted">' + chapter.objective.text + '</p></div>'
    +   '<div class="menu-actions">'
    +     '<button id="btn-resume" class="btn primary" type="button">继续作战</button>'
    +     '<button id="btn-menu-sound" class="btn' + (ui.soundOn ? ' on' : ' off') + '" type="button" aria-pressed="' + (ui.soundOn ? 'true' : 'false') + '">音效 ' + (ui.soundOn ? '开' : '关') + '</button>'
    +     '<button id="btn-menu-help" class="btn" type="button">玩法与操作</button>'
    +     '<button id="btn-menu-restart" class="btn" type="button">重新开始本章</button>'
    +     '<button id="btn-menu-title" class="btn" type="button">返回标题</button>'
    +   '</div>'
    + '</div>';
  const resume = $('btn-resume');
  if (resume) resume.addEventListener('click', function () { unlockAudio(); ui.screen = null; dom.screen.hidden = true; updateHud(); });
  const sound = $('btn-menu-sound');
  if (sound) sound.addEventListener('click', toggleSound);
  const help = $('btn-menu-help');
  if (help) help.addEventListener('click', function () { unlockAudio(); openHelp('menu'); });
  const restart = $('btn-menu-restart');
  if (restart) restart.addEventListener('click', function () {
    unlockAudio();
    try { audio.sfx('click'); } catch (error) {}
    startChapter(ui.chapterIndex);
  });
  const title = $('btn-menu-title');
  if (title) title.addEventListener('click', function () {
    unlockAudio();
    try { audio.sfx('click'); } catch (error) {}
    sdkLifecycle('gameplayStop');
    showTitle();
  });
}

function openMenu() {
  if (ui.mode !== 'battle' || !ui.state) return;
  unlockAudio();
  try { audio.sfx('click'); } catch (error) {}
  renderMenu();
}

function showTitle() {
  ui.mode = 'title';
  ui.screen = 'title';
  ui.battleActive = false;
  ui.state = null;
  ui.chapterCampaign = null;
  ui.selectedId = null;
  ui.previewTargetId = null;
  ui.reachable = [];
  ui.attackTargets = [];
  ui.healTargets = [];
  ui.effects = [];
  ui.busyUntil = 0;
  ui.endTurnArmedAt = 0;
  hideDuelLayer();
  if (ui.resultTimer) {
    clearTimeout(ui.resultTimer);
    ui.resultTimer = null;
  }
  dom.game.dataset.mode = 'title';
  if (dom.board.width !== TITLE_W || dom.board.height !== TITLE_H) {
    dom.board.width = TITLE_W;
    dom.board.height = TITLE_H;
  }
  fitCanvas();
  try { audio.setScene('title'); } catch (error) {}
  updateSoundUI();
  renderTitle();
}

function startNextChapter() {
  if (!ui.hydrated) return false;
  return startChapter(nextChapterIndex());
}

function startChapter(index, options) {
  const opts = options || {};
  if (!Number.isInteger(index) || index < 0 || index >= Logic.CHAPTERS.length) return false;
  const campaign = Logic.normalizeCampaign(opts.campaign || ui.campaign);
  if (!Logic.isChapterUnlocked(campaign, index)) return false;
  if (!g) return false;
  unlockAudio();
  ui.chapterIndex = index;
  ui.chapterCampaign = Logic.normalizeCampaign(campaign);
  let state = Logic.setup(ui.logicCtx, [PLAYER_ID]);
  state = Logic.applyAction(state, PLAYER_ID, { type: 'startChapter', chapter: index, campaign: campaign }, ui.logicCtx);
  ui.state = state;
  ui.campaign = Logic.normalizeCampaign(state.campaign);
  ui.mode = 'battle';
  ui.screen = null;
  ui.battleActive = true;
  ui.selectedId = null;
  ui.previewTargetId = null;
  ui.reachable = [];
  ui.attackTargets = [];
  ui.healTargets = [];
  ui.effects = [];
  ui.busyUntil = 0;
  ui.endTurnArmedAt = 0;
  if (ui.resultTimer) {
    clearTimeout(ui.resultTimer);
    ui.resultTimer = null;
  }
  hideDuelLayer();
  dom.screen.hidden = true;
  dom.game.dataset.mode = 'battle';
  const lord = state.units.find(function (unit) { return unit.faction === 'player' && unit.lord; }) || state.units.find(function (unit) { return unit.faction === 'player'; });
  ui.cursor = { x: lord ? lord.x : 0, y: lord ? lord.y : 0 };
  dom.board.width = state.map[0].length * TILE;
  dom.board.height = state.map.length * TILE;
  fitCanvas();
  refreshSelection();
  updateHud();
  ui.hookTick++;
  try { audio.setScene(index >= 2 ? 'boss' : 'battle'); } catch (error) {}
  sdkLifecycle('gameplayStart');
  const chapter = Logic.CHAPTERS[index];
  showToast('战役目标：' + chapter.objective.text, 2800);
  return true;
}

function currentPhase() {
  if (!ui.hydrated) return 'loading';
  if (ui.mode === 'title') return 'ready';
  if (ui.screen === 'victory' || ui.screen === 'ending') return 'win';
  if (ui.screen === 'defeat') return 'loss';
  return 'playing';
}

function getHookState() {
  const state = ui.state;
  let lord = null;
  if (state) lord = state.units.find(function (unit) { return unit.faction === 'player' && unit.lord; }) || state.units.find(function (unit) { return unit.faction === 'player'; }) || null;
  return {
    selfId: PLAYER_ID,
    players: { 'player-1': { connected: true, x: lord ? lord.x : 0, y: lord ? lord.y : 0, z: 0 } },
    phase: currentPhase(),
    result: null,
    chapter: state ? state.chapterIndex : ui.chapterIndex,
    turn: state ? state.turn : 0,
    tick: ui.hookTick,
  };
}

function runSelfTests() {
  const out = {};
  const ctx = { tick: 0, now: 0, random: function () { return 0.5; } };
  function test(name, fn) {
    try {
      const value = fn();
      if (value && typeof value === 'object' && typeof value.pass === 'boolean') out[name] = value;
      else out[name] = { pass: false, detail: 'Test returned no verdict' };
    } catch (error) {
      out[name] = { pass: false, detail: String((error && error.message) || error) };
    }
  }
  test('weapon-triangle', function () {
    const ok = Logic.triangleBonus('lance', 'sword') === 2
      && Logic.triangleBonus('sword', 'axe') === 2
      && Logic.triangleBonus('axe', 'lance') === 2
      && Logic.triangleBonus('sword', 'lance') === -1
      && Logic.triangleBonus('fire', 'kingway') === 2
      && Logic.triangleBonus('kingway', 'hex') === 2
      && Logic.triangleBonus('hex', 'fire') === 2;
    return { pass: ok, detail: '枪克剑、剑克戟、戟克枪；火计克王道、王道克妖术、妖术克火计' };
  });
  test('terrain-and-move', function () {
    const state = Logic.setup(ctx, [PLAYER_ID]);
    const unit = state.units.find(function (u) { return u.id === 'zhangfei'; });
    const reach = Logic.reachableTiles(state, unit);
    const water = reach.some(function (tile) { return state.map[tile.y][tile.x] === '~'; });
    const dest = reach.find(function (tile) { return tile.x !== unit.x || tile.y !== unit.y; });
    let moved = false;
    if (dest) {
      const action = { type: 'move', unitId: unit.id, x: dest.x, y: dest.y };
      if (Logic.validateAction(state, PLAYER_ID, action, ctx)) {
        Logic.applyAction(state, PLAYER_ID, action, ctx);
        const after = Logic.unitById(state, unit.id);
        moved = !!after && after.x === dest.x && after.y === dest.y && after.moved === true;
      }
    }
    return { pass: !water && !!dest && moved, detail: '水路不可达；移动后可再次攻击或待机' };
  });
  test('boss-shield', function () {
    const camp = Logic.createCampaign();
    camp.cleared = [true, true, true, false];
    let state = Logic.setup(ctx, [PLAYER_ID]);
    state = Logic.applyAction(state, PLAYER_ID, { type: 'startChapter', chapter: 3, campaign: camp }, ctx);
    const archer = state.units.find(function (u) { return u.id === 'huangzhong'; });
    const dragon = state.units.find(function (u) { return u.key === 'dragon'; });
    const before = Logic.forecast(state, archer.id, dragon.id);
    state.units = state.units.filter(function (u) { return !u.pillar; });
    const after = Logic.forecast(state, archer.id, dragon.id);
    const ok = !!before && before.shielded === true && before.attackerDamage === 0
      && !!after && after.shielded === false && after.attackerDamage > 0;
    return { pass: ok, detail: '命柱未破时黄龙伤害为 0；三柱尽毁后护盾消失' };
  });
  test('heal-action', function () {
    const camp = Logic.createCampaign();
    camp.cleared = [true, true, true, false];
    let state = Logic.setup(ctx, [PLAYER_ID]);
    state = Logic.applyAction(state, PLAYER_ID, { type: 'startChapter', chapter: 3, campaign: camp }, ctx);
    const healer = state.units.find(function (u) { return u.id === 'huatuo'; });
    const ally = state.units.find(function (u) { return u.faction === 'player' && u.id !== 'huatuo' && Math.abs(u.x - healer.x) + Math.abs(u.y - healer.y) === 1; });
    if (!healer || !ally) return { pass: false, detail: '缺少华佗或相邻友军' };
    ally.hp = Math.max(1, ally.maxHp - 10);
    const before = ally.hp;
    const action = { type: 'heal', unitId: healer.id, targetId: ally.id };
    const valid = Logic.validateAction(state, PLAYER_ID, action, ctx);
    if (valid) Logic.applyAction(state, PLAYER_ID, action, ctx);
    const after = Logic.unitById(state, ally.id);
    return { pass: valid && !!after && after.hp > before && healer.acted === true, detail: before + ' → ' + (after ? after.hp : '?') };
  });
  test('duel-finisher', function () {
    const camp = Logic.createCampaign();
    camp.cleared = [true, true, true, false];
    let state = Logic.setup(ctx, [PLAYER_ID]);
    state = Logic.applyAction(state, PLAYER_ID, { type: 'startChapter', chapter: 3, campaign: camp }, ctx);
    state.units = state.units.filter(function (u) { return !u.pillar; });
    const dragon = state.units.find(function (u) { return u.key === 'dragon'; });
    const challenger = state.units.find(function (u) { return u.id === 'zhangfei'; });
    if (!dragon || !challenger) return { pass: false, detail: '缺少挑战者或黄龙' };
    dragon.hp = 20;
    challenger.x = 9;
    challenger.y = 3;
    challenger.hp = challenger.maxHp;
    const action = { type: 'duel', unitId: challenger.id, targetId: dragon.id };
    const valid = Logic.validateAction(state, PLAYER_ID, action, ctx);
    if (valid) Logic.applyAction(state, PLAYER_ID, action, ctx);
    const over = Logic.isGameOver(state, ctx);
    const event = state.events.find(function (e) { return e.type === 'duel'; });
    return {
      pass: valid && !!event && event.winner === 'challenger' && over.over === true && over.winners.indexOf(PLAYER_ID) >= 0,
      detail: valid && event ? '张飞单挑击破黄龙，终章通关' : '单挑条件未满足',
    };
  });
  test('reference-route-win', function () {
    const route = Logic.referenceRoute(0);
    let state = Logic.setup(ctx, [PLAYER_ID]);
    for (const step of route) {
      if (Logic.validateAction(state, PLAYER_ID, step.action, ctx)) state = Logic.applyAction(state, PLAYER_ID, step.action, ctx);
    }
    const over = Logic.isGameOver(state, ctx);
    return { pass: over.over === true && Array.isArray(over.winners) && over.winners.indexOf(PLAYER_ID) >= 0, detail: route.length + ' 步 · 第 ' + state.turn + ' 回合' };
  });
  test('idle-timeout', function () {
    let state = Logic.setup(ctx, [PLAYER_ID]);
    let over = Logic.isGameOver(state, ctx);
    let tick = 0;
    for (tick = 1; tick <= 2400 && !over.over; tick++) {
      state = Logic.applyAction(state, null, { type: 'tick' }, ctx);
      over = Logic.isGameOver(state, ctx);
    }
    return { pass: over.over === true && Array.isArray(over.winners) && over.winners.length === 0, detail: '挂机至 ' + tick + ' 刻后判负' };
  });
  return out;
}

function sendAction(action) {
  if (!action || typeof action !== 'object') return false;
  if (action.type === 'start') return startNextChapter();
  if (action.type === 'startChapter') return startChapter(action.chapter, { campaign: action.campaign || ui.campaign });
  if (ui.mode !== 'battle' || !ui.state) return false;
  const ok = performAction(action, { animate: false });
  if (ok) {
    ui.selectedId = null;
    ui.previewTargetId = null;
    refreshSelection();
    updateHud();
    if (ui.state.over) showResultScreen();
  }
  return ok;
}

function selectedUnit() {
  if (!ui.state || !ui.selectedId) return null;
  return Logic.unitById(ui.state, ui.selectedId);
}

function refreshSelection() {
  const state = ui.state;
  if (!state || state.over) {
    ui.selectedId = null;
    ui.previewTargetId = null;
    ui.reachable = [];
    ui.attackTargets = [];
    ui.healTargets = [];
    return;
  }
  const unit = selectedUnit();
  if (!unit || unit.faction !== 'player' || unit.acted) {
    ui.selectedId = null;
    ui.previewTargetId = null;
    ui.reachable = [];
    ui.attackTargets = [];
    ui.healTargets = [];
    return;
  }
  ui.reachable = unit.moved ? [] : Logic.reachableTiles(state, unit);
  ui.attackTargets = Logic.attackableTargets(state, unit).map(function (target) { return target.id; });
  ui.healTargets = Logic.healableTargets(state, unit).map(function (target) { return target.id; });
  if (ui.previewTargetId) {
    const target = Logic.unitById(state, ui.previewTargetId);
    const allowed = target && (ui.attackTargets.indexOf(target.id) >= 0 || ui.healTargets.indexOf(target.id) >= 0);
    if (!allowed) ui.previewTargetId = null;
  }
}

function canInteract() {
  return ui.mode === 'battle' && ui.battleActive && !!ui.state && !ui.state.over && !ui.screen && !ui.hostPaused
    && ui.state.phase === 'player' && performance.now() >= ui.busyUntil;
}

function selectUnit(id) {
  if (!canInteract()) return;
  const unit = Logic.unitById(ui.state, id);
  if (!unit || unit.faction !== 'player' || unit.acted) return;
  ui.selectedId = unit.id;
  ui.previewTargetId = null;
  ui.endTurnArmedAt = 0;
  try { audio.sfx('select'); } catch (error) {}
  refreshSelection();
  updateHud();
}

function clearSelection() {
  ui.selectedId = null;
  ui.previewTargetId = null;
  refreshSelection();
  updateHud();
}

function confirmTarget() {
  if (!canInteract()) return;
  if (!ui.selectedId || !ui.previewTargetId) return;
  const unit = selectedUnit();
  const target = Logic.unitById(ui.state, ui.previewTargetId);
  if (!unit || !target) { ui.previewTargetId = null; updateHud(); return; }
  const action = target.faction === 'enemy'
    ? { type: 'attack', unitId: unit.id, targetId: target.id }
    : { type: 'heal', unitId: unit.id, targetId: target.id };
  const ok = performAction(action, { animate: true });
  if (ok) {
    ui.selectedId = null;
    ui.previewTargetId = null;
    refreshSelection();
    updateHud();
  }
}

function waitSelected() {
  if (!canInteract()) return;
  const unit = selectedUnit();
  if (!unit) return;
  const ok = performAction({ type: 'wait', unitId: unit.id }, { animate: true });
  if (ok) {
    ui.selectedId = null;
    ui.previewTargetId = null;
    refreshSelection();
    updateHud();
  }
}

function duelSelected() {
  if (!canInteract()) return;
  const unit = selectedUnit();
  if (!unit) return;
  const target = Logic.duelTargetFor(ui.state, unit);
  if (!target) return;
  const ok = performAction({ type: 'duel', unitId: unit.id, targetId: target.id }, { animate: true });
  if (ok) {
    ui.selectedId = null;
    ui.previewTargetId = null;
    refreshSelection();
    updateHud();
  }
}

function endTurnAttempt() {
  if (!canInteract()) return;
  const pending = ui.state.units.some(function (u) { return u.faction === 'player' && !u.acted; });
  const now = performance.now();
  if (pending && !(ui.endTurnArmedAt && now - ui.endTurnArmedAt < 2600)) {
    ui.endTurnArmedAt = now;
    showToast('仍有未行动的我军武将，再次点击结束回合', 2400);
    return;
  }
  ui.endTurnArmedAt = 0;
  performAction({ type: 'endTurn' }, { animate: true });
  ui.selectedId = null;
  ui.previewTargetId = null;
  refreshSelection();
  updateHud();
}

function setDuelBar(prefix, hp, maxHp) {
  const ratio = maxHp > 0 ? Math.max(0, Math.min(1, hp / maxHp)) : 0;
  const bar = document.getElementById(prefix + '-hp');
  const text = document.getElementById(prefix + '-hp-text');
  if (bar) bar.style.width = (ratio * 100) + '%';
  if (text) text.textContent = hp + ' / ' + maxHp;
}

function hideDuelLayer() {
  if (!dom.duelLayer) return;
  dom.duelLayer.hidden = true;
  dom.duelLayer.innerHTML = '';
}

function showDuelStart(ev) {
  const layer = dom.duelLayer;
  if (!layer) return;
  layer.hidden = false;
  layer.innerHTML = ''
    + '<p class="duel-kicker">单 挑</p>'
    + '<div class="duel-fighters">'
    +   '<div class="duel-fighter left">'
    +     '<span class="duel-role">我军</span>'
    +     '<strong>' + ev.challengerName + '</strong>'
    +     '<span class="duel-sub">' + (ev.challengerTitle || '武将') + '</span>'
    +     '<div class="meter hp duel-meter"><i id="duel-left-hp"></i></div>'
    +     '<span class="duel-hp" id="duel-left-hp-text"></span>'
    +   '</div>'
    +   '<div class="duel-vs">对</div>'
    +   '<div class="duel-fighter right">'
    +     '<span class="duel-role">敌将</span>'
    +     '<strong>' + ev.bossName + '</strong>'
    +     '<span class="duel-sub">' + (ev.bossTitle || '主将') + '</span>'
    +     '<div class="meter hp duel-meter"><i id="duel-right-hp"></i></div>'
    +     '<span class="duel-hp" id="duel-right-hp-text"></span>'
    +   '</div>'
    + '</div>'
    + '<div class="duel-log" id="duel-log"></div>'
    + '<div class="duel-result" id="duel-result"></div>';
  setDuelBar('duel-left', ev.challengerStartHp, ev.challengerMaxHp);
  setDuelBar('duel-right', ev.bossStartHp, ev.bossMaxHp);
  const log = document.getElementById('duel-log');
  if (log) {
    const intro = document.createElement('div');
    intro.className = 'duel-log-line';
    intro.textContent = '两军阵前，' + ev.challengerName + ' 与 ' + ev.bossName + ' 相对而立。';
    log.appendChild(intro);
  }
}

function showDuelRound(ev, round, index) {
  setDuelBar('duel-left', round.challengerHp, ev.challengerMaxHp);
  setDuelBar('duel-right', round.bossHp, ev.bossMaxHp);
  const log = document.getElementById('duel-log');
  if (!log) return;
  const line = document.createElement('div');
  line.className = 'duel-log-line ' + (round.side === 'challenger' ? 'left' : 'right');
  line.textContent = (index + 1) + '. ' + (round.side === 'challenger' ? ev.challengerName + ' 斩出' : ev.bossName + ' 反击') + ' ' + round.damage + ' 点伤害';
  log.appendChild(line);
  log.scrollTop = log.scrollHeight;
}

function showDuelResult(ev) {
  const result = document.getElementById('duel-result');
  if (!result) return;
  result.textContent = ev.winner === 'challenger' ? ev.challengerName + ' 胜！' : ev.bossName + ' 胜！';
  result.className = 'duel-result ' + (ev.winner === 'challenger' ? 'left' : 'right');
}

function scheduleEffects(events) {
  const now = performance.now();
  const list = events || [];
  ui.effects = [];
  if (!list.length) {
    ui.busyUntil = now;
    return;
  }
  let cursor = now;
  let delay = 0;
  for (const event of list) {
    let duration = 0;
    if (event.type === 'move') duration = 120 + (event.path ? event.path.length : 1) * 55;
    else if (event.type === 'attack') duration = 420;
    else if (event.type === 'heal') duration = 340;
    else if (event.type === 'death') duration = 320;
    else if (event.type === 'shield') duration = 260;
    else if (event.type === 'levelup') duration = 520;
    else if (event.type === 'duel') duration = 2200 + (event.rounds ? event.rounds.length : 0) * 330;
    if (event.type === 'turn') {
      const text = event.side === 'enemy' ? '敌军行动' : ('第 ' + event.turn + ' 回合 · 我方行动');
      setTimeout(function () { showBanner(text, event.side); }, delay);
    }
    if (event.type === 'shieldBreak') {
      setTimeout(function () { showToast('龙气护盾破碎！', 1600); }, delay);
    }
    if (event.type === 'duel') {
      const duelEvent = event;
      const rounds = Array.isArray(duelEvent.rounds) ? duelEvent.rounds : [];
      const at = delay;
      setTimeout(function () {
        showDuelStart(duelEvent);
        try { audio.sfx('duel'); } catch (error) {}
      }, at + 120);
      for (let i = 0; i < rounds.length; i++) {
        const round = rounds[i];
        const roundIndex = i;
        setTimeout(function () {
          showDuelRound(duelEvent, round, roundIndex);
          try { audio.sfx('attack'); } catch (error) {}
        }, at + 880 + i * 330);
      }
      setTimeout(function () { showDuelResult(duelEvent); }, at + 880 + rounds.length * 330 + 80);
      setTimeout(function () { hideDuelLayer(); }, at + duration - 140);
    }
    ui.effects.push({ ev: event, start: cursor, end: cursor + duration });
    let sound = null;
    if (event.type === 'move') sound = 'move';
    else if (event.type === 'attack') sound = 'attack';
    else if (event.type === 'heal') sound = 'heal';
    else if (event.type === 'death') sound = 'kill';
    else if (event.type === 'shield') sound = 'shield';
    else if (event.type === 'levelup') sound = 'levelup';
    else if (event.type === 'turn') sound = 'turn';
    if (sound) {
      const soundName = sound;
      const when = delay;
      setTimeout(function () { try { audio.sfx(soundName); } catch (error) {} }, when);
    }
    cursor += duration;
    delay += duration;
  }
  ui.busyUntil = cursor;
}

function performAction(action, options) {
  if (!ui.state || !ui.battleActive || ui.state.over) return false;
  if (!Logic.validateAction(ui.state, PLAYER_ID, action, ui.logicCtx)) return false;
  const animate = !options || options.animate !== false;
  ui.state = Logic.applyAction(ui.state, PLAYER_ID, action, ui.logicCtx);
  ui.hookTick++;
  ui.endTurnArmedAt = 0;
  const events = ui.state.events || [];
  if (animate) scheduleEffects(events);
  else {
    ui.effects = [];
    ui.busyUntil = 0;
  }
  if (action.type === 'endTurn' || action.type === 'attack' || action.type === 'heal' || action.type === 'wait' || action.type === 'duel') {
    ui.selectedId = null;
    ui.previewTargetId = null;
  }
  refreshSelection();
  updateHud();
  if (ui.state.over) {
    const delay = animate ? Math.max(0, ui.busyUntil - performance.now()) + 180 : 120;
    if (ui.resultTimer) clearTimeout(ui.resultTimer);
    ui.resultTimer = setTimeout(function () {
      ui.resultTimer = null;
      if (ui.state && ui.state.over) showResultScreen();
    }, delay);
  }
  return true;
}

function handleTileClick(x, y) {
  if (!canInteract()) return;
  if (!ui.state || x < 0 || y < 0 || y >= ui.state.map.length || x >= ui.state.map[0].length) return;
  ui.cursor = { x: x, y: y };
  const unit = Logic.unitAt(ui.state, x, y);
  const selected = selectedUnit();
  if (!selected) {
    if (unit && unit.faction === 'player' && !unit.acted) selectUnit(unit.id);
    else updateHud();
    return;
  }
  if (ui.previewTargetId) {
    const target = Logic.unitById(ui.state, ui.previewTargetId);
    if (target && target.x === x && target.y === y) { confirmTarget(); return; }
    ui.previewTargetId = null;
    updateHud();
  }
  if (unit && unit.id === selected.id) { clearSelection(); return; }
  if (!selected.moved && !unit && ui.reachable.some(function (tile) { return tile.x === x && tile.y === y; })) {
    const ok = performAction({ type: 'move', unitId: selected.id, x: x, y: y }, { animate: true });
    if (ok) {
      const moved = Logic.unitById(ui.state, selected.id);
      if (moved && !moved.acted && !ui.state.over) {
        const attacks = Logic.attackableTargets(ui.state, moved);
        const heals = moved.heal > 0 ? Logic.healableTargets(ui.state, moved) : [];
        const canDuel = !!Logic.duelTargetFor(ui.state, moved);
        if (attacks.length === 0 && heals.length === 0 && !canDuel) {
          const waitAction = { type: 'wait', unitId: moved.id };
          if (Logic.validateAction(ui.state, PLAYER_ID, waitAction, ui.logicCtx)) {
            ui.state = Logic.applyAction(ui.state, PLAYER_ID, waitAction, ui.logicCtx);
            ui.hookTick++;
          }
          ui.selectedId = null;
          ui.previewTargetId = null;
        } else {
          ui.selectedId = moved.id;
        }
      } else {
        ui.selectedId = null;
      }
      refreshSelection();
      updateHud();
    }
    return;
  }
  if (unit) {
    if (unit.faction === 'enemy' && ui.attackTargets.indexOf(unit.id) >= 0) {
      ui.previewTargetId = unit.id;
      try { audio.sfx('select'); } catch (error) {}
      updateHud();
      return;
    }
    if (unit.faction === 'player' && ui.healTargets.indexOf(unit.id) >= 0) {
      ui.previewTargetId = unit.id;
      try { audio.sfx('select'); } catch (error) {}
      updateHud();
      return;
    }
    if (unit.faction === 'player' && !unit.acted) { selectUnit(unit.id); return; }
    ui.selectedId = null;
    ui.previewTargetId = null;
    refreshSelection();
    updateHud();
    return;
  }
  ui.selectedId = null;
  ui.previewTargetId = null;
  refreshSelection();
  updateHud();
}

function moveCursor(dx, dy) {
  if (!ui.state || ui.mode !== 'battle') return;
  const maxX = ui.state.map[0].length - 1;
  const maxY = ui.state.map.length - 1;
  const nx = Math.max(0, Math.min(maxX, ui.cursor.x + dx));
  const ny = Math.max(0, Math.min(maxY, ui.cursor.y + dy));
  if (nx === ui.cursor.x && ny === ui.cursor.y) return;
  ui.cursor = { x: nx, y: ny };
  try { audio.sfx('cursor'); } catch (error) {}
  updateHud();
}

function cycleUnit(direction) {
  if (!canInteract() || !ui.state) return;
  const options = ui.state.units.filter(function (u) { return u.faction === 'player' && !u.acted; });
  if (!options.length) return;
  let index = options.findIndex(function (u) { return u.id === ui.selectedId; });
  if (index < 0) index = direction < 0 ? options.length - 1 : 0;
  else index = (index + direction + options.length) % options.length;
  const unit = options[index];
  ui.cursor = { x: unit.x, y: unit.y };
  selectUnit(unit.id);
}

function performTick() {
  if (!ui.state || !ui.battleActive || ui.mode !== 'battle' || ui.screen || ui.hostPaused || ui.state.over) return;
  if (ui.state.phase !== 'player') return;
  ui.state = Logic.applyAction(ui.state, null, { type: 'tick' }, ui.logicCtx);
  ui.hookTick++;
  if (ui.state.over) {
    refreshSelection();
    updateHud();
    showResultScreen();
  }
}

function updateHud() {
  const state = ui.state;
  if (!state) return;
  const chapter = Logic.CHAPTERS[state.chapterIndex];
  dom.chapterNumber.textContent = chapter.number;
  dom.chapterName.textContent = chapter.name;
  dom.chapterSubtitle.textContent = chapter.subtitle;
  dom.turnLabel.textContent = '第 ' + state.turn + ' 回合';
  dom.phaseLabel.textContent = state.phase === 'player' ? '我方行动' : state.phase === 'enemy' ? '敌方行动' : state.phase === 'won' ? '战斗胜利' : state.phase === 'lost' ? '战败' : '';
  dom.moraleFill.style.width = Math.max(0, Math.min(100, state.morale)) + '%';
  dom.moraleValue.textContent = String(state.morale);
  const progress = Logic.chapterProgress(state);
  dom.objectiveText.textContent = progress.text;
  dom.objectiveDetail.textContent = progress.detail || '';

  const selected = selectedUnit();
  const duelTarget = selected ? Logic.duelTargetFor(state, selected) : null;
  const cursorUnit = Logic.unitAt(state, ui.cursor.x, ui.cursor.y);
  const shown = selected || cursorUnit || null;
  if (!shown) {
    dom.unitEmpty.hidden = false;
    dom.unitCard.hidden = true;
  } else {
    dom.unitEmpty.hidden = true;
    dom.unitCard.hidden = false;
    if (dom.unitPortrait) {
      const portraitKey = [shown.id || shown.name, shown.cls, shown.faction, shown.boss ? 1 : 0, shown.pillar ? 1 : 0, shown.weapon].join('|');
      if (ui.portraitKey !== portraitKey) {
        ui.portraitKey = portraitKey;
        drawUnitPortrait(dom.unitPortrait.getContext('2d'), shown, dom.unitPortrait.width, ui.frameCount / 60);
      }
    }
    dom.unitName.textContent = shown.name;
    const titleText = shown.title || (shown.boss ? '敌将' : shown.pillar ? '命柱' : shown.structure ? '工事' : '');
    dom.unitTitle.textContent = titleText;
    const cls = Logic.CLASS_DEFS[shown.cls];
    dom.unitClass.textContent = cls ? cls.label : '';
    dom.unitWeapon.textContent = Logic.WEAPON_LABELS[shown.weapon] || '';
    const status = shown.faction === 'player' ? (shown.acted ? ' · 已行动' : shown.moved ? ' · 可行动' : ' · 待命') : '';
    dom.unitLevel.textContent = 'Lv ' + shown.level + status;
    const hpRatio = shown.maxHp > 0 ? Math.max(0, Math.min(1, shown.hp / shown.maxHp)) : 0;
    dom.unitHpFill.style.width = (hpRatio * 100) + '%';
    dom.unitHp.textContent = shown.hp + ' / ' + shown.maxHp;
    if (shown.faction === 'player') {
      dom.unitXpRow.style.display = '';
      const xp = Math.max(0, Math.min(100, shown.xp || 0));
      dom.unitXpFill.style.width = xp + '%';
      dom.unitXp.textContent = shown.level >= 20 ? 'MAX' : xp + ' / 100';
    } else {
      dom.unitXpRow.style.display = 'none';
    }
    const rangeText = shown.rangeMin === shown.rangeMax ? String(shown.rangeMin) : shown.rangeMin + '–' + shown.rangeMax;
    dom.unitStats.textContent = '攻击 ' + shown.atk + ' · 防御 ' + shown.def + ' · 速度 ' + shown.spd + ' · 法抗 ' + shown.res + ' · 移动 ' + shown.move + ' · 射程 ' + rangeText;
    if (shown.faction === 'player') {
      const partners = Logic.supportPartners(state, shown);
      if (!partners.length) dom.unitSupport.textContent = '羁绊 · 暂无';
      else dom.unitSupport.textContent = '羁绊 · ' + partners.slice(0, 4).map(function (p) { return p.name + ' ' + p.letter + (p.bonded ? '·义' : ''); }).join('  ');
    } else {
      dom.unitSupport.textContent = shown.pillar ? '命柱 · 击破全部命柱可破除龙气护盾' : (shown.boss ? '主将 · 击败即可结束战斗' : '敌军');
    }
    const target = ui.previewTargetId ? Logic.unitById(state, ui.previewTargetId) : null;
    if (selected && target && target.faction === 'enemy') {
      const f = Logic.forecast(state, selected.id, target.id);
      if (f) {
        const tri = f.triangle === 'advantage' ? '克制' : f.triangle === 'disadvantage' ? '被克' : '均势';
        let line = '攻击 ' + target.name + '：伤害 ' + f.attackerDamage + (f.attackerStrikes > 1 ? ' ×2' : '')
          + ' · 反击 ' + f.defenderDamage + (f.defenderStrikes > 1 ? ' ×2' : '');
        let flags = tri;
        if (f.shielded) flags += ' · 龙气护盾（无效）';
        if (f.attackerKills) flags += ' · 可击杀';
        if (f.defenderKills) flags += ' · 危险';
        dom.unitForecast.hidden = false;
        dom.unitForecast.textContent = line + '\n' + flags;
      } else {
        dom.unitForecast.hidden = true;
      }
    } else if (selected && target && target.faction === 'player') {
      const amount = Math.min(Logic.healAmount(selected), target.maxHp - target.hp);
      dom.unitForecast.hidden = false;
      dom.unitForecast.textContent = '治疗 ' + target.name + '：+' + amount + ' HP（' + target.hp + ' / ' + target.maxHp + ' → ' + (target.hp + amount) + '）';
    } else {
      dom.unitForecast.hidden = true;
      dom.unitForecast.textContent = '';
    }
  }

  const terrain = Logic.terrainAt(state, ui.cursor.x, ui.cursor.y);
  if (terrain) {
    let text = terrain.name + ' · 防御 +' + terrain.def;
    if (terrain.impassable) text += ' · 不可通行';
    else text += ' · 移动消耗 ' + terrain.cost;
    if (terrain.high) text += ' · 高地：攻击 +1';
    if (terrain.noCavalry) text += ' · 骑兵不可进入';
    dom.terrainInfo.textContent = text;
  } else {
    dom.terrainInfo.textContent = '';
  }

  const items = [];
  const logs = state.log.slice(-5);
  for (const line of logs) {
    const li = document.createElement('li');
    li.textContent = line;
    items.push(li);
  }
  dom.logList.replaceChildren.apply(dom.logList, items);

  const phaseReady = state.phase === 'player' && !state.over && ui.battleActive;
  const hasSelected = !!selected;
  dom.btnWait.disabled = !phaseReady || !hasSelected;
  dom.btnCancel.disabled = !hasSelected;
  dom.btnEnd.disabled = !phaseReady;
  const target = ui.previewTargetId ? Logic.unitById(state, ui.previewTargetId) : null;
  dom.btnConfirm.hidden = !(selected && target);
  if (selected && target) dom.btnConfirm.textContent = target.faction === 'enemy' ? '出击' : '治疗';
  if (dom.btnDuel) {
    dom.btnDuel.hidden = !(phaseReady && selected && duelTarget);
    dom.btnDuel.disabled = !(phaseReady && selected && duelTarget);
    if (selected && duelTarget) dom.btnDuel.textContent = '单挑 · ' + duelTarget.name;
  }

  let hint = '方向键/WASD 移动光标 · Enter 确认 · Tab 选将 · E 结束回合 · Esc 取消 · 鼠标/触屏可直接点选';
  if (selected && target) hint = '再次点击目标或按 Enter 确认 · Esc 取消';
  else if (selected) hint = '蓝色格移动 · 红色格攻击 · 绿色格治疗 · 「待机」结束该武将行动';
  if (selected && duelTarget) hint += ' · R 可单挑 ' + duelTarget.name;
  dom.hintbar.textContent = hint;
}

function showResultScreen() {
  if (!ui.state) return;
  if (ui.screen === 'victory' || ui.screen === 'defeat' || ui.screen === 'ending') return;
  ui.battleActive = false;
  ui.selectedId = null;
  ui.previewTargetId = null;
  ui.reachable = [];
  ui.attackTargets = [];
  ui.healTargets = [];
  ui.busyUntil = 0;
  ui.effects = [];
  hideDuelLayer();
  if (ui.resultTimer) {
    clearTimeout(ui.resultTimer);
    ui.resultTimer = null;
  }
  const won = ui.state.phase === 'won';
  if (won) {
    ui.campaign = Logic.normalizeCampaign(ui.state.campaign);
    persistSave();
    try { audio.setScene(null); audio.sfx('win'); } catch (error) {}
  } else {
    try { audio.setScene(null); audio.sfx('lose'); } catch (error) {}
  }
  sdkLifecycle('gameplayStop');
  ui.hookTick++;
  ui.screen = won ? 'victory' : 'defeat';
  renderResult(won);
  updateHud();
}

function renderResult(won) {
  const state = ui.state;
  if (!state) return;
  const chapter = Logic.CHAPTERS[state.chapterIndex];
  const fallen = state.fallen.map(function (u) { return u.name; });
  const retreated = (state.retreated || []).map(function (u) { return u.name; });
  const restMode = state.campaign ? state.campaign.restMode === true : ui.campaign.restMode === true;
  const survivors = state.units.filter(function (u) { return u.faction === 'player'; });
  const nextIndex = state.chapterIndex + 1;
  const nextHeroes = nextIndex < Logic.CHAPTERS.length
    ? Object.keys(Logic.ROSTER).filter(function (id) { return Logic.ROSTER[id].unlockAt === nextIndex; }).map(function (id) { return Logic.ROSTER[id].name; })
    : [];
  let actions = '';
  if (won) {
    if (nextIndex < Logic.CHAPTERS.length) actions += '<button id="btn-next" class="btn primary" type="button">下一章</button>';
    else actions += '<button id="btn-ending" class="btn primary" type="button">终章 · 抉择</button>';
    actions += '<button id="btn-to-title" class="btn" type="button">返回标题</button>';
  } else {
    actions += '<button id="btn-retry" class="btn primary" type="button">重整旗鼓</button>';
    actions += '<button id="btn-to-title" class="btn" type="button">返回标题</button>';
  }
  const fallenLabel = restMode ? '此战撤退' : '此战阵亡';
  dom.screen.className = 'screen battle-overlay';
  dom.screen.hidden = false;
  dom.screen.innerHTML = ''
    + '<div class="result-panel ' + (won ? 'win' : 'loss') + '">'
    +   '<p class="kicker">' + chapter.number + ' · ' + chapter.name + '</p>'
    +   '<h2 class="result-title">' + (won ? '战斗胜利' : '战斗失败') + '</h2>'
    +   '<p class="result-story">' + (won ? chapter.victory : (state.reason || '全军覆没')) + '</p>'
    +   '<div class="result-stats">'
    +     '<div><span>回合</span><strong>' + state.turn + '</strong></div>'
    +     '<div><span>存活</span><strong>' + survivors.map(function (u) { return u.name; }).join('、') + '</strong></div>'
    +     (fallen.length ? '<div><span>' + fallenLabel + '</span><strong>' + fallen.join('、') + '</strong></div>' : '')
    +     (retreated.length ? '<div><span>单挑退场</span><strong>' + retreated.join('、') + '</strong></div>' : '')
    +     (won && nextHeroes.length ? '<div><span>下章来投</span><strong>' + nextHeroes.join('、') + '</strong></div>' : '')
    +     (!won ? '<div><span>提示</span><strong>本战伤亡不计入名册，重整旗鼓可重新挑战。</strong></div>' : '')
    +   '</div>'
    +   '<div class="screen-actions">' + actions + '</div>'
    + '</div>';
  const next = $('btn-next');
  if (next) next.addEventListener('click', function () { unlockAudio(); try { audio.sfx('click'); } catch (error) {} startChapter(nextIndex, { campaign: ui.campaign }); });
  const ending = $('btn-ending');
  if (ending) ending.addEventListener('click', function () { unlockAudio(); try { audio.sfx('click'); } catch (error) {} renderEndingChoice(); });
  const title = $('btn-to-title');
  if (title) title.addEventListener('click', function () { unlockAudio(); try { audio.sfx('click'); } catch (error) {} showTitle(); });
  const retry = $('btn-retry');
  if (retry) retry.addEventListener('click', function () { unlockAudio(); try { audio.sfx('click'); } catch (error) {} startChapter(ui.chapterIndex, { campaign: ui.chapterCampaign || ui.campaign }); });
}

function renderEndingChoice() {
  if (!ui.state) return;
  ui.screen = 'ending';
  dom.screen.className = 'screen battle-overlay';
  dom.screen.hidden = false;
  dom.screen.innerHTML = ''
    + '<div class="panel ending-panel">'
    +   '<p class="kicker">终章 · 洛阳龙醒</p>'
    +   '<h2>天命在你手中</h2>'
    +   '<p class="muted">黄龙已伏，龙气尚未散尽。你愿意以哪一种回答，结束这个乱世？</p>'
    +   '<div class="ending-choices">'
    +     '<button class="ending-choice" type="button" data-ending="cut"><strong>斩断龙脉</strong><span>仁 · 人治</span><em>毁去玉玺，让天下回到人的手中。</em></button>'
    +     '<button class="ending-choice" type="button" data-ending="ride"><strong>驾驭龙气</strong><span>霸 · 驭龙</span><em>以龙气统一天下，独自承受它的侵蚀。</em></button>'
    +     '<button class="ending-choice" type="button" data-ending="inherit"><strong>承继血脉</strong><span>烈 · 承龙</span><em>以八柱之后的血脉，重新封印黄龙。</em></button>'
    +   '</div>'
    +   '<div class="screen-actions"><button id="btn-ending-back" class="btn" type="button">返回</button></div>'
    + '</div>';
  const back = $('btn-ending-back');
  if (back) back.addEventListener('click', function () { unlockAudio(); renderResult(true); });
  const choices = dom.screen.querySelectorAll('.ending-choice');
  for (let i = 0; i < choices.length; i++) {
    choices[i].addEventListener('click', function (event) { unlockAudio(); try { audio.sfx('click'); } catch (error) {} renderEpilogue(event.currentTarget.dataset.ending); });
  }
}

function renderEpilogue(choice) {
  const texts = {
    cut: { title: '仁 · 斩断龙脉', body: '你挥剑斩断龙脉。玉玺碎为尘土，龙气散入九州山河。天命不再是某个人手中的器物——从此以后，天下只能由人来治理。路会更长，也更像一条人走的路。' },
    ride: { title: '霸 · 驾驭龙气', body: '你把龙气重新封入新玺，握在掌心。天下归一，海内宾服。只是每当夜深，你仍能听见龙在玺中低语：它在你身上留下的痕迹，比任何人都深。' },
    inherit: { title: '烈 · 承继血脉', body: '八柱之血在你体内苏醒。你以血肉作封，将黄龙重新镇回洛水之下。史书不会记得你的名字，但九州的山河会记得：曾有人用自己的命，替天下续了百年。' },
  };
  const text = texts[choice] || texts.cut;
  dom.screen.className = 'screen battle-overlay';
  dom.screen.hidden = false;
  dom.screen.innerHTML = ''
    + '<div class="panel ending-panel">'
    +   '<p class="kicker">烈火三国</p>'
    +   '<h2>' + text.title + '</h2>'
    +   '<p class="result-story">' + text.body + '</p>'
    +   '<p class="muted">四章已尽。愿你在下一场乱世里，仍愿意举火。</p>'
    +   '<div class="screen-actions"><button id="btn-epilogue-title" class="btn primary" type="button">封卷 · 返回标题</button></div>'
    + '</div>';
  const title = $('btn-epilogue-title');
  if (title) title.addEventListener('click', function () { unlockAudio(); showTitle(); });
}

function cycleResult() {
  if (ui.state) showResultScreen();
}

function bindStaticEvents() {
  if (dom.btnHelp) dom.btnHelp.addEventListener('click', function () {
    unlockAudio();
    openHelp(ui.mode === 'battle' ? 'battle' : 'title');
  });
  if (dom.btnSound) dom.btnSound.addEventListener('click', toggleSound);
  if (dom.btnMenu) dom.btnMenu.addEventListener('click', openMenu);
  if (dom.btnDuel) dom.btnDuel.addEventListener('click', function () { unlockAudio(); duelSelected(); });
  if (dom.btnConfirm) dom.btnConfirm.addEventListener('click', function () { unlockAudio(); confirmTarget(); });
  if (dom.btnWait) dom.btnWait.addEventListener('click', function () { unlockAudio(); waitSelected(); });
  if (dom.btnCancel) dom.btnCancel.addEventListener('click', function () { unlockAudio(); try { audio.sfx('click'); } catch (error) {} clearSelection(); });
  if (dom.btnEnd) dom.btnEnd.addEventListener('click', function () { unlockAudio(); endTurnAttempt(); });

  if (dom.board) {
    dom.board.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (!canInteract()) return;
      const rect = dom.board.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (event.clientX - rect.left) * (dom.board.width / rect.width);
      const py = (event.clientY - rect.top) * (dom.board.height / rect.height);
      const x = Math.floor(px / TILE);
      const y = Math.floor(py / TILE);
      if (!ui.state || x < 0 || y < 0 || y >= ui.state.map.length || x >= ui.state.map[0].length) return;
      event.preventDefault();
      unlockAudio();
      handleTileClick(x, y);
    });
    dom.board.addEventListener('pointermove', function (event) {
      if (event.pointerType !== 'mouse') return;
      if (ui.mode !== 'battle' || !ui.state || ui.screen || !ui.battleActive) return;
      const rect = dom.board.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.floor((event.clientX - rect.left) * (dom.board.width / rect.width) / TILE);
      const y = Math.floor((event.clientY - rect.top) * (dom.board.height / rect.height) / TILE);
      if (x < 0 || y < 0 || y >= ui.state.map.length || x >= ui.state.map[0].length) return;
      if (ui.cursor.x !== x || ui.cursor.y !== y) {
        ui.cursor = { x: x, y: y };
        updateHud();
      }
    });
    dom.board.addEventListener('contextmenu', function (event) {
      event.preventDefault();
      if (ui.mode !== 'battle' || !ui.state) return;
      if (ui.previewTargetId) { ui.previewTargetId = null; updateHud(); }
      else if (ui.selectedId) clearSelection();
    });
  }

  window.addEventListener('keydown', function (event) {
    if (event.key === 'Tab') {
      if (ui.mode === 'battle' && !ui.screen) event.preventDefault();
    }
    if (ui.screen === 'help') {
      if (event.key === 'Escape') { event.preventDefault(); closeHelp(); }
      return;
    }
    if (ui.screen === 'menu') {
      if (event.key === 'Escape') { event.preventDefault(); ui.screen = null; dom.screen.hidden = true; updateHud(); }
      return;
    }
    if (ui.screen || ui.mode !== 'battle') return;
    if (ui.mode === 'battle') unlockAudio();
    if (ui.hostPaused) return;
    if (performance.now() < ui.busyUntil) return;
    const key = event.key;
    const isMove = key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight'
      || key === 'w' || key === 'a' || key === 's' || key === 'd' || key === 'W' || key === 'A' || key === 'S' || key === 'D';
    if (isMove || key === 'Enter' || key === ' ') event.preventDefault();
    if (!ui.state || !ui.battleActive) return;
    if (key === 'ArrowUp' || key === 'w' || key === 'W') moveCursor(0, -1);
    else if (key === 'ArrowDown' || key === 's' || key === 'S') moveCursor(0, 1);
    else if (key === 'ArrowLeft' || key === 'a' || key === 'A') moveCursor(-1, 0);
    else if (key === 'ArrowRight' || key === 'd' || key === 'D') moveCursor(1, 0);
    else if (key === 'Enter' || key === ' ') handleTileClick(ui.cursor.x, ui.cursor.y);
    else if (key === 'Tab') cycleUnit(event.shiftKey ? -1 : 1);
    else if (key === 'e' || key === 'E') endTurnAttempt();
    else if (key === 'r' || key === 'R') duelSelected();
    else if (key === 'Escape') {
      if (ui.previewTargetId) { ui.previewTargetId = null; updateHud(); }
      else if (ui.selectedId) clearSelection();
    } else if (key === 'h' || key === 'H' || key === '?') openHelp('battle');
    else if (key === 'm' || key === 'M') toggleSound();
  });

  document.addEventListener('visibilitychange', function () {
    try { audio.pause(ui.hostPaused || document.hidden); } catch (error) {}
  });
}

function frame(now) {
  ui.frameCount++;
  if (now - ui.lastFpsAt >= 1000) {
    ui.fps = Math.round((ui.frameCount * 1000) / Math.max(1, now - ui.lastFpsAt));
    ui.frameCount = 0;
    ui.lastFpsAt = now;
  }
  if (!g) return;
  try {
    if (ui.mode === 'title' || !ui.state) {
      if (dom.board.width !== TITLE_W || dom.board.height !== TITLE_H) {
        dom.board.width = TITLE_W;
        dom.board.height = TITLE_H;
        fitCanvas();
      }
      drawTitle(g, TITLE_W, TITLE_H, now / 1000);
    } else {
      const view = {
        now: now,
        time: now / 1000,
        selectedId: ui.selectedId,
        reachable: ui.reachable,
        attackTargets: ui.attackTargets,
        healTargets: ui.healTargets,
        previewTargetId: ui.previewTargetId,
        cursor: ui.cursor,
        effects: ui.effects,
      };
      drawBattle(g, ui.state, view);
      if (ui.effects.length) ui.effects = ui.effects.filter(function (effect) { return effect.end > now - 80; });
    }
  } catch (error) {
    // Keep the animation loop alive; a transient draw issue must not freeze input.
    if (window.__omGameDrawError !== String(error)) {
      window.__omGameDrawError = String(error);
      console.error('DRAW_ERROR', error);
    }
  }
  requestAnimationFrame(frame);
}

function boot() {
  window.__omGame = {
    getState: getHookState,
    getStats: function () {
      return { fps: ui.fps, drawCalls: 0, triangles: 0, entities: ui.state ? ui.state.units.length : 0, tick: ui.hookTick };
    },
    sendAction: sendAction,
    runSelfTests: runSelfTests,
    start: startNextChapter,
  };
  bindStaticEvents();
  if (!g) {
    if (dom.screen) {
      dom.screen.hidden = false;
      dom.screen.className = 'screen battle-overlay';
      dom.screen.innerHTML = '<div class="panel help-panel"><h2>当前浏览器不支持 Canvas</h2><p>请使用较新的浏览器重新打开。</p></div>';
    }
    return;
  }
  showTitle();
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  if (window.ResizeObserver) {
    try { new ResizeObserver(function () { fitCanvas(); }).observe(dom.stage); } catch (error) {}
  }
  requestAnimationFrame(frame);
  setInterval(performTick, 1000);
  updateSoundUI();
  hydrate();
  setTimeout(initSdk, 0);
}

boot();

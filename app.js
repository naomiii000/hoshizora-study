/* =========================================================
   星空スタディ — 勉強時間を測るアプリ
   記録はこのiPhone（ブラウザ）の中だけに保存します。どこにも送りません。
   ========================================================= */
'use strict';

/* ---------- ここを変えると動きが変わります ---------- */
const STORAGE_KEY = 'hoshizora-study.v1';
const BACKUP_KEY = 'hoshizora-study.backup';
const DAY_START_HOUR = 4;           // 1日の区切り（朝4時）
const CAL_LEVELS = [1, 60, 120, 180, 300]; // カレンダーの濃さが変わる分数（1分〜, 1時間〜, 2時間〜, 3時間〜, 5時間〜）

// 空の段階：今日の勉強時間（分）が増えるほど夕方→夜空へ
const SKY_STAGES = [
  { from: 0,   name: '夕焼け',   bg: 'linear-gradient(to bottom, #3d3b8e 0%, #8e5aa8 38%, #ef8a8f 68%, #ffc27a 100%)' },
  { from: 30,  name: '夕暮れ',   bg: 'linear-gradient(to bottom, #2b2b74 0%, #6a4b9f 40%, #d26f98 72%, #f3a07e 100%)' },
  { from: 60,  name: 'たそがれ', bg: 'linear-gradient(to bottom, #1c1d56 0%, #433a87 42%, #8b5592 74%, #db7b88 100%)' },
  { from: 120, name: '星空',     bg: 'linear-gradient(to bottom, #0c0f36 0%, #1c2161 45%, #3c3482 78%, #744a88 100%)' },
  { from: 180, name: '流れ星',   bg: 'linear-gradient(to bottom, #05071f 0%, #0e1342 45%, #22235e 80%, #3e2e6e 100%)' },
];

// 科目の光の色（えらべる色）
const SUBJECT_COLORS = ['#ffd27a', '#ff9fb6', '#9fd8ff', '#b6f0a8', '#d3b3ff', '#ffb38a', '#8ff0e0', '#fff3a8', '#ff8f8f', '#a8b8ff'];

const MISC_SUBJECT = ['いろいろ', '#fff3a8']; // 科目を決めずに測るとき用（いちばん前に出す）
const DEFAULT_SUBJECTS = [
  MISC_SUBJECT,
  ['国語', '#ff9fb6'], ['数学', '#9fd8ff'], ['英語', '#ffd27a'], ['理科', '#b6f0a8'], ['社会', '#d3b3ff'],
];

// 今日の空おみくじ（空の名前・カードの色・ひとこと）。rare はめったに出ない空
const OMIKUJI_SKIES = [
  { name: 'ラベンダーの夕暮れ', bg: 'linear-gradient(160deg, #5a4aa8, #b98ad6 55%, #f0a8c0)' },
  { name: '桃色の朝焼け',       bg: 'linear-gradient(160deg, #7a5ab0, #f08aa8 55%, #ffd0a0)' },
  { name: 'ミントの夜',         bg: 'linear-gradient(160deg, #1d3a6a, #2f7a8a 55%, #8fe0c8)' },
  { name: 'はちみつ色の夕焼け', bg: 'linear-gradient(160deg, #6a4a9a, #e08a6a 55%, #ffd27a)' },
  { name: 'ソーダ色の空',       bg: 'linear-gradient(160deg, #2a4a9a, #4aa0e0 55%, #a8f0ff)' },
  { name: '月のしずくの夜',     bg: 'linear-gradient(160deg, #1a1d50, #3a4a8a 55%, #c8d0f0)' },
  { name: '星くずの川',         bg: 'linear-gradient(160deg, #141a48, #3a3a8a 55%, #8a7ad0)' },
  { name: '夜明けの一番星',     bg: 'linear-gradient(160deg, #23285e, #6a5aa0 55%, #ffc8a0)' },
  { name: 'すみれ色の夜',       bg: 'linear-gradient(160deg, #2a1d5a, #6a3a9a 55%, #c08ae0)' },
  { name: '雲の上の月',         bg: 'linear-gradient(160deg, #2a3060, #6a70a8 55%, #e8e0f0)' },
  { name: '星のじゅうたん',     bg: 'linear-gradient(160deg, #10153a, #2a2f70 55%, #6a5aa8)' },
  { name: 'いちご色の夕空',     bg: 'linear-gradient(160deg, #5a3a90, #e0708a 55%, #ffb0b0)' },
  { name: 'オーロラの夜',       bg: 'linear-gradient(160deg, #0f2a4a, #2fb0a0 45%, #b08ae0 80%, #ff9fd0)', rare: true },
  { name: '流星群の夜',         bg: 'linear-gradient(160deg, #0a0d30, #2a2a80 50%, #ffd27a)', rare: true },
];
const OMIKUJI_RARE_RATE = 0.07; // レアな空が出るかくりつ（7%）
const OMIKUJI_MESSAGES = [
  '30分だけでも、星はひとつふえる',
  'はじめの5分が、いちばんえらい',
  'スタートを押した時点で、もう勝ち',
  'きのうの自分より、1分でも長く',
  'つかれたら休んでいい。星は消えない',
  'コツコツは、いちばん強い魔法',
  'ゆっくりでも、止まらなければ進んでる',
  'にがてな科目こそ、5分だけ',
  '今日の星は、今日しか見られない',
  '深呼吸してから、スタート',
  'がんばった分だけ、空がきれいになる',
  'だれかと比べなくていい。きのうの自分とだけ',
  '今日のがんばりは、未来の自分へのプレゼント',
  '好きな飲みものを用意して、さあ始めよう',
  '集中できたら、ちゃんと自分をほめよう',
  '光の粒は、がんばった時間のかけら',
  'ちいさな1歩が、夜空をつくる',
  '今日の空は、あなたの味方',
];
const OMIKUJI_RARE_MESSAGE = 'めったに見られない空。今日はきっといい日になる';

/* ---------- 記録の読み書き ---------- */
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

function defaultState() {
  const subjects = DEFAULT_SUBJECTS.map(([name, color]) => ({ id: uid(), name, color, archived: false }));
  return {
    v: 1,
    subjects,
    sessions: [],          // { id, sub, s(開始ms), e(終了ms), manual? }
    running: null,         // { sub, s }
    selected: subjects[0].id,
    cele: {},              // { 'YYYY-MM-DD': { h: お祝い済みの時間, best: true } }
    settings: { dailyGoalMin: null }, // 1日の目標（いまは使っていない。あとで足せるように場所だけ）
    miscAdded: true,
    omikuji: null,         // { day, sky(番号), sub(ラッキー科目), msg(番号) }
  };
}

function isValidState(d) {
  return d && Array.isArray(d.subjects) && Array.isArray(d.sessions) &&
    d.subjects.every(s => s && typeof s.id === 'string' && typeof s.name === 'string') &&
    d.sessions.every(x => x && typeof x.s === 'number' && typeof x.e === 'number' && x.e >= x.s);
}

function normalize(d) {
  const base = defaultState();
  const st = Object.assign(base, d);
  st.cele = d.cele && typeof d.cele === 'object' ? d.cele : {};
  st.omikuji = d.omikuji && typeof d.omikuji.day === 'string' ? d.omikuji : null;
  st.settings = Object.assign({ dailyGoalMin: null }, d.settings || {});
  // 2版目で「いろいろ」を足した。前から使っている人にも1回だけ足す（外したあとは勝手に戻さない）
  if (!d.miscAdded) {
    if (!st.subjects.some(s => s.name === MISC_SUBJECT[0])) {
      st.subjects.unshift({ id: uid(), name: MISC_SUBJECT[0], color: MISC_SUBJECT[1], archived: false });
    }
    st.miscAdded = true;
  }
  st.subjects.forEach((s, i) => { if (!s.color) s.color = SUBJECT_COLORS[i % SUBJECT_COLORS.length]; s.archived = !!s.archived; });
  if (st.running && (typeof st.running.s !== 'number' || !st.subjects.some(s => s.id === st.running.sub))) st.running = null;
  if (!st.subjects.some(s => s.id === st.selected && !s.archived)) {
    const first = st.subjects.find(s => !s.archived);
    st.selected = first ? first.id : null;
  }
  return st;
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (isValidState(d)) return normalize(d);
    }
  } catch (e) { /* 読めなかったときは新しく始める */ }
  return defaultState();
}

let state = load();
let saveFailed = false;
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    saveFailed = false;
  } catch (e) {
    if (!saveFailed) toast('⚠ 記録を保存できませんでした');
    saveFailed = true;
  }
  dayCache = null;
}

/* ---------- 日付まわり ---------- */
const pad = n => String(n).padStart(2, '0');
const WD = ['日', '月', '火', '水', '木', '金', '土'];
function ymd(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function parseKey(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
function dayKeyOf(ts) { return ymd(new Date(ts - DAY_START_HOUR * 3600e3)); }
function dayStartTs(k) { const d = parseKey(k); d.setHours(DAY_START_HOUR); return d.getTime(); }
function addDays(k, n) { const d = parseKey(k); d.setDate(d.getDate() + n); return ymd(d); }
function todayKey() { return dayKeyOf(Date.now()); }
function labelOf(k) { const d = parseKey(k); return `${d.getMonth() + 1}月${d.getDate()}日（${WD[d.getDay()]}）`; }
function mondayOf(k) { const d = parseKey(k); const w = (d.getDay() + 6) % 7; return addDays(k, -w); }
function clock(ts) { const d = new Date(ts); return `${d.getHours()}:${pad(d.getMinutes())}`; }

function fmtHM(ms) {
  const m = Math.floor(ms / 60000);
  const h = Math.floor(m / 60);
  return h ? `${h}時間${pad(m % 60)}分` : `${m}分`;
}
function fmtShort(ms) { const m = Math.floor(ms / 60000); return `${Math.floor(m / 60)}:${pad(m % 60)}`; }

/* ---------- 日ごとの合計（時間をまたぐ記録は区切りで分ける） ---------- */
function addInterval(map, sub, s, e) {
  let t = s;
  while (t < e) {
    const k = dayKeyOf(t);
    const end = Math.min(e, dayStartTs(addDays(k, 1)));
    const day = map[k] || (map[k] = { total: 0, bySub: {} });
    day.total += end - t;
    day.bySub[sub] = (day.bySub[sub] || 0) + (end - t);
    t = end;
  }
}
let dayCache = null;
function doneDays() {
  if (!dayCache) {
    dayCache = {};
    for (const x of state.sessions) addInterval(dayCache, x.sub, x.s, x.e);
  }
  return dayCache;
}
// 今動いているタイマーの分も足した日ごとの合計
function allDays() {
  const base = doneDays();
  if (!state.running) return base;
  const map = {};
  for (const k in base) map[k] = { total: base[k].total, bySub: Object.assign({}, base[k].bySub) };
  addInterval(map, state.running.sub, state.running.s, Date.now());
  return map;
}
function dayTotal(days, k) { return days[k] ? days[k].total : 0; }

/* ---------- 画面の部品 ---------- */
const $ = id => document.getElementById(id);
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function subById(id) { return state.subjects.find(s => s.id === id) || { name: '（消した科目）', color: '#cccccc' }; }
function activeSubjects() { return state.subjects.filter(s => !s.archived); }

let toastQueue = [], toastBusy = false;
function toast(msg) { toastQueue.push(msg); if (!toastBusy) nextToast(); }
function nextToast() {
  const msg = toastQueue.shift();
  if (!msg) { toastBusy = false; return; }
  toastBusy = true;
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => { el.classList.remove('show'); setTimeout(nextToast, 450); }, 2600);
}

function openModal(html, mount) {
  $('modalBox').innerHTML = html;
  $('modal').hidden = false;
  mount && mount($('modalBox'));
}
function closeModal() { $('modal').hidden = true; $('modalBox').innerHTML = ''; }
$('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

function barRows(bySub, max) {
  const rows = Object.entries(bySub).filter(([, ms]) => ms >= 1000).sort((a, b) => b[1] - a[1]);
  if (!rows.length) return '';
  const top = max || rows[0][1];
  return rows.map(([id, ms]) => {
    const s = subById(id);
    return `<div class="bar-row"><span class="name">${esc(s.name)}</span>
      <span class="bar"><i style="width:${Math.max(3, ms / top * 100)}%;background:${s.color};color:${s.color}"></i></span>
      <span class="t">${fmtHM(ms)}</span></div>`;
  }).join('');
}

/* ---------- きょう ---------- */
let lastTodayHTML = { picker: '', breakdown: '', records: '' };

function renderToday(force) {
  const days = allDays();
  const tk = todayKey();
  const ms = dayTotal(days, tk);
  const totalMin = Math.floor(ms / 60000);

  $('todayLabel').textContent = labelOf(tk);
  $('totalH').textContent = Math.floor(totalMin / 60);
  $('totalM').textContent = pad(totalMin % 60);

  const best = bestOther(days, tk);
  const bestAll = Math.max(best, ms);
  $('bestLabel').textContent = bestAll >= 60000 ? `自己ベスト ${fmtHM(bestAll)}` : '';

  const r = state.running;
  const lucky = luckyToday();
  renderOmiPill();
  if (r) {
    const sec = Math.floor((Date.now() - r.s) / 1000);
    const h = Math.floor(sec / 3600);
    $('totalS').innerHTML = `<span class="lbl">いまの勉強</span><span class="clock">${h ? h + ':' : ''}${pad(Math.floor(sec % 3600 / 60))}:${pad(sec % 60)}</span>`;
    $('nowLine').innerHTML = `<b style="color:${subById(r.sub).color}">${esc(subById(r.sub).name)}</b> を勉強中${r.sub === lucky ? '　★ラッキー科目' : ''}`;
  } else {
    $('totalS').textContent = '';
    $('nowLine').textContent = ms ? 'おつかれさま。ひと休みしたら、またスタート' : '科目をえらんでスタート';
  }

  const btn = $('mainBtn');
  btn.textContent = r ? 'ストップ' : 'スタート';
  btn.classList.toggle('running', !!r);
  btn.disabled = !r && !state.selected;

  // 毎秒は作り直さない（チラつき防止）
  const picker = activeSubjects().map(s =>
    `<button class="chip" role="radio" aria-checked="${(r ? r.sub : state.selected) === s.id}" data-id="${s.id}" type="button">
      <span class="dot" style="background:${s.color};color:${s.color}"></span>${esc(s.name)}${s.id === lucky ? '<span class="lucky" aria-label="ラッキー科目">★</span>' : ''}</button>`).join('') ||
    '<span class="muted">「せってい」で科目を足してください</span>';
  if (force || picker !== lastTodayHTML.picker) { $('subjectPicker').innerHTML = picker; lastTodayHTML.picker = picker; }

  const bySub = days[tk] ? days[tk].bySub : {};
  const bd = Object.keys(bySub).length ? `<div class="card-title">科目べつ</div>${barRows(bySub)}` : '';
  if (force || bd !== lastTodayHTML.breakdown) { $('todayBreakdown').innerHTML = bd; lastTodayHTML.breakdown = bd; }

  const rec = recordsHTML(tk);
  if (force || rec !== lastTodayHTML.records) { $('todayRecords').innerHTML = rec; lastTodayHTML.records = rec; }

  updateSky(totalMin);
  checkCelebrate(days, tk, ms);
}

function bestOther(days, tk) {
  let best = 0;
  for (const k in days) if (k !== tk && days[k].total > best) best = days[k].total;
  return best;
}

function sessionsOn(k) {
  const a = dayStartTs(k), b = dayStartTs(addDays(k, 1));
  return state.sessions.filter(x => x.s < b && x.e > a).sort((p, q) => p.s - q.s);
}

function recordsHTML(k) {
  const list = sessionsOn(k).map(x => {
    const s = subById(x.sub);
    const when = x.manual ? 'あとから' : `${clock(x.s)}〜${clock(x.e)}`;
    return `<li data-id="${x.id}"><span class="dot" style="background:${s.color}"></span>
      <span class="when">${when}</span><span class="grow">${esc(s.name)}</span><span>${fmtHM(x.e - x.s)}</span>
      <button class="small-btn" data-edit="${x.id}" type="button">直す</button></li>`;
  });
  const r = state.running;
  if (r && dayKeyOf(Date.now()) === k) {
    const s = subById(r.sub);
    list.push(`<li><span class="dot" style="background:${s.color}"></span><span class="when">${clock(r.s)}〜</span>
      <span class="grow">${esc(s.name)}</span><span>勉強中</span></li>`);
  }
  return list.join('') || '<li class="empty">まだ記録はありません</li>';
}

$('subjectPicker').addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  const id = chip.dataset.id;
  if (state.running) {
    if (state.running.sub === id) return;
    // 勉強中に科目を変えたら、そこで区切って新しい科目で続ける
    const now = Date.now();
    pushSession(state.running.sub, state.running.s, now);
    state.running = { sub: id, s: now };
    toast(`${subById(id).name} に切りかえました`);
  }
  state.selected = id;
  save();
  renderToday(true);
});

function pushSession(sub, s, e) {
  if (e - s >= 1000) state.sessions.push({ id: uid(), sub, s, e });
}

$('mainBtn').addEventListener('click', () => {
  if (state.running) {
    pushSession(state.running.sub, state.running.s, Date.now());
    state.running = null;
  } else {
    if (!state.selected) return;
    state.running = { sub: state.selected, s: Date.now() };
    sky.burst(1, subById(state.selected).color);
  }
  save();
  renderToday(true);
  if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {}
});

/* お祝い：1時間ごと、自己ベスト更新 */
function checkCelebrate(days, tk, ms) {
  const c = state.cele[tk] || (state.cele[tk] = { h: 0, best: false });
  const hours = Math.floor(ms / 3600e3);
  let changed = false;
  if (hours > c.h) {
    c.h = hours; changed = true;
    toast(`🌠 ${hours}時間たっせい！`);
    sky.burst(3 + Math.min(hours, 6), state.running ? subById(state.running.sub).color : '#fff4d6');
    const t = $('total'); t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop');
  }
  const prev = bestOther(days, tk);
  if (!c.best && prev >= 60000 && ms > prev) {
    c.best = true; changed = true;
    toast('✨ 自己ベスト更新！');
    sky.burst(8, '#ffe08f');
  }
  if (changed) save();
}

/* 記録を直す・消す */
$('todayRecords').addEventListener('click', e => {
  const b = e.target.closest('[data-edit]');
  if (b) editSession(b.dataset.edit);
});

function subjectOptions(selected) {
  const list = state.subjects.filter(s => !s.archived || s.id === selected);
  return list.map(s => `<option value="${s.id}" ${s.id === selected ? 'selected' : ''}>${esc(s.name)}</option>`).join('');
}

function editSession(id) {
  const x = state.sessions.find(s => s.id === id);
  if (!x) return;
  const min = Math.round((x.e - x.s) / 60000);
  openModal(`<h3>記録を直す</h3>
    <label>科目</label><select id="mSub">${subjectOptions(x.sub)}</select>
    <label>勉強した時間</label>
    <div class="btn-row"><input id="mH" type="number" inputmode="numeric" min="0" max="23" value="${Math.floor(min / 60)}"><span style="align-self:center">時間</span>
    <input id="mM" type="number" inputmode="numeric" min="0" max="59" value="${min % 60}"><span style="align-self:center">分</span></div>
    <div class="modal-actions"><button class="danger" id="mDel" type="button">この記録を消す</button></div>
    <div class="modal-actions"><button class="cancel" id="mCancel" type="button">やめる</button><button class="ok" id="mOk" type="button">直す</button></div>`, box => {
    box.querySelector('#mCancel').onclick = closeModal;
    box.querySelector('#mDel').onclick = () => {
      box.querySelector('#mDel').textContent = 'もう一度押すと消えます';
      box.querySelector('#mDel').onclick = () => {
        state.sessions = state.sessions.filter(s => s.id !== id);
        save(); closeModal(); renderAll();
      };
    };
    box.querySelector('#mOk').onclick = () => {
      const dur = readHM(box);
      if (dur === null) return;
      x.sub = box.querySelector('#mSub').value;
      x.e = x.s + dur;
      save(); closeModal(); renderAll();
    };
  });
}

function readHM(box) {
  const h = parseInt(box.querySelector('#mH').value, 10) || 0;
  const m = parseInt(box.querySelector('#mM').value, 10) || 0;
  const dur = (h * 60 + m) * 60000;
  if (dur <= 0) { toast('時間を入れてください'); return null; }
  if (dur > 20 * 3600e3) { toast('20時間までにしてください'); return null; }
  return dur;
}

$('addManualBtn').addEventListener('click', () => {
  if (!activeSubjects().length) { toast('先に科目を足してください'); return; }
  openModal(`<h3>あとから記録を足す</h3>
    <label>日にち</label><input id="mDate" type="date" value="${todayKey()}" max="${todayKey()}">
    <label>科目</label><select id="mSub">${subjectOptions(state.selected)}</select>
    <label>勉強した時間</label>
    <div class="btn-row"><input id="mH" type="number" inputmode="numeric" min="0" max="20" value="0"><span style="align-self:center">時間</span>
    <input id="mM" type="number" inputmode="numeric" min="0" max="59" value="30"><span style="align-self:center">分</span></div>
    <div class="modal-actions"><button class="cancel" id="mCancel" type="button">やめる</button><button class="ok" id="mOk" type="button">足す</button></div>`, box => {
    box.querySelector('#mCancel').onclick = closeModal;
    box.querySelector('#mOk').onclick = () => {
      const k = box.querySelector('#mDate').value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) { toast('日にちを入れてください'); return; }
      const dur = readHM(box);
      if (dur === null) return;
      const s = dayStartTs(k) + 2 * 3600e3; // その日の朝6時からとして入れる（20時間まで同じ日に収まる）
      state.sessions.push({ id: uid(), sub: box.querySelector('#mSub').value, s, e: s + dur, manual: true });
      save(); closeModal(); renderAll();
    };
  });
});

/* ---------- カレンダー ---------- */
let calMonth = todayKey().slice(0, 7);
let calSel = todayKey();

function levelOf(ms) {
  const m = ms / 60000;
  let lv = 0;
  CAL_LEVELS.forEach((t, i) => { if (m >= t) lv = i + 1; });
  return lv;
}

function renderCalendar() {
  const days = allDays();
  const [y, m] = calMonth.split('-').map(Number);
  $('calMonth').textContent = `${y}年 ${m}月`;
  const first = new Date(y, m - 1, 1);
  const lead = (first.getDay() + 6) % 7;
  const count = new Date(y, m, 0).getDate();
  const tk = todayKey();
  let html = '';
  for (let i = 0; i < lead; i++) html += '<span class="cal-cell blank"></span>';
  for (let d = 1; d <= count; d++) {
    const k = `${y}-${pad(m)}-${pad(d)}`;
    const ms = dayTotal(days, k);
    const lv = levelOf(ms);
    html += `<button type="button" class="cal-cell ${lv ? 'lv' + lv : ''} ${k === tk ? 'today' : ''} ${k === calSel ? 'sel' : ''}" data-k="${k}">
      ${d}${ms >= 60000 ? `<small>${fmtShort(ms)}</small>` : ''}</button>`;
  }
  $('calGrid').innerHTML = html;

  const ms = dayTotal(days, calSel);
  $('dayDetail').innerHTML = `<div class="card-title">${labelOf(calSel)}</div>
    <div class="day-total">${ms >= 60000 ? fmtHM(ms) : (ms ? '1分未満' : '記録なし')}</div>
    ${days[calSel] ? barRows(days[calSel].bySub) : ''}`;
}
$('calGrid').addEventListener('click', e => {
  const c = e.target.closest('[data-k]');
  if (c) { calSel = c.dataset.k; renderCalendar(); }
});
function shiftMonth(n) {
  const [y, m] = calMonth.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  calMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  renderCalendar();
}
$('calPrev').onclick = () => shiftMonth(-1);
$('calNext').onclick = () => shiftMonth(1);

/* ---------- ふり返り ---------- */
function renderReview() {
  const days = allDays();
  const tk = todayKey();
  const mon = mondayOf(tk);
  let week = 0;
  const cols = [];
  for (let i = 0; i < 7; i++) {
    const k = addDays(mon, i);
    const ms = dayTotal(days, k);
    week += ms;
    cols.push({ k, ms });
  }
  const month = tk.slice(0, 7);
  let monthTotal = 0;
  const monthSub = {};
  for (const k in days) if (k.startsWith(month)) {
    monthTotal += days[k].total;
    for (const s in days[k].bySub) monthSub[s] = (monthSub[s] || 0) + days[k].bySub[s];
  }
  $('weekTotal').textContent = fmtHM(week);
  $('monthTotal').textContent = fmtHM(monthTotal);

  const best = Object.entries(days).filter(([, d]) => d.total >= 60000).sort((a, b) => b[1].total - a[1].total).slice(0, 3);
  $('best3').innerHTML = best.length
    ? best.map(([k, d], i) => `<li><span class="rank">${i + 1}</span><span class="d">${labelOf(k)}${k === tk ? ' ★きょう' : ''}</span><span class="t">${fmtHM(d.total)}</span></li>`).join('')
    : '<li class="muted">記録がたまると、ここに出ます</li>';

  const top = Math.max(...cols.map(c => c.ms), 3600e3);
  $('weekBars').innerHTML = cols.map(c => {
    const d = parseKey(c.k);
    return `<div class="col ${c.k === tk ? 'today' : ''}"><span>${c.ms >= 60000 ? fmtShort(c.ms) : ''}</span>
      <i style="height:${c.ms / top * 100}%"></i><span>${WD[d.getDay()]}</span></div>`;
  }).join('');

  $('monthSubjects').innerHTML = barRows(monthSub) || '<div class="muted">今月はまだ記録がありません</div>';
}

/* ---------- せってい（科目・ひっこし） ---------- */
function renderSettings() {
  $('subjectList').innerHTML = activeSubjects().map(s => `<li>
    <button class="swatch" style="background:${s.color}" data-color="${s.id}" type="button" aria-label="色を変える"></button>
    <span class="grow">${esc(s.name)}</span>
    <button class="small-btn" data-rename="${s.id}" type="button">変える</button></li>`).join('') ||
    '<li class="muted">科目がありません</li>';
}

function subjectModal(sub) {
  let color = sub ? sub.color : SUBJECT_COLORS.find(c => !activeSubjects().some(s => s.color === c)) || SUBJECT_COLORS[0];
  openModal(`<h3>${sub ? '科目を変える' : '科目を足す'}</h3>
    <label>名前</label><input id="mName" maxlength="12" value="${sub ? esc(sub.name) : ''}" placeholder="例：古文">
    <label>光の色</label><div class="colors" id="mColors">${SUBJECT_COLORS.map(c =>
      `<button type="button" data-c="${c}" style="background:${c};color:${c}" class="${c === color ? 'on' : ''}" aria-label="色"></button>`).join('')}</div>
    ${sub ? '<div class="modal-actions"><button class="danger" id="mDel" type="button">この科目をリストから外す</button></div>' : ''}
    <div class="modal-actions"><button class="cancel" id="mCancel" type="button">やめる</button><button class="ok" id="mOk" type="button">${sub ? '変える' : '足す'}</button></div>`, box => {
    box.querySelector('#mColors').onclick = e => {
      const b = e.target.closest('[data-c]');
      if (!b) return;
      color = b.dataset.c;
      box.querySelectorAll('#mColors button').forEach(x => x.classList.toggle('on', x === b));
    };
    box.querySelector('#mCancel').onclick = closeModal;
    const del = box.querySelector('#mDel');
    if (del) del.onclick = () => {
      if (state.running && state.running.sub === sub.id) { toast('勉強中の科目は外せません'); return; }
      del.textContent = 'もう一度押すと外します（これまでの記録は残ります）';
      del.onclick = () => {
        sub.archived = true;
        if (state.selected === sub.id) { const f = activeSubjects()[0]; state.selected = f ? f.id : null; }
        save(); closeModal(); renderAll();
      };
    };
    box.querySelector('#mOk').onclick = () => {
      const name = box.querySelector('#mName').value.trim();
      if (!name) { toast('名前を入れてください'); return; }
      if (sub) { sub.name = name; sub.color = color; }
      else {
        const s = { id: uid(), name, color, archived: false };
        state.subjects.push(s);
        if (!state.selected) state.selected = s.id;
      }
      save(); closeModal(); renderAll();
    };
    if (!sub) setTimeout(() => box.querySelector('#mName').focus(), 50);
  });
}
$('subjectList').addEventListener('click', e => {
  const b = e.target.closest('[data-rename],[data-color]');
  if (b) subjectModal(state.subjects.find(s => s.id === (b.dataset.rename || b.dataset.color)));
});
$('addSubjectBtn').onclick = () => subjectModal(null);

/* 書き出し（機種変更用のファイル） */
$('exportBtn').onclick = async () => {
  const data = JSON.stringify({ app: 'hoshizora-study', exportedAt: new Date().toISOString(), data: state }, null, 1);
  const name = `勉強記録_${todayKey()}.json`;
  const blob = new Blob([data], { type: 'application/json' });
  try {
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: name });
      return;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('ファイルにしました');
};

/* 読み込み */
$('importBtn').onclick = () => $('importFile').click();
$('importFile').onchange = async e => {
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!f) return;
  let d;
  try {
    const obj = JSON.parse(await f.text());
    d = obj && obj.data ? obj.data : obj;
    if (!isValidState(d)) throw new Error('bad');
  } catch (err) {
    toast('このファイルは読み込めませんでした');
    return;
  }
  const days = new Set(d.sessions.map(x => dayKeyOf(x.s))).size;
  openModal(`<h3>記録を読み込む</h3>
    <p class="hint">ファイルには ${days}日分の記録があります。<br>今このiPhoneにある記録は、ファイルの記録に<b>置きかわります</b>。</p>
    <div class="modal-actions"><button class="cancel" id="mCancel" type="button">やめる</button><button class="ok" id="mOk" type="button">読み込む</button></div>`, box => {
    box.querySelector('#mCancel').onclick = closeModal;
    box.querySelector('#mOk').onclick = () => {
      try { localStorage.setItem(BACKUP_KEY, JSON.stringify(state)); } catch (err) { /* 控えが残せなくても続ける */ }
      state = normalize(d);
      save(); closeModal(); renderAll();
      toast('読み込みました');
    };
  });
};

/* ---------- 今日の空おみくじ ---------- */
const pick = n => Math.floor(Math.random() * n);

function omikujiToday() {
  const o = state.omikuji;
  return o && o.day === todayKey() ? o : null;
}
function luckyToday() {
  const o = omikujiToday();
  return o && activeSubjects().some(s => s.id === o.sub) ? o.sub : null;
}

function drawOmikuji() {
  const rare = OMIKUJI_SKIES.map((s, i) => i).filter(i => OMIKUJI_SKIES[i].rare);
  const normal = OMIKUJI_SKIES.map((s, i) => i).filter(i => !OMIKUJI_SKIES[i].rare);
  const sky = Math.random() < OMIKUJI_RARE_RATE ? rare[pick(rare.length)] : normal[pick(normal.length)];
  // ラッキー科目は「いろいろ」以外から（科目がそれしかなければ「いろいろ」）
  const subs = activeSubjects();
  const cand = subs.filter(s => s.name !== MISC_SUBJECT[0]);
  const list = cand.length ? cand : subs;
  // きのうと同じひとことは出さない
  const prevMsg = state.omikuji ? state.omikuji.msg : -1;
  let msg = pick(OMIKUJI_MESSAGES.length);
  if (msg === prevMsg) msg = (msg + 1) % OMIKUJI_MESSAGES.length;
  state.omikuji = { day: todayKey(), sky, sub: list.length ? list[pick(list.length)].id : null, msg };
  save();
}

function omikujiCardHTML(o) {
  const sky = OMIKUJI_SKIES[o.sky] || OMIKUJI_SKIES[0];
  const sub = o.sub && state.subjects.some(s => s.id === o.sub) ? subById(o.sub) : null;
  const msg = sky.rare ? OMIKUJI_RARE_MESSAGE : OMIKUJI_MESSAGES[o.msg] || OMIKUJI_MESSAGES[0];
  return `<div class="omi-head">${labelOf(o.day)}の空</div>
    ${sky.rare ? '<div class="omi-rare">✨ レア</div>' : ''}
    <div class="omi-sky">${esc(sky.name)}</div>
    ${sub ? `<div class="omi-luck">ラッキー科目　<b style="color:#fff;text-shadow:0 0 10px ${sub.color}">★ ${esc(sub.name)}</b></div>` : ''}
    <div class="omi-msg">${esc(msg)}</div>
    <button class="omi-ok" id="omiOk" type="button">今日もはじめる</button>
    <div class="omi-note">おみくじは1日1回。朝4時に新しくなります</div>`;
}

function showOmikuji(withOrb) {
  const o = omikujiToday();
  if (!o) return;
  const wrap = $('omikuji'), orb = $('omiOrb'), card = $('omiCard');
  card.style.setProperty('--omi-bg', (OMIKUJI_SKIES[o.sky] || OMIKUJI_SKIES[0]).bg);
  card.innerHTML = omikujiCardHTML(o);
  card.querySelector('#omiOk').onclick = () => { wrap.hidden = true; };
  orb.classList.remove('open');
  orb.hidden = !withOrb;
  card.hidden = withOrb;
  wrap.hidden = false;
}

$('omiOrb').addEventListener('click', () => {
  const orb = $('omiOrb');
  if (orb.classList.contains('open')) return;
  orb.classList.add('open');
  const o = omikujiToday();
  const sky = o && OMIKUJI_SKIES[o.sky];
  sky && sky.rare ? sky_burst(8, '#ffe08f') : sky_burst(3, '#fff1d6');
  if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {}
  setTimeout(() => { orb.hidden = true; $('omiCard').hidden = false; }, 550);
});
$('omikuji').addEventListener('click', e => { if (e.target.id === 'omikuji' && !$('omiCard').hidden) $('omikuji').hidden = true; });

function renderOmiPill() {
  const o = omikujiToday();
  const pill = $('omiPill');
  if (!o) { pill.hidden = true; return; }
  const sky = OMIKUJI_SKIES[o.sky] || OMIKUJI_SKIES[0];
  const lucky = luckyToday();
  const html = `今日の空：<b>${esc(sky.name)}</b>${lucky ? `　★ ${esc(subById(lucky).name)}` : ''}`;
  if (pill.innerHTML !== html) pill.innerHTML = html;
  pill.hidden = false;
}
$('omiPill').addEventListener('click', () => showOmikuji(false));

// その日はじめて開いたときだけ、おみくじを出す
function maybeOmikuji() {
  if (omikujiToday() || !$('omikuji').hidden) return;
  drawOmikuji();
  renderToday(true);
  showOmikuji(true);
}
function sky_burst(n, color) { sky.burst(n, color); }

/* ---------- タブ ---------- */
let currentView = 'today';
$('tabs').addEventListener('click', e => {
  const t = e.target.closest('.tab');
  if (!t) return;
  currentView = t.dataset.view;
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x === t));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + currentView));
  window.scrollTo(0, 0);
  renderAll();
});

function renderAll() {
  renderToday(true);
  if (currentView === 'calendar') renderCalendar();
  if (currentView === 'review') renderReview();
  if (currentView === 'settings') renderSettings();
}

/* =========================================================
   空のアニメーション（星・光の粒・流れ星）
   ========================================================= */
const sky = (() => {
  const cv = $('stars');
  const ctx = cv.getContext('2d');
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, dpr = 1;
  let minutes = 0, stage = -1, front = 'A';
  const stars = [], dust = [], shooting = [];

  for (let i = 0; i < 170; i++) {
    stars.push({ x: Math.random(), y: Math.pow(Math.random(), 1.4) * .8, r: Math.random() * 1.2 + .3, ph: Math.random() * 6.28, sp: .6 + Math.random() * 1.8, rank: Math.random() });
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('resize', resize);
  resize();

  function setMinutes(m) {
    minutes = m;
    let idx = 0;
    SKY_STAGES.forEach((s, i) => { if (m >= s.from) idx = i; });
    if (idx === stage) return;
    const first = stage < 0;
    stage = idx;
    const show = front === 'A' ? $('skyB') : $('skyA');
    const hide = front === 'A' ? $('skyA') : $('skyB');
    show.style.background = SKY_STAGES[idx].bg;
    if (first) { show.style.transition = 'none'; hide.style.transition = 'none'; }
    show.style.opacity = 1; hide.style.opacity = 0;
    if (first) requestAnimationFrame(() => { show.style.transition = ''; hide.style.transition = ''; });
    front = front === 'A' ? 'B' : 'A';
  }

  function spawnShooting(color) {
    // 右上から左下へ、空の上のほうを静かに流れる
    const speed = Math.max(W, 360) * (.55 + Math.random() * .35);
    const ang = .45 + Math.random() * .25;
    shooting.push({
      x: W * (.35 + Math.random() * .7),
      y: H * Math.random() * .22,
      vx: -Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
      life: 0, max: .7 + Math.random() * .4, color: color || '#ffffff',
    });
  }

  function burst(n, color) {
    if (reduce) return;
    for (let i = 0; i < n; i++) setTimeout(() => spawnShooting(i % 2 ? '#ffffff' : color), i * 550 + Math.random() * 300);
  }

  function hexToRgb(h) {
    const v = parseInt(h.replace('#', ''), 16);
    return `${v >> 16 & 255},${v >> 8 & 255},${v & 255}`;
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    ctx.clearRect(0, 0, W, H);

    // 星：時間が伸びるほど増えて明るく
    const vis = Math.min(1, Math.max(.12, (minutes + 10) / 150));
    for (const s of stars) {
      if (s.rank > .2 + vis * .8) continue;
      const tw = reduce ? .8 : .55 + .45 * Math.sin(t * s.sp + s.ph);
      ctx.globalAlpha = tw * vis * (1 - s.y * .7);
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 6.28); ctx.fill();
    }

    // 光の粒：勉強中は科目の色でふわっと昇っていく
    const running = state.running;
    const col = running ? subById(running.sub).color : '#fff1d6';
    const target = reduce ? 0 : running ? 46 : 14;
    if (dust.length < target && Math.random() < .3) {
      dust.push({ x: Math.random() * W, y: H + 10, vy: 12 + Math.random() * 26, r: 1 + Math.random() * 2.4, ph: Math.random() * 6.28, color: col, life: 0 });
    }
    for (let i = dust.length - 1; i >= 0; i--) {
      const p = dust[i];
      p.life += dt; p.y -= p.vy * dt; p.x += Math.sin(t * .8 + p.ph) * 10 * dt;
      if (p.y < H * .2 || dust.length > target + 10) { dust.splice(i, 1); continue; }
      const a = Math.min(1, p.life) * Math.min(1, (p.y - H * .2) / (H * .3));
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `rgba(${hexToRgb(p.color)},${.85 * a})`);
      g.addColorStop(1, `rgba(${hexToRgb(p.color)},0)`);
      ctx.globalAlpha = 1; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.28); ctx.fill();
    }

    // 流れ星：2時間をこえるとときどき、3時間・5時間でもっと
    if (!reduce) {
      const rate = minutes >= 300 ? .16 : minutes >= 180 ? .08 : minutes >= 120 ? .03 : 0;
      if (Math.random() < rate * dt) spawnShooting(running ? col : '#ffffff');
    }
    for (let i = shooting.length - 1; i >= 0; i--) {
      const s = shooting[i];
      s.life += dt;
      if (s.life > s.max) { shooting.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      const k = s.life / s.max;
      const a = k < .15 ? k / .15 : 1 - (k - .15) / .85;
      const len = .22 * Math.min(1, s.life * 4); // しっぽは流れながら伸びる
      const tx = s.x - s.vx * len, ty = s.y - s.vy * len;
      const g = ctx.createLinearGradient(s.x, s.y, tx, ty);
      g.addColorStop(0, `rgba(255,255,255,${a})`);
      g.addColorStop(.25, `rgba(${hexToRgb(s.color)},${a * .7})`);
      g.addColorStop(1, `rgba(${hexToRgb(s.color)},0)`);
      ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(tx, ty); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return { setMinutes, burst };
})();

function updateSky(totalMin) { sky.setMinutes(totalMin); }

/* ---------- 動かす ---------- */
renderAll();
setInterval(() => {
  if (document.hidden) return;
  maybeOmikuji(); // 開いたまま朝4時をこえたとき用
  renderToday(false);
  if (currentView === 'calendar' && state.running) renderCalendar();
  if (currentView === 'review' && state.running) renderReview();
}, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { renderAll(); maybeOmikuji(); } });
maybeOmikuji();

// ホーム画面アプリとして、電波がなくても開けるように
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

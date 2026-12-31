{
/* ---------- хранилище на устройстве ---------- */
const LS = {
  get(k, d) { try { const v = localStorage.getItem('uchigrad-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('uchigrad-' + k, JSON.stringify(v)); } catch (e) { } }
};
const $ = id => document.getElementById(id);
const COLORS = ['#ffd23f', '#ff5fa2', '#4cc9f0', '#7bd389', '#ffa94d', '#b69cff'];

let STARS = LS.get('stars', {});
let GRADE = LS.get('grade', 0);
let HERO = LS.get('hero', '');
let SOUND = LS.get('sound', true);
let VOICE = LS.get('voice', true);
let STREAK = LS.get('streak', { n: 0, day: '' });
let GEMS = LS.get('gems', 0), SUIT = LS.get('suit', 'classic'), OWNED = LS.get('suits', ['classic']);
let CODE_DONE = LS.get('code', []), BEST = LS.get('best', 0), LAB = LS.get('lab', LAB_EXAMPLES[2].code);
let CITYG = LS.get('city', null), CITY_ENDS = LS.get('cityends', []);
function addGems(n) { if (!n) return; GEMS += n; LS.set('gems', GEMS); }
const gemsWord = n => plural(n, ['кристалл', 'кристалла', 'кристаллов']);

const dayStr = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const today = () => dayStr(new Date());
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayStr(d); };
function markActive() {
  const t = today();
  if (STREAK.day === t) return;
  STREAK = { n: STREAK.day === yesterday() ? STREAK.n + 1 : 1, day: t };
  LS.set('streak', STREAK);
}
const streakNow = () => (STREAK.day === today() || STREAK.day === yesterday()) ? STREAK.n : 0;

/* ---------- звёзды: устройство + база на claude.ai ---------- */
let progressDoc = null;
function saveStars(id, n) {
  if ((STARS[id] || 0) >= n) return;
  STARS[id] = n;
  LS.set('stars', STARS);
  if (progressDoc) progressDoc.set({ stars: { ...STARS } }).catch(() => { });
}
(async () => {
  const db = await window.claude?.use?.('db');
  if (!db) return;
  const doc = db.doc('progress/main');
  try {
    const snap = await Promise.race([doc.get(), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 10000))]);
    if (snap.exists) { const s = snap.data().stars || {}; for (const k in s) STARS[k] = Math.max(STARS[k] || 0, s[k]); }
    progressDoc = doc;
    if (!route().topic) render();
  } catch (e) { }
})();

/* ---------- данные ---------- */
const SUBJ = [
  { k: 'math', n: 'Математика', c: '#ffd23f', gal: 'Галактика Математики' },
  { k: 'rus', n: 'Русский язык', c: '#4cc9f0', gal: 'Галактика Русского языка' },
  { k: 'world', n: 'Окружающий мир', c: '#7bd389', gal: 'Галактика Окружающего мира' },
  { k: 'eng', n: 'Английский', c: '#ff8fab', gal: 'Галактика Английского' },
  { k: 'read', n: 'Чтение', c: '#ffa94d', gal: 'Галактика Чтения' }
];
const GROUPS = {
  1: [['Где что стоит', ['space', 'odd', 'lines', 'shapes']], ['Числа до 10', ['count', 'compare', 'compose', 'seq']], ['Сложение и вычитание', ['add10', 'partwhole', 'eq1', 'diff']], ['Числа до 20 и дальше', ['num20', 'add20', 'num100a']], ['Задачи и величины', ['tasks', 'mass']]],
  2: [['Числа до 100', ['num100', 'add100', 'column', 'cmpexpr']], ['Величины', ['length', 'money', 'time']], ['Задачи и выражения', ['tasks2', 'expr', 'eq2', 'seq2']], ['Умножение и деление', ['mulmean', 'mul23', 'mulall', 'mulprop']], ['Геометрия', ['angle', 'perim', 'area2']], ['Числа до 1000', ['num1000b']]],
  3: [['Умножение и деление', ['table', 'outtab', 'mulround', 'muldiv1', 'rem']], ['Выражения и уравнения', ['order', 'eq3', 'logic']], ['Большие числа', ['num1000', 'add1000', 'multi', 'roman']], ['Геометрия', ['area', 'formula', 'circle', 'volume']], ['Доли', ['frac', 'frac2']], ['Величины и задачи', ['units', 'calendar', 'motion']]]
};
// Темы всех предметов: TOPICS[предмет][класс] — список тем, GR[предмет][класс] — группы с номерами тем.
const TOPICS = { math: MATH }, GR = { math: GROUPS };
for (const [k, D] of [['rus', RUS], ['world', WORLD], ['eng', ENG], ['read', READ]]) {
  TOPICS[k] = {}; GR[k] = {};
  for (const g in D) { TOPICS[k][g] = D[g].flatMap(x => x[1]); GR[k][g] = D[g].map(([n, ts]) => [n, ts.map(t => t.id)]); }
}
const SUBJ_RE = SUBJ.map(x => x.k).join('|');
const tid = (s, g, t) => `g${g}-${s}-${t.id}`;
const topicsOf = (s, g) => (TOPICS[s] && TOPICS[s][g]) || [];
const topicById = (s, g, id) => topicsOf(s, g).find(t => t.id === id);
const gradeStars = (s, g) => topicsOf(s, g).reduce((a, t) => a + (STARS[tid(s, g, t)] || 0), 0);
const allStars = () => Object.values(STARS).reduce((a, b) => a + b, 0);
const plural = (n, f) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]; };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- картинки ---------- */
const star = on => `<svg class="st${on ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z"/></svg>`;
const stars3 = n => `<span class="s3" aria-label="${n} из 3 звёзд">${[1, 2, 3].map(i => star(i <= n)).join('')}</span>`;
const flame = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3-1-3 0-7 1-9z" fill="#ff8a3d"/><path d="M12 12c2 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" fill="#ffd23f"/></svg>';
const rocket = '<svg class="rocket" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3c6 6 8 14 6 24h-12c-2-10 0-18 6-24z" fill="#fff"/><path d="M20 3c6 6 8 14 6 24h-6z" fill="#dcd3ff"/><circle cx="20" cy="15" r="4" fill="#4cc9f0" stroke="#2a1458" stroke-width="1.5"/><path d="M14 22l-6 8 7-2zM26 22l6 8-7-2z" fill="#ff5fa2"/><path d="M16 28l4 9 4-9z" fill="#ffd23f"/></svg>';

const HERO_NAME = { f: 'Вега', m: 'Орион' };
function hero(mood = 'happy', size = 96, sex = HERO || 'f', suit = SUIT) {
  // Взрослый космонавт в полный рост: шлем со стеклом, скафандр, рюкзак, ботинки.
  const su = SUITS.find(x => x.id === suit) || SUITS[0], skin = '#f1c9a5', glove = su.glove;
  const hair = sex === 'f'
    ? '<path d="M39.5 23q-1-12 8.5-12t8.5 12v7q-2-3-2.5-8-5-3-12-1.5-.5 6-2.5 9.5z" fill="#5a3220"/>'
    : '<path d="M40.5 20.5q.5-9 7.5-9t7.5 9q-2.5-3.5-7.5-3.8-5 .3-7.5 3.8z" fill="#3b2a20"/>';
  const lash = sex === 'f' ? '<path d="M43.4 21l-1-1M52.6 21l1-1" stroke="#2a1458" stroke-width=".8"/>' : '';
  const brows = mood === 'think' ? '<path d="M43.5 18.6l3-.8M49.5 17.6l3 1" stroke="#3b2a20" stroke-width="1" stroke-linecap="round"/>' : '<path d="M43.5 18.8h3M49.5 18.8h3" stroke="#3b2a20" stroke-width="1" stroke-linecap="round"/>';
  const mouth = mood === 'cheer' ? '<path d="M45.5 25.5q2.5 3.6 5 0z" fill="#7a2e3a"/>'
    : mood === 'think' ? '<path d="M46.5 26.5h3" stroke="#7a2e3a" stroke-width="1.2" stroke-linecap="round"/>'
    : '<path d="M45.8 25.6q2.2 1.8 4.4 0" stroke="#7a2e3a" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
  const L = '<path d="M33 40 25 60" stroke="#e9e5fb" stroke-width="8" stroke-linecap="round"/><circle cx="24.5" cy="62" r="4.5" fill="' + glove + '"/>';
  const R = mood === 'cheer' ? '<path d="M63 40 74 22" stroke="#e9e5fb" stroke-width="8" stroke-linecap="round"/><circle cx="75" cy="19.5" r="4.5" fill="' + glove + '"/>'
    : mood === 'think' ? '<path d="M63 40 70 52 58 37" stroke="#e9e5fb" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="57" cy="36" r="4.5" fill="' + glove + '"/>'
    : '<path d="M63 40 71 60" stroke="#e9e5fb" stroke-width="8" stroke-linecap="round"/><circle cx="71.5" cy="62" r="4.5" fill="' + glove + '"/>';
  return `<svg class="kos ${mood}" width="${size}" height="${size}" viewBox="0 0 96 96" aria-hidden="true">
    <ellipse cx="48" cy="93" rx="18" ry="2.5" fill="rgba(0,0,0,.28)"/>
    <rect x="29" y="34" width="38" height="30" rx="6" fill="#bdb2ea"/>
    <rect x="36.5" y="64" width="10" height="21" rx="4" fill="#f4f2ff"/><rect x="49.5" y="64" width="10" height="21" rx="4" fill="#dcd5f7"/>
    <rect x="34.5" y="83" width="13" height="8" rx="3" fill="${glove}"/><rect x="48.5" y="83" width="13" height="8" rx="3" fill="${glove}"/>
    ${L}
    <rect x="33" y="34" width="30" height="34" rx="9" fill="#f4f2ff"/><path d="M48 34h6a9 9 0 0 1 9 9v16a9 9 0 0 1-9 9h-6z" fill="#dcd5f7"/>
    <rect x="33" y="58" width="30" height="5" fill="#cfc6f5"/>
    <rect x="41" y="42" width="14" height="10" rx="2" fill="${su.panel}"/><circle cx="45" cy="47" r="1.6" fill="#ffd23f"/><circle cx="51" cy="47" r="1.6" fill="#ff5fa2"/>
    <circle cx="37" cy="39" r="2.6" fill="${su.badge}"/>
    ${R}
    <rect x="40" y="31" width="16" height="5" rx="2" fill="#cfc6f5"/>
    <circle cx="48" cy="20" r="15" fill="#f4f2ff"/><path d="M48 5a15 15 0 0 1 0 30 11 15 0 0 0 0-30z" fill="#dcd5f7"/>
    <ellipse cx="48" cy="21" rx="11" ry="10" fill="#2b1d6e"/>
    <ellipse cx="48" cy="22" rx="7.5" ry="8.5" fill="${skin}"/>${hair}
    <circle cx="45" cy="21.6" r="1.25" fill="#2a1458"/><circle cx="51" cy="21.6" r="1.25" fill="#2a1458"/>${lash}${brows}
    <circle cx="43.3" cy="24.5" r="1.3" fill="#ff8fab" opacity=".7"/><circle cx="52.7" cy="24.5" r="1.3" fill="#ff8fab" opacity=".7"/>${mouth}
    <path d="M38.5 16q2.5-6 8-7.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".5"/><circle cx="61.5" cy="15" r="1.8" fill="#ffd23f"/></svg>`;
}
const say = (mood, html, cls = '') => `<div class="say ${cls}">${hero(mood, 64)}<div class="bub">${html}</div></div>`;

/* ---------- звук и конфетти ---------- */
let AC;
function beep(ok) {
  if (!SOUND) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime;
    (ok ? [660, 880, 1320] : [392, 330]).forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain(), s = t + i * .09;
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(ok ? .15 : .08, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + .28);
      o.connect(g); g.connect(AC.destination); o.start(s); o.stop(s + .3);
    });
  } catch (e) { }
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div');
  box.className = 'conf';
  for (let i = 0; i < 30; i++) {
    const s = document.createElement('i');
    s.style.left = (10 + Math.random() * 80) + '%';
    s.style.background = COLORS[i % COLORS.length];
    s.style.animationDelay = (Math.random() * .25) + 's';
    s.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 1800);
}

/* ---------- голос космонавта (встроенные голоса устройства) ---------- */
const HAS_TTS = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
let VOICES = [], VEN = [];
function loadVoices() { try { const all = speechSynthesis.getVoices(); VOICES = all.filter(v => /^ru/i.test(v.lang)); VEN = all.filter(v => /^en/i.test(v.lang)); } catch (e) { } }
if (HAS_TTS) { loadVoices(); try { speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) { } }
const FEM = /milena|katya|katerina|alena|alyona|irina|anna|elena|svetlana|daria|darya|marina|olga|samantha|karen|moira|tessa|victoria|allison|ava|susan|zoe|serena|kate|fiona|female|милена|катя|алёна|ирина|елена|светлана|дарья|ольга|женск/i;
const MAL = /yuri|yury|pavel|dmitri|dmitry|maxim|ivan|aleksandr|alexander|daniel|alex|fred|tom|aaron|arthur|oliver|rishi|\bmale|юрий|павел|дмитрий|максим|иван|мужск/i;
const GOOD = /enhanced|premium|natural|neural|улучш/i;
function pickVoice(sex, VOICES) {
  const want = sex === 'f' ? FEM : MAL, other = sex === 'f' ? MAL : FEM;
  const fits = v => want.test(v.name) && !(sex === 'f' && MAL.test(v.name));
  // сначала улучшенные голоса: они звучат живее
  return VOICES.find(v => fits(v) && GOOD.test(v.name)) || VOICES.find(fits) || VOICES.find(v => GOOD.test(v.name) && !other.test(v.name)) || VOICES.find(v => !other.test(v.name)) || VOICES[0] || null;
}
const ORDA = { 2: 'вторую', 3: 'третью', 4: 'четвёртую', 5: 'пятую', 6: 'шестую', 7: 'седьмую', 8: 'восьмую', 9: 'девятую', 10: 'десятую' };
const ORD = { 2: 'вторая', 3: 'третья', 4: 'четвёртая', 5: 'пятая', 6: 'шестая', 7: 'седьмая', 8: 'восьмая', 9: 'девятая', 10: 'десятая' };
function toSpeech(html) {
  return String(html).replace(/<\/?(b|i|em|small)>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&gt;/g, ' больше ').replace(/&lt;/g, ' меньше ').replace(/&amp;/g, ' и ')
    .replace(/[─]+/g, ' ').replace(/Найди 1\/(\d+)/g, (m, d) => 'Найди одну ' + (ORDA[d] || d)).replace(/1\/(\d+)/g, (m, d) => 'одна ' + (ORD[d] || d)).replace(/·/g, ' умножить на ').replace(/\s:\s/g, ' разделить на ').replace(/\s>\s/g, ' больше ').replace(/\s<\s/g, ' меньше ').replace(/км\/ч/g, 'километров в час').replace(/ост\./g, 'остаток')
    .replace(/−/g, ' минус ').replace(/\+/g, ' плюс ').replace(/=\s*\?/g, ' равно сколько? ').replace(/=/g, ' равно ').replace(/(\d)\s*\?\s*(\d)/g, '$1, какой знак, $2')
    .replace(/(^|\s)x(?=[\s,.?!]|$)/g, '$1икс').replace(/«|»/g, '').replace(/\s+/g, ' ').trim();
}
// Настроение фразы меняет высоту и скорость голоса, а каждое предложение звучит по-своему.
const MOOD = { cheer: [0.18, 1.08], think: [-0.05, 0.9], explain: [0, 0.93], ask: [0.04, 0.97], calm: [0, 0.97] };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function speak(html, mood = 'calm') {
  if (!VOICE || !HAS_TTS || !HERO) return;
  try {
    speechSynthesis.cancel();
    // если подходящего голоса нет, один и тот же голос делаем выше для Веги и ниже для Ориона
    const voiceOf = list => { const v = pickVoice(HERO, list), exact = v && (HERO === 'f' ? FEM : MAL).test(v.name); return { v, base: HERO === 'f' ? (exact ? 1.1 : 1.45) : (exact ? 0.95 : 0.62) }; };
    const RU = voiceOf(VOICES), EN = voiceOf(VEN);
    // на уроках английского английские слова читает английский голос
    const en = route().s === 'eng';
    let [mp, mr] = MOOD[mood] || MOOD.calm;
    if (mood === 'cheer') { const k = Math.min(S.streak || 0, 6); mp += k * 0.02; mr += k * 0.01; }
    const parts = toSpeech(html).match(/[^.!?]+[.!?…]*/g) || [];
    parts.forEach((txt, i) => {
      txt = txt.trim();
      if (!txt) return;
      const end = txt.slice(-1), wave = [0, 0.06, -0.04, 0.03][i % 4];
      const segs = en ? txt.split(/([A-Za-z][A-Za-z'’-]*(?:[ ]+[A-Za-z][A-Za-z'’-]*)*)/) : [txt];
      segs.forEach((sg, j) => {
        if (!/[0-9A-Za-zА-Яа-яЁё]/.test(sg)) return;
        const isEn = en && j % 2 === 1, V = isEn ? EN : RU;
        const u = new SpeechSynthesisUtterance(sg.trim());
        u.lang = isEn ? 'en-US' : 'ru-RU';
        if (V.v) u.voice = V.v;
        // у Ориона голос меняется мягче и не уходит вверх, у Веги не становится писклявым
        const k = HERO === 'f' ? 1 : 0.55, top = HERO === 'f' ? 1.4 : 1.1;
        u.pitch = clamp(V.base + k * (mp + wave + (end === '!' ? 0.14 : end === '?' ? 0.1 : 0)), 0.5, top);
        // английские слова звучат чуть медленнее, чтобы их было легко расслышать
        u.rate = clamp(mr + (end === '!' ? 0.06 : 0) + (i === 0 && mood === 'cheer' ? 0.05 : 0) - (isEn ? 0.12 : 0), 0.7, 1.3);
        speechSynthesis.speak(u);
      });
    });
  } catch (e) { }
}
const speakTask = () => { const T = curTask(); if (T) speak((Math.random() < .4 ? phrase('ask', P.ask) + ' ' : '') + (T.say || T.q), 'ask'); };
const speakExplain = () => { const t = route().topic; if (t) speak(`${t.t}! ${phrase('explain', P.explain)} ${t.ex}`, 'explain'); };

/* ---------- маршруты ---------- */
function route() {
  const h = location.hash.slice(1);
  let m;
  if (h === 'games' || h === 'code' || h === 'me') return { v: h };
  if (h === 'games-stihii') return { v: 'stihii' };
  if (h === 'games-squad') return { v: 'squad' };
  if (h === 'games-city') return { v: 'city' };
  if (h === 'games-count') return { v: 'count' };
  if (h === 'code-lab') return { v: 'lab' };
  if ((m = h.match(/^code-(\d+)$/)) && LEVELS[m[1] - 1]) return { v: 'level', n: m[1] - 1 };
  if ((m = h.match(new RegExp(`^g([1-3])-(${SUBJ_RE})$`))) && topicsOf(m[2], m[1]).length) return { v: 'map', g: +m[1], s: m[2] };
  if ((m = h.match(new RegExp(`^g([1-3])-(${SUBJ_RE})-([a-z0-9]+)$`)))) { const t = topicById(m[2], m[1], m[3]); if (t) return { v: 'topic', g: +m[1], s: m[2], topic: t }; }
  return { v: 'home' };
}
const navOf = v => ({ home: 'learn', map: 'learn', topic: 'learn', stihii: 'games', count: 'games', city: 'games', squad: 'games', level: 'code', lab: 'code' }[v] || v);

/* ---------- состояние ---------- */
let S = { tab: 'explain', inp: '', streak: 0 };
function newTask() { S.task = route().topic.gen(); S.tries = 0; S.fb = null; S.done = false; S.inp = ''; }
function startTest() { const t = route().topic; S.test = { i: 0, right: 0, tasks: Array.from({ length: 10 }, () => t.gen()) }; S.fb = null; S.done = false; S.inp = ''; }
const curTask = () => S.tab === 'train' ? S.task : S.test && S.test.tasks[S.test.i];

function nextTopic(s, g) {
  for (const [, ids] of GR[s][g]) for (const id of ids) { const t = topicById(s, g, id); if (!STARS[tid(s, g, t)]) return t; }
  return null;
}

/* ---------- экраны ---------- */
function render() {
  const R = route();
  const onb = !GRADE || !HERO;
  document.body.classList.toggle('onb', onb);
  SQUAD.stop();
  $('stars').innerHTML = `${star(true)}<b>${allStars()}</b>`;
  const sn = streakNow();
  $('streak').innerHTML = `${flame}<b>${sn}</b>`;
  $('streak').title = `${sn} ${plural(sn, ['день', 'дня', 'дней'])} подряд`;
  $('gems').innerHTML = `${gemIcon}<b>${GEMS}</b>`;
  $('gems').title = `${GEMS} ${gemsWord(GEMS)}`;
  for (const b of document.querySelectorAll('#nav a')) b.setAttribute('aria-current', b.dataset.n === navOf(R.v) ? 'page' : 'false');
  $('main').innerHTML = onb ? onboarding() : { home, map, topic, games, code, me, stihii, count: countGame, city, squad: () => '', level, lab }[R.v](R);
  if (R.v === 'squad' && !onb) SQUAD.mount($('main'), { sound: () => SOUND, speak: t => speak(t), load: () => LS.get('squad', null), save: g => LS.set('squad', g), gem: () => addGems(1) });
  document.title = R.v === 'topic' ? `${R.topic.t} · Учиград` : 'Учиград';
}

function onboarding() {
  if (!HERO) return `<div class="onbox"><h1>Привет!</h1>
  <p class="lead">Добро пожаловать в Учиград. Выбери космонавта, с которым полетишь по планетам знаний:</p>
  <div class="heroes">${['f', 'm'].map(x => `<button type="button" class="herobtn" data-hero="${x}">${hero('cheer', 150, x)}<b>${HERO_NAME[x]}</b><small>${x === 'f' ? 'девочка' : 'мальчик'}</small></button>`).join('')}</div></div>`;
  return `<div class="onbox">${hero('cheer', 150)}
  <h1>Привет! Я ${HERO_NAME[HERO]}</h1>
  <p class="lead">Я космонавт Учиграда. Мы вместе полетим по планетам знаний: я объясню, потренирую и порадуюсь вместе с тобой. В каком ты классе?</p>
  <div class="grades">${Array.from({ length: 11 }, (_, i) => i + 1).map(g => g <= 3 ? `<button type="button" class="grade" data-grade="${g}"><b>${g}</b><small>класс</small></button>` : `<span class="grade off"><b>${g}</b><small>скоро</small></span>`).join('')}</div>
  <p class="small">Это запоминается только на этом устройстве. Поменять можно в разделе «Я».</p>
  <button type="button" class="backl" data-hero="">← Выбрать другого космонавта</button></div>`;
}

function home() {
  const g = GRADE, last = LS.get('last', ''), m = last.match(/^g([1-3])-([a-z]+)-([a-z0-9]+)$/);
  const lt = m && topicById(m[2], m[1], m[3]);
  const nt = nextTopic('math', g);
  let cont = '';
  if (lt) cont = `<a class="cont" href="#${last}"><span><small>Продолжить</small><b>${esc(lt.t)}</b></span><em>Вперёд</em></a>`;
  else if (nt) cont = `<a class="cont" href="#${tid('math', g, nt)}"><span><small>Начни отсюда</small><b>${esc(nt.t)}</b></span><em>Полетели</em></a>`;
  const planet = (x, cls) => { const got = gradeStars(x.k, g), max = topicsOf(x.k, g).length * 3;
    return `<a class="planet${cls}" href="#g${g}-${x.k}" style="--c:${x.c}"><span class="ball"></span><span class="ptxt"><b>${x.n}</b><small>${star(true)} ${got} из ${max}</small></span></a>`; };
  return `<div class="hi">${hero('happy', 96)}<div><h1>Привет!</h1><p class="lead">Полетели учиться? Ты в ${g} классе.</p></div></div>
  ${cont}
  <h2>Предметы</h2>
  <div class="galaxy">
    ${planet(SUBJ[0], ' big')}
    ${SUBJ.slice(1).filter(x => topicsOf(x.k, g).length).map(x => planet(x, '')).join('')}
  </div>`;
}

function map(R) {
  const g = R.g, S_ = R.s, list = topicsOf(S_, g), nt = nextTopic(S_, g), got = gradeStars(S_, g), max = list.length * 3;
  let n = 0;
  const groups = GR[S_][g].map(([name, ids], gi) => `<section class="grp"><h2>${name}</h2><div class="orbit">${ids.map(id => {
    const t = topicById(S_, g, id), s = STARS[tid(S_, g, t)] || 0, now = nt && nt.id === id, c = COLORS[gi % COLORS.length];
    n++;
    return `<a class="pl${now ? ' now' : ''}${s === 3 ? ' done' : ''}" href="#${tid(S_, g, t)}" style="--c:${c}">
      <span class="ball">${s === 3 ? '✓' : n}${now ? rocket : ''}</span>
      <span class="txt"><b>${esc(t.t)}</b>${t.src ? '<em class="tag">Петерсон</em>' : ''}${stars3(s)}</span></a>`;
  }).join('')}</div></section>`).join('');
  return `<a class="backl" href="#">← Главная</a>
  <h1>${SUBJ.find(x => x.k === S_).gal}</h1><p class="lead">${g} класс · ${list.length} ${plural(list.length, ['планета', 'планеты', 'планет'])}</p>
  <div class="bar"><i style="width:${Math.round(got / max * 100)}%"></i></div><p class="small">${star(true)} ${got} из ${max} звёзд</p>
  ${groups}
  ${S_ === 'math' ? '<p class="small">Метка «Петерсон» — тема из учебников Петерсон для этого класса. По Моро её проходят позже.</p>' : ''}`;
}

function topic(R) {
  const t = R.topic;
  const tabs = [['explain', 'Объяснение'], ['train', 'Тренажёр'], ['test', 'Проверочная']];
  let body = '';
  if (S.tab === 'explain') body = `${say('happy', 'Давай разберёмся! Читай внимательно, а потом потренируемся.')}<div class="ex">${t.ex}</div><div class="go"><button class="btn" data-go="train" type="button">К тренажёру</button></div>`;
  if (S.tab === 'train') body = taskView(true);
  if (S.tab === 'test') body = S.test.i >= 10 ? testResult() : taskView(false);
  return `<a class="backl" href="#g${R.g}-${R.s}">← Галактика</a>
  <h1 class="tt">${esc(t.t)}</h1>
  <div class="tabs" role="tablist">${tabs.map(([k, n]) => `<button type="button" role="tab" aria-selected="${S.tab === k}" data-tab="${k}">${n}</button>`).join('')}</div>
  <section class="card">${body}</section>`;
}

function taskView(train) {
  const T = curTask(), locked = S.done;
  const head = train
    ? `<div class="meta"><span class="pill">${flame} Подряд без ошибок: <b>${S.streak}</b></span></div>`
    : `<div class="bar light"><i style="width:${S.test.i * 10}%"></i></div><div class="meta">Задание <b>${S.test.i + 1}</b> из 10</div>`;
  const answer = T.opts
    ? `<div class="opts${T.opts.some(o => o.length > 12) ? ' long' : ''}">${T.opts.map(o => `<button type="button" class="opt${locked && o === T.a ? ' right' : ''}" data-opt="${esc(o)}" ${locked ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>`
    : `<div class="disp${S.inp ? '' : ' empty'}" aria-live="polite">${S.inp ? esc(S.inp) : '?'}</div>
       <div class="pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map(k => `<button type="button" data-k="${k}" ${locked ? 'disabled' : ''} aria-label="${k === 'del' ? 'Стереть' : k === 'ok' ? 'Проверить' : k}" class="${k === 'ok' ? 'okk' : ''}">${k === 'del' ? '⌫' : k === 'ok' ? '✓' : k}</button>`).join('')}</div>`;
  const fb = S.fb ? say(S.fb.ok ? 'cheer' : 'think', S.fb.text + (S.fb.gem ? ` <span class="gemwin">${gemIcon}+${S.fb.gem}</span>` : ''), S.fb.ok ? 'ok' : 'hint') : '';
  const next = locked ? `<div class="go"><button class="btn" id="next" type="button">${!train && S.test.i === 9 ? 'Узнать результат' : 'Дальше'}</button></div>` : '';
  return `${head}<div class="q">${T.q}</div>${answer}${fb}${next}`;
}

function testResult() {
  const n = S.test.right, st = n >= 9 ? 3 : n >= 7 ? 2 : n >= 5 ? 1 : 0, mark = n >= 9 ? 5 : n >= 7 ? 4 : n >= 5 ? 3 : 2;
  return `<div class="result">${hero(st ? 'cheer' : 'happy', 120)}<div class="bigst">${stars3(st)}</div><p class="score">${n} из 10</p><p>Оценка: <b>${mark}</b></p><p>${S.test.word || P['r' + st][0]}</p>${S.test.gems ? `<p class="gemwin big">${gemIcon} +${S.test.gems} ${gemsWord(S.test.gems)}</p>` : ''}
  <div class="go"><button class="btn" data-go="test" type="button">Ещё раз</button><button class="btn alt" data-go="train" type="button">В тренажёр</button></div></div>`;
}

/* ---------- игры ---------- */
function games() {
  return `<div class="hi">${hero('cheer', 96)}<div><h1>Игры</h1><p class="lead">Играй и собирай кристаллы. На них в разделе «Я» покупают скафандры.</p></div></div>
  <div class="gcards">
    <a class="gcard" href="#games-squad" style="--c:#ffd23f"><span class="gic">${CITY.foeSvg('walk')}${hero('cheer', 50)}${CITY.foeSvg('run')}</span><b>Отряд</b><small>Бегай по бесконечному заброшенному городу, строй базу, находи людей и животных. Ты командир!</small></a>
    <a class="gcard" href="#games-stihii" style="--c:#e8452c"><span class="gic">${ELEM.slice(0, 3).map(elemSvg).join('')}</span><b>Пять стихий</b><small>Наша собственная карточная игра. Сразись с роботом! За победу 5 кристаллов.</small></a>
    <a class="gcard" href="#games-count" style="--c:#ffd23f"><span class="gic big">60</span><b>Быстрый счёт</b><small>Сколько примеров решишь за минуту? Рекорд: ${BEST}. За каждые 5 верных — кристалл.</small></a>
    <a class="gcard" href="#games-city" style="--c:#8fc79a"><span class="gic">${CITY.foeSvg('walk')}${CITY.foeSvg('run')}${CITY.foeSvg('big')}</span><b>Тихий город</b><small>Большая история: выживай среди зомби, спасай людей и раскрой тайну города. Открыто концовок: ${CITY_ENDS.length} из ${Object.keys(CITY.ENDS).length}.</small></a>
  </div>`;
}
function stihii() {
  const G = S.G || (S.G = stihiiNew());
  const card = k => { const e = k && elemBy(k); return e ? `<div class="ecard" style="--c:${e.c}">${elemSvg(e)}<i>${e.n}</i></div>` : '<div class="ecard ph"></div>'; };
  const pips = ELEM.map(e => `<div><div class="pips">${[0, 1, 2].map(i => `<i class="${i >= G.op[e.k] ? 'gone' : ''}" style="--c:${e.c}"></i>`).join('')}</div>${e.n}: ${G.op[e.k]}</div>`).join('');
  const hand = ELEM.map(e => { const n = G.me[e.k]; return `<button type="button" class="ehand" data-el="${e.k}" ${!n || G.over ? 'disabled' : ''} aria-label="${e.n}, осталось ${n}" style="--c:${e.c}">${elemSvg(e)}<i>${e.n}</i><span class="cnt">×${n}</span></button>`; }).join('');
  return `<a class="backl" href="#games">← Игры</a><h1>Пять стихий</h1>
  <div class="felt">
    <div class="srow"><span>Карты робота</span><b class="sc">Ты ${G.s[0]} : ${G.s[1]} Робот</b></div>
    <div class="op">${pips}</div>
    <div class="arena"><div class="slot">${card(G.po)}Робот</div><div class="vs">против</div><div class="slot">${card(G.pm)}Ты</div><p class="res">${G.msg}<small>${G.sub}</small></p></div>
    <div class="srow"><span>Твои карты</span><span>${G.over ? 'Партия окончена' : `Раунд ${G.r + 1} из 15`}</span></div>
    <div class="hand5">${hand}</div>
    ${G.over ? '<div class="go"><button class="btn" id="gnew" type="button">Сыграть ещё</button></div>' : ''}
  </div>
  <details class="rules"><summary>Правила и кто кого бьёт</summary><p>У каждого все 15 карт: по 3 каждой стихии. Ты выбираешь карту, робот свою, и вы открываете их одновременно. Сильная стихия получает очко. Если победить той же стихией два раза подряд, будет 2 очка, а три раза — 3 очка. Сыгранная карта уходит насовсем. Игра идёт до 10 очков или 15 раундов.</p>
  <div class="beats">${ELEM.map(e => `<div>${elemSvg(e)}<span><b>${e.n}</b> бьёт ${e.b.map(x => elemBy(x).acc).join(' и ')}</span></div>`).join('')}</div></details>`;
}
function playElem(k) {
  const G = S.G, before = G.s.slice(), res = stihiiPlay(G, k);
  if (G.s[0] > before[0]) beep(true); else if (G.s[1] > before[1]) beep(false);
  if (res) {
    const g = res === 'win' ? 5 : res === 'draw' ? 2 : 0; addGems(g);
    G.sub = res === 'win' ? `Победа за тобой! +${g} ${gemsWord(g)}` : res === 'draw' ? `Ничья! +${g} ${gemsWord(g)}` : 'Робот выиграл. Сыграем ещё раз?';
    if (res === 'win') confetti();
    speak(res === 'win' ? `Победа! Робот повержен со счётом ${G.s[0]} ${G.s[1]}!` : res === 'draw' ? 'Ничья! Вы с роботом равны.' : 'Робот выиграл. Ничего, в следующий раз получится!', res === 'lose' ? 'calm' : 'cheer');
  }
  render();
}

/* «Тихий город»: правила и рисунки в city.js, игра сохраняется после каждого хода */
function city() { return CITY.view(CITYG || (CITYG = CITY.fresh()), CITY_ENDS); }
function playCity(a) {
  const was = CITYG.mode;
  if (a === 'new') CITYG = CITY.fresh();
  else if (!CITY.act(CITYG, a)) return;
  const C = CITYG;
  if (C.mode === 'end' && was !== 'end') {
    const first = !CITY_ENDS.includes(C.end);
    if (first) { CITY_ENDS.push(C.end); LS.set('cityends', CITY_ENDS); }
    C.prize = first ? 15 : 3; addGems(C.prize); confetti();
  }
  LS.set('city', C);
  if (a === 'hit') beep(true); else if (C.mode === 'lose') beep(false);
  render();
  if (C.mode !== was || C.mode === 'msg') { scrollTo(0, 0); const t = CITY.voice(C); if (t) speak(t, C.mode === 'end' ? 'cheer' : 'explain'); else if (HAS_TTS) speechSynthesis.cancel(); }
}

let TIMER = 0;
function countGame() {
  const C = S.C, back = '<a class="backl" href="#games">← Игры</a><h1>Быстрый счёт</h1>';
  if (!C) return `${back}${say('cheer', `У тебя есть одна минута. Решай примеры как можно быстрее! За каждые 5 верных ответов — кристалл. Твой рекорд: <b>${BEST}</b>.`)}<div class="go"><button class="btn" id="cgo" type="button">Старт!</button></div>`;
  if (C.left <= 0) return `${back}<section class="card"><div class="result">${hero(C.ok ? 'cheer' : 'happy', 110)}<p class="score">${C.ok}</p><p>${C.rec ? 'Новый рекорд!' : `Рекорд: ${BEST}`}</p>${C.gems ? `<p class="gemwin big">${gemIcon} +${C.gems} ${gemsWord(C.gems)}</p>` : ''}<div class="go"><button class="btn" id="cgo" type="button">Ещё раз</button></div></div></section>`;
  return `${back}<section class="card"><div class="meta"><span class="pill">Осталось <b id="cleft">${C.left}</b> сек</span> <span class="pill">Верно: <b>${C.ok}</b></span></div><div class="q">${big(C.t.q + ' = ?')}</div><div class="opts">${C.t.opts.map(o => `<button type="button" class="opt" data-cg="${o}">${o}</button>`).join('')}</div></section>`;
}
function startCount() {
  clearInterval(TIMER);
  S.C = { left: 60, ok: 0, t: countTask(GRADE || 1) };
  const me = S;
  TIMER = setInterval(() => {
    if (S !== me || !S.C) { clearInterval(TIMER); return; }
    S.C.left--;
    if (S.C.left > 0) { const el = $('cleft'); if (el) el.textContent = S.C.left; return; }
    clearInterval(TIMER);
    const C = S.C; C.gems = Math.floor(C.ok / 5); addGems(C.gems);
    if (C.ok > BEST) { BEST = C.ok; LS.set('best', BEST); C.rec = true; }
    if (C.rec) confetti();
    render();
    speak(`Время вышло! Верных ответов: ${C.ok}. ${C.rec ? 'Это новый рекорд!' : ''}`, 'cheer');
  }, 1000);
  render();
}
function answerCount(o) {
  const C = S.C; if (!C || C.left <= 0) return;
  if (o === C.t.a) { C.ok++; beep(true); } else beep(false);
  C.t = countTask(GRADE || 1);
  render();
}

/* ---------- уроки программирования ---------- */
function code() {
  const done = CODE_DONE.length;
  return `<div class="hi">${hero('think', 96)}<div><h1>Код</h1><p class="lead">Учись программировать: управляй ракетой командами. Пройдено ${done} из ${LEVELS.length} уроков.</p></div></div>
  <div class="bar"><i style="width:${Math.round(done / LEVELS.length * 100)}%"></i></div>
  <h2>Уроки</h2><div class="orbit">${LEVELS.map((L, i) => { const ok = CODE_DONE.includes(i); return `<a class="pl${ok ? ' done' : ''}" href="#code-${i + 1}" style="--c:${COLORS[i % COLORS.length]}"><span class="ball">${ok ? '✓' : i + 1}</span><span class="txt"><b>${L.t}</b></span></a>`; }).join('')}</div>
  <h2>Мастерская</h2><a class="cont" href="#code-lab"><span><small>Настоящий код на JavaScript</small><b>Свои рисунки и игры</b></span><em>Открыть</em></a>`;
}
function level(R) {
  const i = R.n, L = LEVELS[i];
  if (S.prog === undefined) S.prog = L.pre || '';
  const W = L.map[0].length, A = S.anim, busy = A && !A.done;
  let [cx, cy] = A ? A.path[A.k] : [0, 0];
  if (!A) L.map.forEach((row, j) => { const x = row.indexOf('R'); if (x >= 0) { cx = x; cy = j; } });
  const seen = A ? A.path.slice(0, A.k + 1).map(p => p.join(',')) : [];
  const cells = L.map.map((row, y) => [...row].map((c, x) => { const vis = seen.includes(x + ',' + y);
    return `<div class="cell${vis ? ' seen' : ''}">${c === 'P' ? '<span class="pp"></span>' : ''}${c === '*' && !vis ? star(true) : ''}${c === '#' ? '<span class="ast"></span>' : ''}${x === cx && y === cy ? rocket : ''}</div>`; }).join('')).join('');
  const lines = progCode(S.prog), size = progSize(S.prog);
  const btns = ['↑', '↓', '←', '→'].map(m => `<button type="button" class="cmd" data-mv="${m}" aria-label="${MOVE_NAME[m]}" ${busy ? 'disabled' : ''}>${m}</button>`).join('')
    + (L.loop ? ['2', '3', '4', '5'].map(n => `<button type="button" class="cmd loop" data-mv="${n}" ${busy ? 'disabled' : ''}>повтори ${n}</button>`).join('') + `<button type="button" class="cmd loop" data-mv="E" ${busy ? 'disabled' : ''}>конец }</button>` : '');
  const next = S.lfb && S.lfb.ok ? (i + 1 < LEVELS.length ? `<div class="go"><a class="btn" href="#code-${i + 2}">Следующий урок</a></div>` : '<div class="go"><a class="btn" href="#code-lab">В Мастерскую</a></div>') : '';
  return `<a class="backl" href="#code">← Уроки</a><h1 class="tt">${i + 1}. ${L.t}</h1>
  ${say('think', L.learn)}
  <div class="lvl"><div class="grid" style="--w:${W}">${cells}</div>
  <div class="prog"><div class="ph2">Программа${L.max ? ` · команд ${size} из ${L.max}` : ''}</div><pre>${lines.length ? lines.map(esc).join('\n') : '// нажимай команды ниже'}</pre></div></div>
  <div class="cmds">${btns}</div>
  <div class="go"><button class="btn" id="run" type="button" ${busy ? 'disabled' : ''}>▶ Запуск</button><button class="btn alt" id="del" type="button" ${busy ? 'disabled' : ''}>⌫ Стереть</button><button class="btn alt" id="clr" type="button" ${busy ? 'disabled' : ''}>Очистить</button></div>
  ${S.lfb ? say(S.lfb.ok ? 'cheer' : 'think', S.lfb.text, S.lfb.ok ? 'ok' : 'hint') : ''}${next}`;
}
const LEVEL_END = {
  crash: 'Бум! Ракета врезалась в астероид. Найди ошибку в программе и запусти снова.',
  out: 'Ракета вылетела за край поля. Проверь направления стрелок.',
  stars: 'Планета достигнута, но собраны не все звёзды. Облети их все!',
  miss: 'Команды кончились, а до планеты ещё не долетели. Добавь команды.'
};
function runProg() {
  const i = route().n, L = LEVELS[i];
  if (!S.prog) { S.lfb = { ok: false, text: 'Сначала добавь в программу команды.' }; render(); speak(S.lfb.text, 'think'); return; }
  if (L.max && progSize(S.prog) > L.max) { S.lfb = { ok: false, text: `Слишком длинная программа: можно не больше ${L.max} команд. Попробуй цикл «повтори».` }; render(); speak(S.lfb.text, 'think'); return; }
  const res = runLevel(L, S.prog), me = S;
  S.lfb = null; S.anim = { path: res.path, k: 0, done: false };
  render();
  const step = () => {
    if (S !== me) return;
    if (S.anim.k < res.path.length - 1) { S.anim.k++; render(); setTimeout(step, 380); return; }
    S.anim.done = true;
    if (res.end === 'ok') {
      const first = !CODE_DONE.includes(i);
      if (first) { CODE_DONE.push(i); LS.set('code', CODE_DONE); addGems(3); }
      S.lfb = { ok: true, text: `Ура! Ракета долетела, программа работает!${first ? ` <span class="gemwin">${gemIcon}+3</span>` : ''}` };
      beep(true); confetti();
    } else { S.lfb = { ok: false, text: LEVEL_END[res.end] }; beep(false); }
    render(); speak(S.lfb.text, res.end === 'ok' ? 'cheer' : 'think');
  };
  setTimeout(step, 380);
}
function editProg(c) {
  if (S.anim && !S.anim.done) return;
  S.anim = null; S.lfb = null;
  if (c === 'del') S.prog = S.prog.slice(0, -1);
  else if (c === 'clr') S.prog = '';
  else if (S.prog.length < 40) S.prog += c;
  render();
}
function lab() {
  return `<a class="backl" href="#code">← Код</a><h1>Мастерская</h1>
  <p class="lead">Здесь пишут настоящий код на языке JavaScript. Выбери пример, поменяй числа и цвета и нажми «Запустить».</p>
  <div class="go">${LAB_EXAMPLES.map((e, i) => `<button type="button" class="btn alt" data-ex="${i}">${e.n}</button>`).join('')}</div>
  <textarea id="labcode" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Код">${esc(LAB)}</textarea>
  <div class="go"><button class="btn" id="labrun" type="button">▶ Запустить</button></div>
  ${S.labRun ? `<iframe class="labout" sandbox="allow-scripts" title="Что получилось" srcdoc="${esc(labPage(LAB))}"></iframe>` : ''}
  <details class="rules"><summary>Команды Мастерской</summary><p><b>фон(цвет)</b> — закрасить всё поле<br><b>круг(x, y, радиус, цвет)</b><br><b>квадрат(x, y, ширина, высота, цвет)</b><br><b>линия(x1, y1, x2, y2, цвет)</b><br><b>текст('слова', x, y, цвет, размер)</b><br><b>случайное(от, до)</b> — случайное число<br><b>расстояние(x1, y1, x2, y2)</b> — расстояние между точками<br><b>каждыйКадр(function () { … })</b> — повторять много раз в секунду, для анимаций и игр<br><b>нажатие(function (x, y) { … })</b> — что делать, когда нажали на поле</p><p>Поле размером 400 на 400 точек: x идёт вправо, y — вниз. Цвета пишут так: 'red', 'yellow' или '#ffd23f'.</p></details>`;
}
function me() {
  const sn = streakNow(), total = allStars();
  return `<div class="hi">${hero('happy', 96)}<div><h1>Я</h1><p class="lead">Твои успехи и настройки</p></div></div>
  <div class="stats"><div><b>${star(true)} ${total}</b><small>${plural(total, ['звезда', 'звезды', 'звёзд'])}</small></div><div><b>${flame} ${sn}</b><small>${plural(sn, ['день', 'дня', 'дней'])} подряд</small></div><div><b>${Object.values(STARS).filter(v => v === 3).length}</b><small>тем на 3 звезды</small></div><div><b>${gemIcon} ${GEMS}</b><small>${gemsWord(GEMS)}</small></div></div>
  <h2>Мой космонавт</h2>
  <div class="heroes small2">${['f', 'm'].map(x => `<button type="button" class="herobtn${x === HERO ? ' sel' : ''}" data-hero="${x}" aria-pressed="${x === HERO}">${hero('happy', 90, x)}<b>${HERO_NAME[x]}</b></button>`).join('')}</div>
  <h2>Магазин скафандров</h2>
  <p class="small">Кристаллы дают за верные ответы, проверочные, игры и уроки кода.</p>
  <div class="shop">${SUITS.map(x => { const own = OWNED.includes(x.id), on = SUIT === x.id;
    return `<div class="item${on ? ' sel' : ''}">${hero('happy', 80, HERO || 'f', x.id)}<b>${x.n}</b>${on ? '<small>Надет</small>' : own ? `<button class="btn alt" type="button" data-wear="${x.id}">Надеть</button>` : `<button class="btn" type="button" data-buy="${x.id}" ${GEMS < x.price ? 'disabled' : ''} aria-label="Купить за ${x.price} ${gemsWord(x.price)}">${gemIcon} ${x.price}</button>`}</div>`; }).join('')}</div>
  <h2>Мой класс</h2>
  <div class="grades small3">${[1, 2, 3].map(g => `<button type="button" class="grade${g === GRADE ? ' sel' : ''}" data-grade="${g}" aria-pressed="${g === GRADE}"><b>${g}</b><small>класс</small></button>`).join('')}</div>
  <h2>Настройки</h2>
  <button type="button" class="row" id="snd" aria-pressed="${SOUND}"><span>Звуки</span><em>${SOUND ? 'Включены' : 'Выключены'}</em></button>
  ${HAS_TTS ? `<button type="button" class="row" id="voice" aria-pressed="${VOICE}"><span>Голос космонавта</span><em>${VOICE ? 'Включён' : 'Выключен'}</em></button>` : '<div class="row"><span>Голос космонавта</span><em>на этом устройстве нет голосов</em></div>'}
  ${S.confirm
    ? `<div class="row warn"><span>Стереть все звёзды? Это нельзя отменить.</span><span class="go"><button class="btn alt" id="resetyes" type="button">Стереть</button><button class="btn" id="resetno" type="button">Не надо</button></span></div>`
    : `<button type="button" class="row" id="reset"><span>Начать заново</span><em>стереть звёзды</em></button>`}`;
}

/* ---------- фразы космонавта: каждая звучит снова только после всех остальных ---------- */
const BAGS = {}, LASTP = {};
function phrase(name, list) {
  let b = BAGS[name];
  if (!b || !b.length) {
    b = BAGS[name] = list.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    if (b.length > 1 && b[b.length - 1] === LASTP[name]) [b[0], b[b.length - 1]] = [b[b.length - 1], b[0]];
  }
  return (LASTP[name] = b.pop());
}
const P = {
  praise: ['Верно! Ты молодец!', 'Правильно! Летим дальше!', 'Отлично! Так держать!', 'Ура, верно!', 'Вот это да! Правильно!', 'Супер! Ты настоящий космонавт!', 'Точно в цель!', 'Здорово! Ещё одна звезда на нашем пути!', 'Блестяще! Так и надо!', 'Да! Ракета набирает скорость!', 'Великолепно! Центр управления доволен!', 'Есть! Абсолютно верно!', 'Космос! Это правильный ответ!', 'Браво, командир!', 'Ого! Вот это ответ!', 'Прекрасно! Двигатели на полную мощность!', 'Верно! С тобой можно лететь хоть на Марс!', 'Круто! Вот это скорость мысли!', 'Правильно! Даже звёзды аплодируют!', 'Ответ принят! Всё правильно!'],
  short: ['Верно!', 'Правильно!', 'Отлично!', 'Точно!', 'Супер!', 'Есть!', 'Да!', 'Браво!', 'Здорово!', 'В цель!'],
  miss1: ['Почти!', 'Чуть-чуть не так.', 'Хорошая попытка!', 'Не беда!', 'Ой, не совсем.', 'Давай подумаем вместе.', 'Близко, но не то.', 'Ничего, бывает.', 'Стоп, давай проверим.', 'Хм, почти получилось.'],
  again: ['Попробуй ещё раз!', 'Давай ещё разок!', 'У тебя получится!', 'Ещё одна попытка!', 'Я в тебя верю!', 'Смелее, пробуй снова!'],
  miss2: ['Ничего страшного!', 'Не расстраивайся!', 'Это было непросто.', 'Запомним этот пример.', 'Бывает и такое!', 'Ничего, разберёмся!'],
  testno: ['Не совсем. Правильный ответ', 'Мимо. Правильно будет', 'Ошибочка. Ответ', 'Не то. Правильно'],
  explain: ['Давай разберёмся.', 'Слушай внимательно!', 'Сейчас всё объясню.', 'Полетели изучать новую тему!', 'Это интересная тема!', 'Готовься, сейчас будет интересно!'],
  ask: ['Внимание, вопрос!', 'Следующее задание!', 'А вот такое?', 'Новая задача!', 'Попробуй вот это!', 'Посмотрим, как ты справишься!'],
  hello: ['Привет! Теперь с тобой полечу я, NAME!', 'Привет! Я NAME, полетели вместе!', 'Ура! Теперь твой космонавт — NAME!'],
  r0: ['Ничего страшного! Загляни в тренажёр, и в следующий раз получится лучше.', 'Не сдаёмся! Потренируемся и попробуем снова.', 'Каждый космонавт сначала тренируется. Давай ещё!'],
  r1: ['Неплохо! Ещё немного тренировки, и будет отлично.', 'Хорошее начало! Дальше будет ещё лучше.', 'Одна звезда уже наша! Идём за второй.'],
  r2: ['Хорошо! Почти всё получилось.', 'Две звезды! Почти идеально!', 'Отличный полёт! Чуть-чуть до трёх звёзд.'],
  r3: ['Ура! Ты знаешь эту тему на отлично!', 'Три звезды! Идеальная посадка!', 'Невероятно! Эта планета покорена!']
};
const STREAK_LINE = { 3: 'Три подряд! Ты в ударе!', 5: 'Пять подряд без ошибок! Это рекорд дня!', 7: 'Семь подряд! Ракета летит к звёздам!', 10: 'Десять подряд! Ты супер-космонавт!', 15: 'Пятнадцать подряд! Такого в нашей галактике ещё не было!' };

/* ---------- ответы ---------- */
function check(val) {
  const train = S.tab === 'train', T = curTask();
  const norm = x => String(x).trim().replace(/\s+/g, '');
  // варианты сравниваем точно (в лесу ≠ влесу), набранный ответ — без пробелов
  const ok = T.opts ? val === T.a : norm(val) === norm(T.a);
  if (ok) { beep(true); confetti(); markActive(); }
  else beep(false);
  if (train) {
    if (ok) { S.streak++; S.fb = { ok: true, text: STREAK_LINE[S.streak] || phrase('praise', P.praise), gem: 1 }; S.done = true; addGems(1); }
    else { S.tries++; S.streak = 0; S.inp = ''; if (S.tries === 1) S.fb = { ok: false, text: `${phrase('miss1', P.miss1)} Подсказка: ${T.hint} ${phrase('again', P.again)}` }; else { S.fb = { ok: false, text: `${phrase('miss2', P.miss2)} Правильный ответ: <b>${esc(T.a)}</b>. ${T.hint}` }; S.done = true; } }
  } else {
    if (ok) S.test.right++;
    S.fb = ok ? { ok: true, text: phrase('short', P.short) } : { ok: false, text: `${phrase('testno', P.testno)}: <b>${esc(T.a)}</b>.` };
    S.done = true;
  }
  speak(S.fb.text, ok ? 'cheer' : 'think');
  render();
}

function goNext() {
  if (S.tab === 'train') newTask();
  else {
    S.test.i++; S.fb = null; S.done = false; S.inp = '';
    if (S.test.i >= 10) { const R = route(), n = S.test.right; const st = n >= 9 ? 3 : n >= 7 ? 2 : n >= 5 ? 1 : 0; const id = tid(R.s, R.g, R.topic), was = STARS[id] || 0; S.test.gems = st * 2 + (st === 3 && was < 3 ? 10 : 0); addGems(S.test.gems); saveStars(id, st); if (n >= 7) confetti(); S.test.word = phrase('r' + st, P['r' + st]); speak(`${n} из 10! ${S.test.word}`, st >= 2 ? 'cheer' : 'calm'); }
  }
  render();
  if (S.tab === 'train' || S.test.i < 10) speakTask();
  const nx = $('next'); if (nx) nx.focus();
}

function key(k) {
  const T = curTask();
  if (!T || T.opts || S.done) return;
  if (k === 'del') S.inp = S.inp.slice(0, -1);
  else if (k === 'ok') { if (S.inp) check(S.inp); return; }
  else if (S.inp.length < 6) S.inp += k;
  render();
}

function setTab(k) {
  S.tab = k; S.confirm = false;
  if (k === 'train') newTask();
  if (k === 'test') startTest();
  render();
  if (k === 'explain') speakExplain(); else speakTask();
}

$('main').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.hero !== undefined) {
    HERO = b.dataset.hero; LS.set('hero', HERO); render();
    if (HERO) speak(GRADE ? phrase('hello', P.hello).replace('NAME', HERO_NAME[HERO]) : `Привет! Я ${HERO_NAME[HERO]}. Я космонавт Учиграда. Мы вместе полетим по планетам знаний! В каком ты классе?`, 'cheer');
    return;
  }
  if (b.dataset.grade) { GRADE = +b.dataset.grade; LS.set('grade', GRADE); if (location.hash && location.hash !== '#me') location.hash = ''; render(); return; }
  if (b.dataset.el) { playElem(b.dataset.el); return; }
  if (b.id === 'gnew') { S.G = stihiiNew(); render(); return; }
  if (b.id === 'cgo') { startCount(); speak('Поехали!', 'cheer'); return; }
  if (b.dataset.city) { playCity(b.dataset.city); return; }
  if (b.dataset.cg) { answerCount(b.dataset.cg); return; }
  if (b.dataset.mv) { editProg(b.dataset.mv); return; }
  if (b.id === 'del' || b.id === 'clr') { editProg(b.id); return; }
  if (b.id === 'run') { runProg(); return; }
  if (b.dataset.ex) { LAB = LAB_EXAMPLES[b.dataset.ex].code; LS.set('lab', LAB); S.labRun = true; render(); return; }
  if (b.id === 'labrun') { const t = $('labcode'); if (t) { LAB = t.value; LS.set('lab', LAB); } S.labRun = true; render(); return; }
  if (b.dataset.buy) {
    const x = SUITS.find(y => y.id === b.dataset.buy);
    if (x && GEMS >= x.price && !OWNED.includes(x.id)) { GEMS -= x.price; LS.set('gems', GEMS); OWNED.push(x.id); LS.set('suits', OWNED); SUIT = x.id; LS.set('suit', SUIT); confetti(); render(); speak(`Ура! Новый скафандр: ${x.n.toLowerCase()}!`, 'cheer'); }
    return;
  }
  if (b.dataset.wear) { SUIT = b.dataset.wear; LS.set('suit', SUIT); render(); return; }
  if (b.dataset.tab) setTab(b.dataset.tab);
  else if (b.dataset.go) setTab(b.dataset.go);
  else if (b.dataset.opt !== undefined) check(b.dataset.opt);
  else if (b.dataset.k) key(b.dataset.k);
  else if (b.id === 'next') goNext();
  else if (b.id === 'snd') { SOUND = !SOUND; LS.set('sound', SOUND); render(); }
  else if (b.id === 'voice') { VOICE = !VOICE; LS.set('voice', VOICE); if (!VOICE && HAS_TTS) speechSynthesis.cancel(); render(); if (VOICE) speak('Ура! Голос включён!', 'cheer'); }
  else if (b.id === 'reset') { S.confirm = true; render(); }
  else if (b.id === 'resetno') { S.confirm = false; render(); }
  else if (b.id === 'resetyes') { STARS = {}; LS.set('stars', STARS); LS.set('last', ''); if (progressDoc) progressDoc.set({ stars: {} }).catch(() => { }); S.confirm = false; render(); }
});

// код в Мастерской сохраняется, пока его пишут
$('main').addEventListener('input', e => { if (e.target.id === 'labcode') { LAB = e.target.value; LS.set('lab', LAB); } });

addEventListener('keydown', e => {
  if (route().v !== 'topic' || S.tab === 'explain' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (S.done && e.key === 'Enter') { e.preventDefault(); goNext(); return; }
  if (/^[0-9]$/.test(e.key)) key(e.key);
  else if (e.key === 'Backspace') { e.preventDefault(); key('del'); }
  else if (e.key === 'Enter') { e.preventDefault(); key('ok'); }
});

addEventListener('hashchange', () => {
  if (HAS_TTS) try { speechSynthesis.cancel(); } catch (e) { }
  clearInterval(TIMER);
  S = { tab: 'explain', inp: '', streak: 0 };
  if (route().v === 'topic') LS.set('last', location.hash.slice(1));
  render(); scrollTo(0, 0);
  if (route().v === 'topic') speakExplain();
  if (route().v === 'level') speak(LEVELS[route().n].learn, 'explain');
});

const start = d => { if (d && d.h === location.hash && d.S) S = d.S; if (route().v === 'topic') LS.set('last', location.hash.slice(1)); render(); };
window.claude?.hot?.snapshot(() => ({ h: location.hash, S }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}

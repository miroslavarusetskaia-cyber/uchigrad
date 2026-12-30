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
let SOUND = LS.get('sound', true);
let STREAK = LS.get('streak', { n: 0, day: '' });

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
  { k: 'math', n: 'Математика', c: '#ffd23f' },
  { k: 'rus', n: 'Русский язык', c: '#4cc9f0' },
  { k: 'world', n: 'Окружающий мир', c: '#7bd389' },
  { k: 'eng', n: 'Английский', c: '#ff8fab' },
  { k: 'read', n: 'Чтение', c: '#ffa94d' }
];
const GROUPS = {
  1: [['Где что стоит', ['space', 'odd', 'lines', 'shapes']], ['Числа до 10', ['count', 'compare', 'compose', 'seq']], ['Сложение и вычитание', ['add10', 'partwhole', 'eq1', 'diff']], ['Числа до 20 и дальше', ['num20', 'add20', 'num100a']], ['Задачи и величины', ['tasks', 'mass']]],
  2: [['Числа до 100', ['num100', 'add100', 'column', 'cmpexpr']], ['Величины', ['length', 'money', 'time']], ['Задачи и выражения', ['tasks2', 'expr', 'eq2', 'seq2']], ['Умножение и деление', ['mulmean', 'mul23', 'mulall', 'mulprop']], ['Геометрия', ['angle', 'perim', 'area2']], ['Числа до 1000', ['num1000b']]],
  3: [['Умножение и деление', ['table', 'outtab', 'mulround', 'muldiv1', 'rem']], ['Выражения и уравнения', ['order', 'eq3', 'logic']], ['Большие числа', ['num1000', 'add1000', 'multi', 'roman']], ['Геометрия', ['area', 'formula', 'circle', 'volume']], ['Доли', ['frac', 'frac2']], ['Величины и задачи', ['units', 'calendar', 'motion']]]
};
const tid = (g, t) => `g${g}-math-${t.id}`;
const topicById = (g, id) => MATH[g].find(t => t.id === id);
const gradeStars = g => MATH[g].reduce((a, t) => a + (STARS[tid(g, t)] || 0), 0);
const allStars = () => Object.values(STARS).reduce((a, b) => a + b, 0);
const plural = (n, f) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]; };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- картинки ---------- */
const star = on => `<svg class="st${on ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z"/></svg>`;
const stars3 = n => `<span class="s3" aria-label="${n} из 3 звёзд">${[1, 2, 3].map(i => star(i <= n)).join('')}</span>`;
const flame = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3-1-3 0-7 1-9z" fill="#ff8a3d"/><path d="M12 12c2 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" fill="#ffd23f"/></svg>';
const rocket = '<svg class="rocket" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3c6 6 8 14 6 24h-12c-2-10 0-18 6-24z" fill="#fff"/><path d="M20 3c6 6 8 14 6 24h-6z" fill="#dcd3ff"/><circle cx="20" cy="15" r="4" fill="#4cc9f0" stroke="#2a1458" stroke-width="1.5"/><path d="M14 22l-6 8 7-2zM26 22l6 8-7-2z" fill="#ff5fa2"/><path d="M16 28l4 9 4-9z" fill="#ffd23f"/></svg>';

function hero(mood = 'happy', size = 96) {
  // Ника — девочка-космонавт: шлем со стеклом, внутри лицо с чёлкой.
  const ey = mood === 'think' ? 43 : 45, py = mood === 'think' ? -1.5 : 0;
  const mouth = mood === 'cheer' ? '<path d="M43 50q5 7 10 0z" fill="#7a2e3a"/>'
    : mood === 'think' ? '<ellipse cx="50" cy="51.5" rx="2.2" ry="1.8" fill="#7a2e3a"/>'
    : '<path d="M43 50q5 5 10 0" stroke="#7a2e3a" stroke-width="2" fill="none" stroke-linecap="round"/>';
  const arms = mood === 'cheer'
    ? '<path d="M31 68 16 50M65 68 80 50" stroke="#e9e5fb" stroke-width="9" stroke-linecap="round"/><circle cx="15" cy="48" r="6" fill="#ff5fa2"/><circle cx="81" cy="48" r="6" fill="#ff5fa2"/>'
    : '<path d="M31 70 22 82M65 70 74 82" stroke="#e9e5fb" stroke-width="9" stroke-linecap="round"/><circle cx="21" cy="84" r="6" fill="#ff5fa2"/><circle cx="75" cy="84" r="6" fill="#ff5fa2"/>';
  return `<svg class="kos ${mood}" width="${size}" height="${size}" viewBox="0 0 96 96" aria-hidden="true">
    <ellipse cx="48" cy="93" rx="20" ry="3" fill="rgba(0,0,0,.25)"/>${arms}
    <rect x="30" y="60" width="36" height="30" rx="13" fill="#f4f2ff"/><path d="M48 60h18v17a13 13 0 0 1-13 13h-5z" fill="#dcd5f7"/>
    <rect x="40" y="68" width="16" height="9" rx="3" fill="#4cc9f0"/><circle cx="44" cy="72.5" r="1.8" fill="#ffd23f"/><circle cx="51" cy="72.5" r="1.8" fill="#ff5fa2"/>
    <path d="M48 12V4" stroke="#cfc6f5" stroke-width="3"/><circle cx="48" cy="4" r="4" fill="#ff5fa2"/>
    <circle cx="48" cy="40" r="29" fill="#f4f2ff"/><path d="M48 11a29 29 0 0 1 0 58 22 29 0 0 0 0-58z" fill="#dcd5f7"/>
    <ellipse cx="48" cy="42" rx="22" ry="19" fill="#2b1d6e"/>
    <circle cx="48" cy="45" r="14" fill="#ffd9b8"/>
    <path d="M34 44q1-14 14-14t14 14q-4-7-9-8q-2 4-5 5q1-3 0-5q-6 2-14 8z" fill="#7a4428"/><path d="M55 33l5-3v6zM55 33l-5-3v6z" fill="#ff5fa2"/><circle cx="55" cy="33" r="1.6" fill="#ffd23f"/>
    <circle cx="43" cy="${ey}" r="2.6" fill="#2a1458"/><circle cx="53" cy="${ey}" r="2.6" fill="#2a1458"/>
    <circle cx="43.8" cy="${ey - 0.9 + py}" r="0.9" fill="#fff"/><circle cx="53.8" cy="${ey - 0.9 + py}" r="0.9" fill="#fff"/>
    <circle cx="39" cy="50" r="2.4" fill="#ff8fab" opacity=".8"/><circle cx="57" cy="50" r="2.4" fill="#ff8fab" opacity=".8"/>${mouth}
    <path d="M31 36q4-11 15-14" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".45"/></svg>`;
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

/* ---------- маршруты ---------- */
function route() {
  const h = location.hash.slice(1);
  let m;
  if (h === 'games' || h === 'code' || h === 'me') return { v: h };
  if ((m = h.match(/^g([1-3])-math$/))) return { v: 'map', g: +m[1] };
  if ((m = h.match(/^g([1-3])-math-([a-z0-9]+)$/))) { const t = topicById(m[1], m[2]); if (t) return { v: 'topic', g: +m[1], topic: t }; }
  return { v: 'home' };
}
const navOf = v => ({ home: 'learn', map: 'learn', topic: 'learn' }[v] || v);

/* ---------- состояние ---------- */
let S = { tab: 'explain', inp: '', streak: 0 };
function newTask() { S.task = route().topic.gen(); S.tries = 0; S.fb = null; S.done = false; S.inp = ''; }
function startTest() { const t = route().topic; S.test = { i: 0, right: 0, tasks: Array.from({ length: 10 }, () => t.gen()) }; S.fb = null; S.done = false; S.inp = ''; }
const curTask = () => S.tab === 'train' ? S.task : S.test && S.test.tasks[S.test.i];

function nextTopic(g) {
  for (const [, ids] of GROUPS[g]) for (const id of ids) { const t = topicById(g, id); if (!STARS[tid(g, t)]) return t; }
  return null;
}

/* ---------- экраны ---------- */
function render() {
  const R = route();
  const onb = !GRADE;
  document.body.classList.toggle('onb', onb);
  $('stars').innerHTML = `${star(true)}<b>${allStars()}</b>`;
  const sn = streakNow();
  $('streak').innerHTML = `${flame}<b>${sn}</b>`;
  $('streak').title = `${sn} ${plural(sn, ['день', 'дня', 'дней'])} подряд`;
  for (const b of document.querySelectorAll('#nav a')) b.setAttribute('aria-current', b.dataset.n === navOf(R.v) ? 'page' : 'false');
  $('main').innerHTML = onb ? onboarding() : { home, map, topic, games, code, me }[R.v](R);
  document.title = R.v === 'topic' ? `${R.topic.t} · Учиград` : 'Учиград';
}

function onboarding() {
  return `<div class="onbox">${hero('cheer', 150)}
  <h1>Привет! Я Ника</h1>
  <p class="lead">Я космонавт Учиграда. Мы вместе полетим по планетам знаний: я объясню, потренирую и порадуюсь вместе с тобой. В каком ты классе?</p>
  <div class="grades">${Array.from({ length: 11 }, (_, i) => i + 1).map(g => g <= 3 ? `<button type="button" class="grade" data-grade="${g}"><b>${g}</b><small>класс</small></button>` : `<span class="grade off"><b>${g}</b><small>скоро</small></span>`).join('')}</div>
  <p class="small">Класс запоминается только на этом устройстве. Поменять его можно в разделе «Я».</p></div>`;
}

function home() {
  const g = GRADE, last = LS.get('last', ''), m = last.match(/^g([1-3])-math-([a-z0-9]+)$/);
  const lt = m && topicById(m[1], m[2]);
  const nt = nextTopic(g);
  let cont = '';
  if (lt) cont = `<a class="cont" href="#${last}"><span><small>Продолжить</small><b>${esc(lt.t)}</b></span><em>Вперёд</em></a>`;
  else if (nt) cont = `<a class="cont" href="#${tid(g, nt)}"><span><small>Начни отсюда</small><b>${esc(nt.t)}</b></span><em>Полетели</em></a>`;
  const got = gradeStars(g), max = MATH[g].length * 3;
  return `<div class="hi">${hero('happy', 96)}<div><h1>Привет!</h1><p class="lead">Полетели учиться? Ты в ${g} классе.</p></div></div>
  ${cont}
  <h2>Предметы</h2>
  <div class="galaxy">
    <a class="planet big" href="#g${g}-math" style="--c:${SUBJ[0].c}"><span class="ball"></span><span class="ptxt"><b>Математика</b><small>${star(true)} ${got} из ${max} звёзд</small></span></a>
    ${SUBJ.slice(1).filter(s => s.k !== 'eng' || g >= 2).map(s => `<span class="planet off" style="--c:${s.c}"><span class="ball"></span><b>${s.n}</b><small>скоро</small></span>`).join('')}
  </div>`;
}

function map(R) {
  const g = R.g, nt = nextTopic(g), got = gradeStars(g), max = MATH[g].length * 3;
  let n = 0;
  const groups = GROUPS[g].map(([name, ids], gi) => `<section class="grp"><h2>${name}</h2><div class="orbit">${ids.map(id => {
    const t = topicById(g, id), s = STARS[tid(g, t)] || 0, now = nt && nt.id === id, c = COLORS[gi % COLORS.length];
    n++;
    return `<a class="pl${now ? ' now' : ''}${s === 3 ? ' done' : ''}" href="#${tid(g, t)}" style="--c:${c}">
      <span class="ball">${s === 3 ? '✓' : n}${now ? rocket : ''}</span>
      <span class="txt"><b>${esc(t.t)}</b>${t.src ? '<em class="tag">Петерсон</em>' : ''}${stars3(s)}</span></a>`;
  }).join('')}</div></section>`).join('');
  return `<a class="backl" href="#">← Главная</a>
  <h1>Галактика Математики</h1><p class="lead">${g} класс · ${MATH[g].length} ${plural(MATH[g].length, ['планета', 'планеты', 'планет'])}</p>
  <div class="bar"><i style="width:${Math.round(got / max * 100)}%"></i></div><p class="small">${star(true)} ${got} из ${max} звёзд</p>
  ${groups}
  <p class="small">Метка «Петерсон» — тема из учебников Петерсон для этого класса. По Моро её проходят позже.</p>`;
}

function topic(R) {
  const t = R.topic;
  const tabs = [['explain', 'Объяснение'], ['train', 'Тренажёр'], ['test', 'Проверочная']];
  let body = '';
  if (S.tab === 'explain') body = `${say('happy', 'Давай разберёмся! Читай внимательно, а потом потренируемся.')}<div class="ex">${t.ex}</div><div class="go"><button class="btn" data-go="train" type="button">К тренажёру</button></div>`;
  if (S.tab === 'train') body = taskView(true);
  if (S.tab === 'test') body = S.test.i >= 10 ? testResult() : taskView(false);
  return `<a class="backl" href="#g${R.g}-math">← Галактика</a>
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
    ? `<div class="opts">${T.opts.map(o => `<button type="button" class="opt${locked && o === T.a ? ' right' : ''}" data-opt="${esc(o)}" ${locked ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>`
    : `<div class="disp${S.inp ? '' : ' empty'}" aria-live="polite">${S.inp ? esc(S.inp) : '?'}</div>
       <div class="pad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map(k => `<button type="button" data-k="${k}" ${locked ? 'disabled' : ''} aria-label="${k === 'del' ? 'Стереть' : k === 'ok' ? 'Проверить' : k}" class="${k === 'ok' ? 'okk' : ''}">${k === 'del' ? '⌫' : k === 'ok' ? '✓' : k}</button>`).join('')}</div>`;
  const fb = S.fb ? say(S.fb.ok ? 'cheer' : 'think', S.fb.text, S.fb.ok ? 'ok' : 'hint') : '';
  const next = locked ? `<div class="go"><button class="btn" id="next" type="button">${!train && S.test.i === 9 ? 'Узнать результат' : 'Дальше'}</button></div>` : '';
  return `${head}<div class="q">${T.q}</div>${answer}${fb}${next}`;
}

function testResult() {
  const n = S.test.right, st = n >= 9 ? 3 : n >= 7 ? 2 : n >= 5 ? 1 : 0, mark = n >= 9 ? 5 : n >= 7 ? 4 : n >= 5 ? 3 : 2;
  const words = ['Ничего страшного! Загляни в тренажёр, и в следующий раз получится лучше.', 'Неплохо! Ещё немного тренировки, и будет отлично.', 'Хорошо! Почти всё получилось.', 'Ура! Ты знаешь эту тему на отлично!'];
  return `<div class="result">${hero(st ? 'cheer' : 'happy', 120)}<div class="bigst">${stars3(st)}</div><p class="score">${n} из 10</p><p>Оценка: <b>${mark}</b></p><p>${words[st]}</p>
  <div class="go"><button class="btn" data-go="test" type="button">Ещё раз</button><button class="btn alt" data-go="train" type="button">В тренажёр</button></div></div>`;
}

function games() {
  return `<div class="soon">${hero('cheer', 130)}<h1>Игры</h1><p class="lead">Скоро здесь будут игры, которые мы придумаем вместе. Первой станет «Пять стихий»!</p></div>`;
}
function code() {
  return `<div class="soon">${hero('think', 130)}<h1>Код</h1><p class="lead">Скоро здесь будут уроки программирования и Мастерская, где ты сама будешь делать игры.</p></div>`;
}
function me() {
  const sn = streakNow(), total = allStars();
  return `<div class="hi">${hero('happy', 96)}<div><h1>Я</h1><p class="lead">Твои успехи и настройки</p></div></div>
  <div class="stats"><div><b>${star(true)} ${total}</b><small>${plural(total, ['звезда', 'звезды', 'звёзд'])}</small></div><div><b>${flame} ${sn}</b><small>${plural(sn, ['день', 'дня', 'дней'])} подряд</small></div><div><b>${[1, 2, 3].reduce((a, g) => a + MATH[g].filter(t => STARS[tid(g, t)] === 3).length, 0)}</b><small>тем на 3 звезды</small></div></div>
  <h2>Мой класс</h2>
  <div class="grades small3">${[1, 2, 3].map(g => `<button type="button" class="grade${g === GRADE ? ' sel' : ''}" data-grade="${g}" aria-pressed="${g === GRADE}"><b>${g}</b><small>класс</small></button>`).join('')}</div>
  <h2>Настройки</h2>
  <button type="button" class="row" id="snd" aria-pressed="${SOUND}"><span>Звуки</span><em>${SOUND ? 'Включены' : 'Выключены'}</em></button>
  ${S.confirm
    ? `<div class="row warn"><span>Стереть все звёзды? Это нельзя отменить.</span><span class="go"><button class="btn alt" id="resetyes" type="button">Стереть</button><button class="btn" id="resetno" type="button">Не надо</button></span></div>`
    : `<button type="button" class="row" id="reset"><span>Начать заново</span><em>стереть звёзды</em></button>`}`;
}

/* ---------- ответы ---------- */
function check(val) {
  const train = S.tab === 'train', T = curTask();
  const ok = val.trim().replace(/\s+/g, '') === T.a;
  if (ok) { beep(true); confetti(); markActive(); }
  else beep(false);
  if (train) {
    if (ok) { S.streak++; S.fb = { ok: true, text: ['Верно! Ты молодец!', 'Правильно! Летим дальше!', 'Отлично! Так держать!', 'Ура, верно!'][Math.floor(Math.random() * 4)] }; S.done = true; }
    else { S.tries++; S.streak = 0; S.inp = ''; if (S.tries === 1) S.fb = { ok: false, text: `Почти! Подсказка: ${T.hint} Попробуй ещё раз.` }; else { S.fb = { ok: false, text: `Ответ: <b>${esc(T.a)}</b>. ${T.hint}` }; S.done = true; } }
  } else {
    if (ok) S.test.right++;
    S.fb = ok ? { ok: true, text: 'Верно!' } : { ok: false, text: `Правильный ответ: <b>${esc(T.a)}</b>` };
    S.done = true;
  }
  render();
}

function goNext() {
  if (S.tab === 'train') newTask();
  else {
    S.test.i++; S.fb = null; S.done = false; S.inp = '';
    if (S.test.i >= 10) { const R = route(), n = S.test.right; saveStars(tid(R.g, R.topic), n >= 9 ? 3 : n >= 7 ? 2 : n >= 5 ? 1 : 0); if (n >= 7) confetti(); }
  }
  render();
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
}

$('main').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.grade) { GRADE = +b.dataset.grade; LS.set('grade', GRADE); if (location.hash && location.hash !== '#me') location.hash = ''; render(); return; }
  if (b.dataset.tab) setTab(b.dataset.tab);
  else if (b.dataset.go) setTab(b.dataset.go);
  else if (b.dataset.opt !== undefined) check(b.dataset.opt);
  else if (b.dataset.k) key(b.dataset.k);
  else if (b.id === 'next') goNext();
  else if (b.id === 'snd') { SOUND = !SOUND; LS.set('sound', SOUND); render(); }
  else if (b.id === 'reset') { S.confirm = true; render(); }
  else if (b.id === 'resetno') { S.confirm = false; render(); }
  else if (b.id === 'resetyes') { STARS = {}; LS.set('stars', STARS); LS.set('last', ''); if (progressDoc) progressDoc.set({ stars: {} }).catch(() => { }); S.confirm = false; render(); }
});

addEventListener('keydown', e => {
  if (route().v !== 'topic' || S.tab === 'explain' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (S.done && e.key === 'Enter') { e.preventDefault(); goNext(); return; }
  if (/^[0-9]$/.test(e.key)) key(e.key);
  else if (e.key === 'Backspace') { e.preventDefault(); key('del'); }
  else if (e.key === 'Enter') { e.preventDefault(); key('ok'); }
});

addEventListener('hashchange', () => {
  S = { tab: 'explain', inp: '', streak: 0 };
  if (route().v === 'topic') LS.set('last', location.hash.slice(1));
  render(); scrollTo(0, 0);
});

const start = d => { if (d && d.h === location.hash && d.S) S = d.S; if (route().v === 'topic') LS.set('last', location.hash.slice(1)); render(); };
window.claude?.hot?.snapshot(() => ({ h: location.hash, S }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}

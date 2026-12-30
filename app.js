{
const SECTIONS = [
  { k: 'school', n: 'Школа', d: 'Объяснения, тренажёры и проверочные по программе с 1 по 11 класс', on: true },
  { k: 'games', n: 'Игры', d: 'Игры, которые мы придумываем сами' },
  { k: 'code', n: 'Программирование', d: 'Уроки: как писать код и делать игры' },
  { k: 'lab', n: 'Мастерская', d: 'Пиши код и создавай свои игры' },
  { k: 'coins', n: 'Валюта', d: 'Монетки за учёбу' }
];
const ICONS = {
  school: '<rect x="8" y="12" width="48" height="34" rx="3" fill="#1f5c4a"/><rect x="8" y="12" width="48" height="34" rx="3" fill="none" stroke="#c8894a" stroke-width="4"/><text x="16" y="34" fill="#fff" font-size="13" font-weight="800">2+3</text><text x="38" y="40" fill="#ffd23f" font-size="12" font-weight="800">Аа</text><rect x="22" y="50" width="20" height="4" rx="2" fill="#c8894a"/>',
  games: '<rect x="6" y="20" width="52" height="28" rx="14" fill="#ff5fa2"/><path d="M18 28v12M12 34h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="42" cy="30" r="3.5" fill="#ffd23f"/><circle cx="49" cy="37" r="3.5" fill="#fff"/>',
  code: '<rect x="6" y="12" width="52" height="40" rx="6" fill="#2b1470"/><path d="M22 24l-8 8 8 8M42 24l8 8-8 8M35 22l-6 20" stroke="#4cc9f0" stroke-width="4" fill="none" stroke-linecap="round"/>',
  lab: '<path d="M14 50l20-20" stroke="#ffd23f" stroke-width="8" stroke-linecap="round"/><circle cx="42" cy="22" r="12" fill="none" stroke="#fff" stroke-width="7"/><path d="M45 8l10 10" stroke="#6a2ee8" stroke-width="8"/>',
  coins: '<ellipse cx="32" cy="44" rx="20" ry="8" fill="#c99a00"/><rect x="12" y="30" width="40" height="14" fill="#c99a00"/><ellipse cx="32" cy="30" rx="20" ry="8" fill="#ffd23f"/><text x="27" y="34" font-size="11" font-weight="800" fill="#8a6500">₽</text>'
};
const SUBJ = [
  { k: 'math', n: 'Математика', c: '#ffd23f', from: 1 },
  { k: 'rus', n: 'Русский язык', c: '#4cc9f0', from: 1 },
  { k: 'world', n: 'Окружающий мир', c: '#7bd389', from: 1 },
  { k: 'eng', n: 'Английский язык', c: '#ff8fab', from: 2 },
  { k: 'read', n: 'Литературное чтение', c: '#ffa94d', from: 1 }
];
const RUS = {
  1: ['Звуки и буквы', 'Гласные и согласные', 'Слоги и перенос', 'Ударение', 'Заглавная буква в именах', 'Жи-ши, ча-ща, чу-щу', 'Твёрдые и мягкие согласные, мягкий знак'],
  2: ['Предложение и текст', 'Звонкие и глухие согласные', 'Парные согласные на конце слова', 'Безударные гласные в корне', 'Разделительные Ь и Ъ', 'Существительное, глагол, прилагательное', 'Чк, чн, щн', 'Словарные слова'],
  3: ['Состав слова', 'Однокоренные слова', 'Непроизносимые согласные', 'Приставки и предлоги', 'Род и число существительных', 'Падежи', 'Время глаголов', 'Не с глаголами', 'Словарные слова']
};
const READY = { math: [1, 2, 3] };

const $ = id => document.getElementById(id);
const star = on => `<svg class="st${on ? ' on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z"/></svg>`;
const stars3 = n => [1, 2, 3].map(i => star(i <= n)).join('');
const plural = (n, f) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]; };

/* ---------- прогресс: звёзды ---------- */
let STARS = {};
try { STARS = JSON.parse(localStorage.getItem('uchigrad-stars') || '{}'); } catch (e) { }
let progressDoc = null;
function saveStars(id, n) {
  if ((STARS[id] || 0) >= n) return;
  STARS[id] = n;
  try { localStorage.setItem('uchigrad-stars', JSON.stringify(STARS)); } catch (e) { }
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

/* ---------- маршруты ---------- */
function route() {
  const h = location.hash.slice(1);
  let m;
  if (h === 'school') return { v: 'school' };
  if ((m = h.match(/^g(\d{1,2})$/))) return { v: 'grade', g: +m[1] };
  if ((m = h.match(/^g(\d{1,2})-(math|rus|world|eng|read)$/))) return { v: 'subject', g: +m[1], s: m[2] };
  if ((m = h.match(/^g([1-3])-math-([a-z0-9]+)$/))) { const t = MATH[m[1]].find(x => x.id === m[2]); if (t) return { v: 'topic', g: +m[1], s: 'math', topic: t }; }
  return { v: 'home' };
}
const tid = (g, t) => `g${g}-math-${t.id}`;

/* ---------- состояние темы ---------- */
let S = { tab: 'explain' };
function newTask() { const R = route(); S.task = R.topic.gen(); S.tries = 0; S.fb = null; S.done = false; }

function render() {
  const R = route();
  const back = { home: null, school: '', grade: 'school', subject: `g${R.g}`, topic: `g${R.g}-${R.s}` }[R.v];
  $('back').hidden = back === null;
  $('back').onclick = () => { location.hash = back; };
  const html = { home, school, grade, subject, topic }[R.v](R);
  $('main').innerHTML = html;
  document.title = R.v === 'topic' ? `${R.topic.t} · Учиград` : 'Учиград';
  if (R.v === 'topic') afterTopic();
}

function home() {
  return `<h1>Учиград</h1><p class="lead">Учёба, игры и свой код в одном месте. Выбирай отсек.</p>
  <div class="tiles">${SECTIONS.map(s => `<a class="tile${s.on ? ' big' : ' off'}" ${s.on ? `href="#${s.k}"` : 'aria-disabled="true"'}>
    <svg class="ic" viewBox="0 0 64 64" aria-hidden="true">${ICONS[s.k]}</svg>
    <span><b>${s.n}</b><small>${s.d}</small>${s.on ? '' : '<em>скоро</em>'}</span></a>`).join('')}</div>`;
}

function school() {
  return `<h1>Школа</h1><p class="lead">Выбери класс. Программа российской школы.</p>
  <div class="grades">${Array.from({ length: 11 }, (_, i) => i + 1).map(g => g <= 3 ? `<a class="grade" href="#g${g}"><b>${g}</b><small>класс</small></a>` : `<span class="grade off"><b>${g}</b><small>скоро</small></span>`).join('')}</div>`;
}

function grade(R) {
  if (R.g > 3) return `<h1>${R.g} класс</h1><p class="lead">Этот класс скоро появится.</p>`;
  return `<h1>${R.g} класс</h1><p class="lead">Выбери предмет.</p>
  <div class="subjects">${SUBJ.filter(s => R.g >= s.from).map(s => {
    const ready = READY[s.k]?.includes(R.g);
    let info = 'скоро';
    if (ready) { const ts = MATH[R.g], got = ts.reduce((a, t) => a + (STARS[tid(R.g, t)] || 0), 0); info = `${star(true)} ${got} из ${ts.length * 3}`; }
    return `<a class="subj${ready ? '' : ' off'}" style="--c:${s.c}" href="#g${R.g}-${s.k}"><b>${s.n}</b><small>${info}</small></a>`;
  }).join('')}</div>`;
}

function subject(R) {
  const S0 = SUBJ.find(s => s.k === R.s);
  if (R.s === 'math' && R.g <= 3) {
    return `<h1 style="--c:${S0.c}">${S0.n}, ${R.g} класс</h1><p class="lead">${MATH[R.g].length} ${plural(MATH[R.g].length, ['тема', 'темы', 'тем'])}. В каждой есть объяснение, тренажёр и проверочная. Темы с меткой «Петерсон» есть в учебниках Петерсон в этом классе, а по Моро их проходят позже.</p>
    <ol class="topics" style="--c:${S0.c}">${MATH[R.g].map(t => `<li><a href="#${tid(R.g, t)}"><span>${t.t}${t.src ? ' <em class="tag">Петерсон</em>' : ''}</span><span class="s3">${stars3(STARS[tid(R.g, t)] || 0)}</span></a></li>`).join('')}</ol>`;
  }
  const list = R.s === 'rus' && RUS[R.g] ? `<p>Какие темы здесь будут:</p><ol class="topics soon" style="--c:${S0.c}">${RUS[R.g].map(t => `<li><span>${t}</span><em>скоро</em></li>`).join('')}</ol>` : '';
  return `<h1>${S0.n}, ${R.g} класс</h1><p class="lead">Этот предмет скоро появится.</p>${list}`;
}

function topic(R) {
  const t = R.topic;
  const tabs = [['explain', 'Объяснение'], ['train', 'Тренажёр'], ['test', 'Проверочная']];
  let body = '';
  if (S.tab === 'explain') body = `<div class="ex">${t.ex}</div><div class="go"><button class="btn" data-go="train" type="button">К тренажёру</button></div>`;
  if (S.tab === 'train') body = taskView(true);
  if (S.tab === 'test') body = S.test && S.test.i >= 10 ? testResult() : taskView(false);
  return `<p class="crumb">Математика, ${R.g} класс${t.src ? ' · Петерсон' : ''}</p><h1>${t.t}</h1>
  <div class="tabs" role="tablist">${tabs.map(([k, n]) => `<button type="button" role="tab" aria-selected="${S.tab === k}" data-tab="${k}">${n}</button>`).join('')}</div>
  <section class="card">${body}</section>`;
}

function taskView(train) {
  const T = train ? S.task : S.test.tasks[S.test.i];
  const head = train ? `<p class="meta">Подряд без ошибок: <b>${S.streak || 0}</b></p>` : `<p class="meta">Задание <b>${S.test.i + 1}</b> из 10 · верно: <b>${S.test.right}</b></p>`;
  const locked = S.done;
  const answer = T.opts
    ? `<div class="opts">${T.opts.map(o => `<button type="button" class="opt" data-opt="${o}" ${locked ? 'disabled' : ''}>${o.replace('<', '&lt;').replace('>', '&gt;')}</button>`).join('')}</div>`
    : `<form class="ans" id="ansf"><input id="ans" inputmode="numeric" autocomplete="off" aria-label="Ответ" placeholder="Ответ" ${locked ? 'disabled' : ''}><button class="btn" type="submit" ${locked ? 'disabled' : ''}>Проверить</button></form>`;
  const fb = S.fb ? `<div class="fb ${S.fb.ok ? 'ok' : 'bad'}">${S.fb.text}</div>` : '';
  const next = locked ? `<button class="btn" id="next" type="button">${!train && S.test.i === 9 ? 'Узнать результат' : 'Дальше'}</button>` : '';
  return `${head}<div class="q">${T.q}</div>${answer}${fb}<div class="go">${next}</div>`;
}

function testResult() {
  const n = S.test.right, st = n >= 9 ? 3 : n >= 7 ? 2 : n >= 5 ? 1 : 0, mark = n >= 9 ? 5 : n >= 7 ? 4 : n >= 5 ? 3 : 2;
  const words = ['Нужно ещё потренироваться. Загляни в тренажёр и попробуй снова!', 'Неплохо! Ещё немного тренировки, и будет отлично.', 'Хорошо! Почти всё получилось.', 'Отлично! Ты знаешь эту тему.'];
  return `<div class="result"><div class="s3 bigst">${stars3(st)}</div><p class="score">${n} из 10</p><p>Оценка: <b>${mark}</b></p><p>${words[st]}</p>
  <div class="go"><button class="btn" data-go="test" type="button">Пройти ещё раз</button><button class="btn alt" data-go="train" type="button">В тренажёр</button></div></div>`;
}

function check(val) {
  const train = S.tab === 'train';
  const T = train ? S.task : S.test.tasks[S.test.i];
  const ok = val.trim().replace(/\s+/g, '') === T.a;
  if (train) {
    if (ok) { S.streak = (S.streak || 0) + 1; S.fb = { ok: true, text: pick(['Верно!', 'Правильно!', 'Молодец!', 'Отлично!']) }; S.done = true; }
    else { S.tries++; S.streak = 0; if (S.tries === 1) S.fb = { ok: false, text: `Не совсем. Подсказка: ${T.hint}` }; else { S.fb = { ok: false, text: `Правильный ответ: <b>${T.a.replace('<', '&lt;').replace('>', '&gt;')}</b>. ${T.hint}` }; S.done = true; } }
  } else {
    if (ok) S.test.right++;
    S.fb = ok ? { ok: true, text: 'Верно!' } : { ok: false, text: `Неверно. Правильный ответ: <b>${T.a.replace('<', '&lt;').replace('>', '&gt;')}</b>` };
    S.done = true;
  }
  render();
}

function startTest() { const t = route().topic; S.test = { i: 0, right: 0, tasks: Array.from({ length: 10 }, () => t.gen()) }; S.fb = null; S.done = false; }

function setTab(k) {
  S.tab = k;
  if (k === 'train') { S.streak = S.streak || 0; newTask(); }
  if (k === 'test') startTest();
  if (k === 'explain') S.fb = null;
  render();
}

function afterTopic() {
  const inp = $('ans');
  if (inp && !inp.disabled && matchMedia('(pointer:fine)').matches) inp.focus();
  const nx = $('next');
  if (nx) nx.focus();
}

$('main').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.tab) setTab(b.dataset.tab);
  else if (b.dataset.go) setTab(b.dataset.go);
  else if (b.dataset.opt !== undefined) check(b.dataset.opt);
  else if (b.id === 'next') {
    if (S.tab === 'train') newTask();
    else { S.test.i++; S.fb = null; S.done = false; if (S.test.i >= 10) { const R = route(); const n = S.test.right; saveStars(tid(R.g, R.topic), n >= 9 ? 3 : n >= 7 ? 2 : n >= 5 ? 1 : 0); } }
    render();
  }
});
$('main').addEventListener('submit', e => { e.preventDefault(); const v = $('ans').value; if (v.trim()) check(v); });

addEventListener('hashchange', () => { S = { tab: 'explain' }; render(); scrollTo(0, 0); });

const start = d => { if (d && d.h === location.hash && d.S) S = d.S; render(); };
window.claude?.hot?.snapshot(() => ({ h: location.hash, S }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}

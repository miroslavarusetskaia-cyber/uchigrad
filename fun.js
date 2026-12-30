// Игры, уроки программирования и Мастерская: данные и правила. Экраны рисует app.js.

/* ---------- «Пять стихий»: игра Миры ---------- */
// У каждого все 15 карт в руке, по 3 каждой стихии. Сыгранная карта уходит насовсем.
// Игра до 10 очков или 15 раундов. Победа той же стихией подряд даёт 2, потом 3 очка.
const ELEM = [
  { k: 'fire', n: 'Огонь', acc: 'Огонь', c: '#e8452c', b: ['ice', 'bolt'] },
  { k: 'water', n: 'Вода', acc: 'Воду', c: '#2f7fe0', b: ['fire', 'earth'] },
  { k: 'ice', n: 'Лёд', acc: 'Лёд', c: '#4fb6dc', b: ['water', 'earth'] },
  { k: 'earth', n: 'Земля', acc: 'Землю', c: '#9a6b3c', b: ['fire', 'bolt'] },
  { k: 'bolt', n: 'Молния', acc: 'Молнию', c: '#e9ad00', b: ['water', 'ice'] }
];
const ELEM_VERB = { 'fire-ice': 'растапливает', 'fire-bolt': 'поглощает', 'water-fire': 'тушит', 'water-earth': 'размывает', 'ice-water': 'замораживает', 'ice-earth': 'сковывает', 'earth-fire': 'засыпает', 'earth-bolt': 'заземляет', 'bolt-water': 'бьёт током', 'bolt-ice': 'раскалывает' };
const ELEM_ICON = {
  fire: '<path d="M20 3c2 7 11 10 11 21a11 11 0 0 1-22 0c0-5 3-9 5-11 0 4 2 7 5 7-2-6-1-12 1-17z"/>',
  water: '<path d="M20 3C14 13 9 19 9 25a11 11 0 0 0 22 0c0-6-5-12-11-22z"/>',
  ice: '<g stroke="var(--c)" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M20 4v32M6 12l28 16M6 28l28-16M16 6l4 4 4-4M16 34l4-4 4 4"/></g>',
  earth: '<path d="M2 34l12-21 6 9 5-6 13 18z"/><path d="M14 13l-3 5h6z" fill="#fff" opacity=".7"/>',
  bolt: '<path d="M24 2L8 22h10l-4 16 18-22H22l5-14z"/>'
};
const elemBy = k => ELEM.find(e => e.k === k);
const elemSvg = e => `<svg viewBox="0 0 40 40" fill="${e.c}" style="--c:${e.c}" aria-hidden="true">${ELEM_ICON[e.k]}</svg>`;
const full5 = () => ({ fire: 3, water: 3, ice: 3, earth: 3, bolt: 3 });
const stihiiNew = () => ({ me: full5(), op: full5(), s: [0, 0], r: 0, last: [null, null], st: [0, 0], pm: null, po: null, msg: 'Выбери карту. Робот выберет свою, и вы откроете их одновременно.', sub: '', over: false });

// Робот иногда хитрит: бьёт ту стихию, которой у тебя больше всего.
function robotPick(G) {
  const left = ELEM.filter(e => G.op[e.k] > 0);
  if (Math.random() < .35) {
    const most = ELEM.slice().sort((a, b) => G.me[b.k] - G.me[a.k])[0];
    const good = left.filter(e => e.b.includes(most.k));
    if (good.length) return pick(good).k;
  }
  return pick(left).k;
}
// Возвращает итог партии ('win', 'lose', 'draw') или null, если игра идёт.
function stihiiPlay(G, k) {
  if (G.over || !G.me[k]) return null;
  const o = robotPick(G);
  G.me[k]--; G.op[o]--; G.pm = k; G.po = o;
  G.st[0] = G.last[0] === k ? G.st[0] + 1 : 1;
  G.st[1] = G.last[1] === o ? G.st[1] + 1 : 1;
  G.last = [k, o];
  const A = elemBy(k), B = elemBy(o);
  G.sub = '';
  if (k === o) G.msg = 'Ничья: одинаковые стихии.';
  else if (A.b.includes(o)) { const p = Math.min(G.st[0], 3); G.s[0] += p; G.msg = `${A.n} ${ELEM_VERB[k + '-' + o]} ${B.acc}. Тебе ${p === 1 ? '1 очко' : p + ' очка'}!`; if (p > 1) G.sub = `Комбо: ${A.n} ${p} раза подряд!`; }
  else { const p = Math.min(G.st[1], 3); G.s[1] += p; G.msg = `${B.n} ${ELEM_VERB[o + '-' + k]} ${A.acc}. ${p === 1 ? 'Очко' : p + ' очка'} у робота.`; if (p > 1) G.sub = `У робота комбо: ${B.n} ${p} раза подряд.`; }
  G.r++;
  if (G.s[0] >= 10 || G.s[1] >= 10 || G.r >= 15) { G.over = true; return G.s[0] > G.s[1] ? 'win' : G.s[0] < G.s[1] ? 'lose' : 'draw'; }
  const gone = ELEM.filter(e => !G.op[e.k]).map(e => e.n);
  if (!G.sub && gone.length) G.sub = `У робота больше нет: ${gone.join(', ')}.`;
  return null;
}

/* ---------- «Быстрый счёт»: минута примеров ---------- */
function countTask(g) {
  let a, b, q, ans;
  if (g === 1) { a = r(0, 10); b = r(0, 10 - a); if (Math.random() < .5) { q = `${a} + ${b}`; ans = a + b; } else { q = `${a + b} − ${a}`; ans = b; } }
  else if (g === 2) { const t = r(0, 2); if (t === 0) { a = r(10, 80); b = r(1, 99 - a); q = `${a} + ${b}`; ans = a + b; } else if (t === 1) { a = r(20, 99); b = r(1, a - 1); q = `${a} − ${b}`; ans = a - b; } else { a = r(2, 5); b = r(2, 9); q = `${a} · ${b}`; ans = a * b; } }
  else { a = r(2, 9); b = r(2, 9); if (Math.random() < .5) { q = `${a} · ${b}`; ans = a * b; } else { q = `${a * b} : ${a}`; ans = b; } }
  return { q, a: String(ans), opts: numOpts(ans, g === 1 ? 3 : 5) };
}

/* ---------- Уроки программирования: ракета на поле ---------- */
// Поле: R — ракета, P — планета, # — астероид, * — звезда (собрать все), . — пусто.
// max — сколько команд можно использовать (повтор считается за одну, «конец» не считается).
// sol — одно из решений: по нему проверяется, что уровень проходим.
const MOVES = { '↑': [0, -1], '↓': [0, 1], '←': [-1, 0], '→': [1, 0] };
const MOVE_NAME = { '↑': 'вверх', '↓': 'вниз', '←': 'влево', '→': 'вправо' };
const LEVELS = [
  { t: 'Что такое программа', learn: 'Программа — это список команд по порядку. Компьютер выполняет их точно так, как написано. Доведи ракету до планеты: нажимай стрелки, а потом «Запуск».', map: ['R..P'], sol: '→→→' },
  { t: 'Порядок важен', learn: 'Команды выполняются одна за другой, сверху вниз. Если поменять их местами, ракета полетит по-другому.', map: ['R...', '...P'], sol: '→→→↓' },
  { t: 'Облети астероиды', learn: 'Астероиды — препятствия. Придумай путь, который их обходит. Сначала продумай весь маршрут, потом пиши программу.', map: ['R.#.', '..#.', '...P'], sol: '↓↓→→→' },
  { t: 'Отладка', learn: 'В программе ошибка, ракета врежется! Программисты называют поиск ошибок отладкой. Сотри лишнее и исправь программу.', map: ['R#.', '...', 'P..'], pre: '→↓↓', sol: '↓↓' },
  { t: 'Цикл', learn: 'Когда одна команда повторяется много раз, её можно завернуть в цикл: «повтори 5 раз: вправо». Здесь можно использовать только 2 команды!', map: ['R....P'], loop: true, max: 2, sol: '5→E' },
  { t: 'Лесенка', learn: 'В цикл можно положить несколько команд. Повтори 3 раза: вправо и вниз. Не больше 3 команд!', map: ['R...', '....', '....', '...P'], loop: true, max: 3, sol: '3→↓E' },
  { t: 'Собери звёзды', learn: 'Теперь на поле звёзды. Прежде чем лететь на планету, собери их все.', map: ['R.*.', '....', '*..P'], loop: true, sol: '→→↓↓←←→→→' },
  { t: 'Цикл и препятствия', learn: 'Используй цикл там, где ракета долго летит прямо. Не больше 4 команд.', map: ['R.##.', '.###.', '.##..', '....P'], loop: true, max: 4, sol: '3↓E4→E' },
  { t: 'Змейка', learn: 'Длинный путь можно записать коротко, если найти повторы. Не больше 6 команд.', map: ['R....', '####.', 'P....'], loop: true, max: 6, sol: '4→E↓↓4←E' },
  { t: 'Большой полёт', learn: 'Последний уровень: собери все звёзды и долети до планеты. Используй всё, что уже знаешь!', map: ['R...*', '.##..', '*...#', '.#...', '...*P'], loop: true, sol: '→→→→↓←↓←←←↓↓→→→→' }
];
// Разбирает программу в список шагов. Цифра — начало повтора, E — его конец.
function unroll(prog) {
  const stack = [[]];
  const times = [];
  for (const c of prog) {
    if (/[2-5]/.test(c)) { stack.push([]); times.push(+c); }
    else if (c === 'E') { if (stack.length > 1) { const body = stack.pop(), n = times.pop(); for (let i = 0; i < n; i++) stack[stack.length - 1].push(...body); } }
    else stack[stack.length - 1].push(c);
  }
  while (stack.length > 1) { const body = stack.pop(), n = times.pop(); for (let i = 0; i < n; i++) stack[stack.length - 1].push(...body); }
  return stack[0];
}
const progSize = prog => [...prog].filter(c => c !== 'E').length;
// Программа в виде кода, как пишут программисты.
function progCode(prog) {
  let pad = '', out = [];
  for (const c of prog) {
    if (/[2-5]/.test(c)) { out.push(`${pad}повтори(${c}) {`); pad += '  '; }
    else if (c === 'E') { if (pad) { pad = pad.slice(2); out.push(`${pad}}`); } }
    else out.push(`${pad}${MOVE_NAME[c]}();`);
  }
  while (pad) { pad = pad.slice(2); out.push(`${pad}}`); }
  return out;
}
// Проигрывает программу на поле: возвращает путь и итог ('ok', 'crash', 'out', 'stars', 'miss').
function runLevel(L, prog) {
  const H = L.map.length, W = L.map[0].length;
  let x = 0, y = 0;
  L.map.forEach((row, j) => { const i = row.indexOf('R'); if (i >= 0) { x = i; y = j; } });
  const stars = new Set(), path = [[x, y]];
  for (const c of unroll(prog)) {
    const [dx, dy] = MOVES[c];
    x += dx; y += dy;
    if (x < 0 || y < 0 || x >= W || y >= H) return { path, end: 'out' };
    path.push([x, y]);
    const cell = L.map[y][x];
    if (cell === '#') return { path, end: 'crash' };
    if (cell === '*') stars.add(x + ',' + y);
    if (cell === 'P') {
      const need = L.map.join('').split('*').length - 1;
      return { path, end: stars.size < need ? 'stars' : 'ok' };
    }
  }
  return { path, end: 'miss' };
}

/* ---------- Мастерская: свои рисунки и игры на JavaScript ---------- */
const LAB_EXAMPLES = [
  { n: 'Рисунок: мой космос', code: `фон('#140b3a');
круг(200, 200, 80, '#ffd23f');   // планета
круг(320, 80, 30, '#ff5fa2');    // луна
квадрат(40, 300, 60, 60, '#4cc9f0');
текст('Мой космос', 110, 370, '#ffffff', 30);` },
  { n: 'Анимация: ракета', code: `let y = 400;
каждыйКадр(function () {
  фон('#140b3a');
  квадрат(185, y, 30, 60, '#ffffff');  // корпус
  круг(200, y + 20, 8, '#4cc9f0');     // окошко
  круг(200, y + 70, 12, '#ffa94d');    // огонь
  y = y - 2;
  if (y < -80) y = 400;
});` },
  { n: 'Игра: поймай звезду', code: `let x = 200, y = 200, очки = 0;
каждыйКадр(function () {
  фон('#140b3a');
  круг(x, y, 25, '#ffd23f');
  текст('Очки: ' + очки, 10, 30);
});
нажатие(function (px, py) {
  if (расстояние(px, py, x, y) < 30) {
    очки = очки + 1;
    x = случайное(30, 370);
    y = случайное(50, 370);
  }
});` }
];
// Страница, в которой выполняется код. Она запускается в изолированной рамке и не видит приложение.
function labPage(code) {
  const lib = `const c=document.getElementById('c'),ctx=c.getContext('2d');let _f=null,_t=null;
function _err(e){ctx.fillStyle='#ff5fa2';ctx.fillRect(0,360,400,40);ctx.fillStyle='#fff';ctx.font='16px sans-serif';ctx.fillText('Ошибка: '+e,8,385)}
window.onerror=function(m){_err(m)};
function фон(цвет){ctx.fillStyle=цвет;ctx.fillRect(0,0,400,400)}
function круг(x,y,r,цвет){ctx.fillStyle=цвет;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function квадрат(x,y,ш,в,цвет){ctx.fillStyle=цвет;ctx.fillRect(x,y,ш,в)}
function линия(x1,y1,x2,y2,цвет){ctx.strokeStyle=цвет;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function текст(т,x,y,цвет,размер){ctx.fillStyle=цвет||'#fff';ctx.font=(размер||24)+'px sans-serif';ctx.fillText(т,x,y)}
function случайное(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function расстояние(x1,y1,x2,y2){return Math.hypot(x1-x2,y1-y2)}
function каждыйКадр(f){_f=f}
function нажатие(f){_t=f}
c.addEventListener('pointerdown',function(e){var b=c.getBoundingClientRect();if(_t)try{_t((e.clientX-b.left)*400/b.width,(e.clientY-b.top)*400/b.height)}catch(x){_err(x.message)}});
(function loop(){if(_f)try{_f()}catch(x){_err(x.message);_f=null}requestAnimationFrame(loop)})();`;
  const safe = s => s.replace(/<\/script/gi, '<\\/script');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#140b3a}canvas{display:block;width:100%;height:auto;touch-action:none}</style></head><body><canvas id="c" width="400" height="400"></canvas><script>${lib}<\/script><script>${safe(code)}<\/script></body></html>`;
}

/* ---------- Кристаллы и скафандры ---------- */
const SUITS = [
  { id: 'classic', n: 'Классика', price: 0, glove: '#6a5fa8', panel: '#4cc9f0', badge: '#ff5fa2' },
  { id: 'rose', n: 'Розовый', price: 15, glove: '#e0438b', panel: '#ff8fab', badge: '#ffd23f' },
  { id: 'mint', n: 'Мятный', price: 20, glove: '#1f9e7a', panel: '#7bd389', badge: '#4cc9f0' },
  { id: 'night', n: 'Ночной', price: 30, glove: '#2b1d6e', panel: '#b69cff', badge: '#ffd23f' },
  { id: 'fire', n: 'Огненный', price: 45, glove: '#e8452c', panel: '#ffa94d', badge: '#ffd23f' },
  { id: 'gold', n: 'Золотой', price: 70, glove: '#c98a00', panel: '#ffd23f', badge: '#ff5fa2' }
];
const gemIcon = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z" fill="#4cc9f0"/><path d="M2 9h20M8 9l4 12 4-12-4-6z" stroke="#e9fbff" stroke-width="1.2" fill="none" stroke-linejoin="round"/></svg>';

// «Отряд»: бесконечный город, где бегаешь сам. Мир — клетки; правила (step) не зависят от экрана (draw).
const SQUAD = (() => {
const CH = 16, HOUR = 13; // клеток в квартале; секунд в игровом часе
const T = { grass: 0, road: 1, walk: 2, floor: 3, wall: 4, tree: 5, crate: 6, car: 7, empty: 8, fence: 10, gate: 11, fire: 12, turret: 13, bed: 14, garden: 15, lamp: 16 };
const SOLID = new Set([4, 5, 6, 7, 8, 10, 13]);
const BUILD = {
  10: { n: 'Забор', d: 'не пускает зомби', cost: { wood: 2 }, hp: 30 }, 11: { n: 'Ворота', d: 'проходят только свои', cost: { wood: 3, parts: 1 }, hp: 30 },
  14: { n: 'Кровать', d: 'спать до утра', cost: { wood: 4 }, hp: 20 }, 15: { n: 'Грядка', d: 'растит еду', cost: { wood: 3 }, hp: 15 },
  16: { n: 'Фонарь', d: 'светит ночью', cost: { parts: 2 }, hp: 15 }, 13: { n: 'Турель', d: 'сама стреляет', cost: { parts: 8, wood: 2 }, hp: 40 },
  12: { n: 'Костёр', d: 'база переедет сюда', cost: { wood: 6 }, hp: 60 }
};
const RES = { wood: 'дерево', parts: 'детали', food: 'еда', med: 'аптечки' };
const CLS = {
  none: { n: 'Новичок', d: 'класс ещё не назначен', c: '#c9bff0' }, fight: { n: 'Боец', d: 'дерётся вблизи', c: '#ff5f7e' }, shoot: { n: 'Стрелок', d: 'стреляет издалека', c: '#ffa94d' },
  medic: { n: 'Врач', d: 'лечит отряд', c: '#4cc9f0' }, build: { n: 'Строитель', d: 'стройка дешевле, чинит базу', c: '#ffd23f' }, find: { n: 'Искатель', d: 'приносит дерево и детали', c: '#7bd389' },
  cook: { n: 'Повар', d: 'готовит еду', c: '#ff8fab' }, guard: { n: 'Охранник', d: 'не спит и бережёт базу', c: '#b69cff' }
};
const PETS = {
  dog: { n: 'Собака', d: 'кусает зомби', names: 'Бублик,Рекс,Искра,Шарик,Лаки,Граф,Тучка', need: 2 }, cat: { n: 'Кошка', d: 'приносит еду', names: 'Мурка,Пиксель,Уголёк,Луна,Персик,Снежок', need: 2 },
  horse: { n: 'Лошадь', d: 'ты бегаешь быстрее', names: 'Гроза,Ветер,Звезда,Буран,Ромашка', need: 4 }, owl: { n: 'Сова', d: 'ночью видно дальше', names: 'Филя,Ночка,Соня,Букля,Лунтик', need: 3 }
};
const BOYS = 'Максим,Артём,Иван,Дима,Лёша,Никита,Саша,Кирилл,Егор,Илья,Матвей,Тимур,Рома,Глеб,Марк,Лев,Денис,Паша,Костя,Миша,Богдан,Степан,Арсений,Влад,Юра'.split(',');
const GIRLS = 'Вика,Ева,Маша,Аня,Соня,Даша,Полина,Алиса,Катя,Лиза,Варя,Ника,Милана,Кира,Настя,Ульяна,Лера,Арина,Майя,Диана,Злата,Яна,Стеша,Рита,Оля'.split(',');
const LAST = 'Ким,Орех,Зима,Волк,Мороз,Гром,Заря,Лис,Ветер,Клён,Сокол,Туман,Шторм,Ёж,Бобёр,Ястреб,Кот,Мак,Рысь,Дуб,Снег,Чиж,Ручей,Барс'.split(',');
const STORY = {
  m: ['Я три дня прятался на чердаке.', 'Я думал, что остался один во всём городе!', 'Я шёл на свет и вот нашёл тебя.', 'Я искал брата, но заблудился.'],
  f: ['Я три дня пряталась на чердаке.', 'Я думала, что осталась одна во всём городе!', 'Я шла на свет и вот нашла тебя.', 'Я искала сестру, но заблудилась.']
};
const TALK = ['Хорошо, что мы вместе.', 'Когда всё закончится, устроим огромный праздник!', 'Ночью я слушаю сверчков, и становится спокойнее.', 'Командир, а давай заведём ещё одну собаку?', 'Вчера мне приснилось море.', 'Наша база лучше всех!', 'Я тебе доверяю, командир.', 'Интересно, что там, за краем города?', 'Смешно, но я уже почти не боюсь зомби.', 'Если что, я прикрою.', 'Расскажи что-нибудь смешное!', 'Мы теперь как одна семья.'];
const PLACE = [
  { n: 'Заброшенная школа', f: '#a58a6a', w: '#7a4a35', loot: { parts: 2, food: 1 } }, { n: 'Заброшенная больница', f: '#9fb1b8', w: '#5f7a88', loot: { med: 2, food: 1 } }, { n: 'Пустой магазин', f: '#b0a287', w: '#8c4a4a', loot: { food: 4 } },
  { n: 'Старый гараж', f: '#83808c', w: '#474a68', loot: { parts: 4 } }, { n: 'Брошенный дом', f: '#a07f60', w: '#5e4a3c', loot: { food: 2, wood: 3 } }, { n: 'Заброшенный завод', f: '#7d8580', w: '#3f4f50', loot: { parts: 3, wood: 2 } }];

/* ---------- случай и мир ---------- */
const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), one = a => a[Math.floor(R() * a.length)];
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let CACHE = new Map(), CSEED = null;
// Квартал строится из номера мира и координат, поэтому хранить весь город не нужно.
function chunk(G, cx, cy) {
  if (CSEED !== G.seed) { CACHE = new Map(); CSEED = G.seed; }
  const key = cx + ',' + cy; let c = CACHE.get(key); if (c) return c;
  const q = rng(G.seed ^ Math.imul(cx, 73856093) ^ Math.imul(cy, 19349663)), n = (a, b) => a + Math.floor(q() * (b - a + 1));
  const t = new Uint8Array(CH * CH), set = (x, y, v) => { t[y * CH + x] = v; }, get = (x, y) => t[y * CH + x];
  for (let y = 0; y < CH; y++) for (let x = 0; x < CH; x++) set(x, y, x < 2 || y < 2 ? T.road : x === 2 || y === 2 ? T.walk : T.grass);
  const home = !cx && !cy, park = !home && q() < .24; let place = -1;
  if (!home && !park) {
    place = n(0, PLACE.length - 1);
    const x0 = n(4, 5), y0 = n(4, 5), x1 = n(12, 14), y1 = n(12, 14), mid = n(x0 + 3, x1 - 3);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, x === x0 || x === x1 || y === y0 || y === y1 || x === mid ? T.wall : T.floor);
    const gap = n(y0 + 2, y1 - 3); set(mid, gap, T.floor); set(mid, gap + 1, T.floor);
    const d1 = n(x0 + 1, mid - 1), d2 = n(mid + 1, x1 - 1); set(d1, y0, T.floor); if (d1 + 1 < mid) set(d1 + 1, y0, T.floor); set(d2, y1, T.floor); if (d2 + 1 < x1) set(d2 + 1, y1, T.floor);
    // ящики ставим у боковых стен, чтобы они не загородили проход
    for (let i = n(2, 4); i--;) { const x = q() < .5 ? x0 + 1 : x1 - 1, y = n(y0 + 2, y1 - 2); if (get(x, y) === T.floor) set(x, y, T.crate); }
  }
  for (let i = home ? 9 : park ? 22 : 7; i--;) { const x = n(3, 15), y = n(3, 15); if (get(x, y) === T.grass && !(home && Math.hypot(x - 8, y - 8) < 5)) set(x, y, T.tree); }
  if (q() < .45) set(n(5, 14), n(0, 1), T.car);
  const free = () => { for (let i = 0; i < 40; i++) { const x = n(3, 14), y = n(3, 14); if (!SOLID.has(get(x, y))) return [cx * CH + x + .5, cy * CH + y + .5]; } return [cx * CH + 2.5, cy * CH + 2.5]; };
  const npc = !home && q() < (Math.abs(cx) + Math.abs(cy) === 1 ? .6 : .32) ? free() : null, pet = !home && q() < (park ? .6 : .14) ? free() : null;
  c = { t, place, npc, pet, kind: ['dog', 'cat', 'horse', 'owl'][n(0, 3)] }; CACHE.set(key, c);
  if (CACHE.size > 400) CACHE.delete(CACHE.keys().next().value);
  return c;
}
const fl = Math.floor, ck = v => fl(v / CH);
function tile(G, x, y) { x = fl(x); y = fl(y); const m = G.mods[x + ',' + y]; if (m) return m.t; const cx = ck(x), cy = ck(y); return chunk(G, cx, cy).t[(y - cy * CH) * CH + x - cx * CH]; }
const blocked = (G, x, y, zomb) => { const t = tile(G, x, y); return SOLID.has(t) || zomb && t >= 10; };
const hits = (G, x, y, r, z) => blocked(G, x - r, y - r, z) || blocked(G, x + r, y - r, z) || blocked(G, x - r, y + r, z) || blocked(G, x + r, y + r, z);
function move(G, e, dx, dy, z) {
  const r = .28; let ok = false;
  if (dx && !hits(G, e.x + dx, e.y, r, z)) { e.x += dx; ok = true; }
  if (dy && !hits(G, e.x, e.y + dy, r, z)) { e.y += dy; ok = true; }
  if (Math.abs(dx) + Math.abs(dy) > .001) { e.walk = (e.walk || 0) + Math.hypot(dx, dy) * 5; if (Math.abs(dx) > .002) e.face = Math.sign(dx); }
  return ok;
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function nearFree(G, x, y, r0 = 0, r1 = 4) { for (let i = 0; i < 60; i++) { const a = R() * 7, d = r0 + R() * (r1 - r0), p = { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }; if (!hits(G, p.x, p.y, .3, true)) return p; } return null; }

/* ---------- новая игра ---------- */
const look = () => ({ skin: one(['#f1c9a5', '#e0ac82', '#b97d55', '#8a5a3c', '#ffdcc0']), hair: one(['#3b2a20', '#8a3b1e', '#d9a441', '#1f1a26', '#b5532d', '#7b5bd6']), shirt: one(['#ff5fa2', '#4cc9f0', '#7bd389', '#ffa94d', '#8c7bff', '#e8e2ff']) });
const fresh = (name = 'Командир', sex = 'f') => ({ v: 1, seed: ri(1, 1e9), name, time: 9, day: 1, res: { wood: 8, parts: 4, food: 5, med: 1 }, me: { x: 8.5, y: 10.5, hp: 100, food: 100, sex, ...look(), shirt: '#ffd23f' }, base: { x: 8, y: 8 }, bed: 22, mods: { '8,8': { t: 12, hp: 60 } }, crew: [], done: {}, id: 1, kills: 0, robots: 0 });
// То, что живёт только на экране и не сохраняется.
const live = () => ({ z: [], wild: [], shots: [], pops: [], msgs: [], act: 0, spawn: 0, chunkT: 0, sleep: null, cool: 0, dir: 0, fx: [], shake: 0 });
const night = G => G.time >= 21 || G.time < 6;
const people = G => G.crew.filter(c => c.kind !== 'pet');
const count = (G, k) => G.crew.filter(c => c.cls === k).length;
const pet = (G, k) => G.crew.some(c => c.pet === k);
const price = (G, t) => { const c = { ...BUILD[t].cost }; if (count(G, 'build')) for (const k in c) c[k] = Math.max(1, c[k] - 1); return c; };
const can = (G, c) => Object.keys(c).every(k => G.res[k] >= c[k]);
const pay = (G, c) => { for (const k in c) G.res[k] -= c[k]; };
const robotCost = G => ({ parts: 12 + G.robots * 6 });
const note = (L, t, voice) => { L.msgs.push({ t, life: 5, voice }); if (L.msgs.length > 3) L.msgs.shift(); };
const pop = (L, x, y, t, c = '#fff') => { L.pops.push({ x, y, t, c, life: 1.1 }); };
const fx = (L, n) => { if (L.fx.length < 6) L.fx.push(n); };
const give = (G, L, k, n, x, y) => { G.res[k] += n; pop(L, x, y, `+${n} ${RES[k]}`, '#ffd23f'); };

function newPerson(G) {
  const sex = R() < .5 ? 'm' : 'f', used = new Set(G.crew.map(c => c.name)), base = one(sex === 'm' ? BOYS : GIRLS); let name = base, i = 0;
  while (used.has(name)) name = `${base} ${one(LAST)}${i++ > 40 ? ' ' + i : ''}`;
  return { kind: 'npc', name, sex, ...look(), story: one(STORY[sex]), ask: one([null, null, { food: 2 }, { med: 1 }, { food: 1 }]) };
}
const enlist = (G, o) => { const c = { id: G.id++, cls: 'none', fr: 20, hp: 60, mode: 'go', bed: null, ...o }; G.crew.push(c); return c; };
const fr = (c, n) => { c.fr = Math.max(0, Math.min(100, c.fr + n)); };
const power = c => 1 + c.fr / 100;
const bedOf = (G, c) => c.bed === null || c.bed === undefined ? G.bed : c.bed;
// Час «от полудня», чтобы 1 ночи шло после 23.
const late = h => (h + 12) % 24;
const asleep = (G, c) => c.kind === 'npc' && c.cls !== 'guard' && late(G.time) >= late(bedOf(G, c)) && late(G.time) < late(6);

/* ---------- бой ---------- */
function hurtZ(G, L, z, d, from) {
  z.hp -= d; z.hit = .2; if (from) { const l = dist(z, from) || 1; move(G, z, (z.x - from.x) / l * .35, (z.y - from.y) / l * .35, true); }
  pop(L, z.x, z.y - .8, '-' + Math.round(d), '#ff8fab');
  if (z.hp <= 0 && !z.dead) { z.dead = 1; G.kills++; fx(L, 'puff'); if (R() < .45) give(G, L, one(['wood', 'parts', 'parts', 'food']), 1, z.x, z.y - .4); }
}
const nearZ = (L, e, r) => { let b = null, bd = r; for (const z of L.z) { if (z.dead) continue; const d = dist(z, e); if (d < bd) { bd = d; b = z; } } return b; };
function hitMe(G, L, d) {
  G.me.hp -= d; G.me.hit = .25; L.shake = .2; fx(L, 'ouch'); L.sleep = null;
  if (G.me.hp <= 0) {
    for (const k in G.res) G.res[k] = Math.ceil(G.res[k] * .7);
    Object.assign(G.me, nearFree(G, G.base.x + .5, G.base.y + .5, 1, 4) || { x: G.base.x + .5, y: G.base.y + 1.6 }, { hp: 60, food: Math.max(40, G.me.food) });
    L.z = []; L.spawn = 12; note(L, 'Силы кончились! Отряд отнёс тебя на базу. Часть вещей потерялась.', 1);
  }
}
function strike(G, L) {
  if (L.cool > 0) return; L.cool = .38; L.swing = .2; fx(L, 'swing');
  const m = G.me; let any = false;
  for (const z of L.z) if (dist(z, m) < 1.6) { hurtZ(G, L, z, 12 + R() * 6, m); any = true; }
  if (any) { fx(L, 'hit'); return; }
  let best = null, bd = 1.7; // деревья рубим тем же ударом
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { const tx = fl(m.x) + x, ty = fl(m.y) + y; if (tile(G, tx, ty) !== T.tree) continue; const d = Math.hypot(tx + .5 - m.x, ty + .5 - m.y); if (d < bd) { bd = d; best = [tx, ty]; } }
  if (best) { const k = best.join(','); L.chop = L.chop && L.chop.k === k ? { k, n: L.chop.n + 1 } : { k, n: 1 }; fx(L, 'chop'); if (L.chop.n >= 3) { G.mods[k] = { t: T.grass }; give(G, L, 'wood', ri(3, 5), best[0] + .5, best[1]); L.chop = null; } }
}

/* ---------- действие рядом ---------- */
function target(G, L) {
  const m = G.me; let b = null, bd = 1.7; const see = (d, o) => { if (d < bd) { bd = d; b = o; } };
  for (const w of L.wild) see(dist(w, m) - .3, { k: w.kind === 'npc' ? 'npc' : 'wild', o: w, t: w.kind === 'npc' ? 'Поговорить' : 'Покормить' });
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) {
    const tx = fl(m.x) + x, ty = fl(m.y) + y, t = tile(G, tx, ty), d = Math.hypot(tx + .5 - m.x, ty + .5 - m.y);
    if (t === T.crate) see(d - .2, { k: 'crate', x: tx, y: ty, t: 'Открыть' }); if (t === T.car) see(d - .2, { k: 'car', x: tx, y: ty, t: 'Разобрать' });
    if (t === T.bed) see(d, { k: 'bed', x: tx, y: ty, t: 'Спать' }); if (t === T.garden) see(d, { k: 'garden', x: tx, y: ty, t: 'Собрать' });
  }
  if (!b) for (const c of G.crew) if (!asleep(G, c)) see(dist(c, m), { k: 'crew', o: c, t: c.name });
  return b;
}
// Выполняет действие; возвращает панель, которую надо открыть, или null.
function use(G, L) {
  const a = target(G, L); if (!a) return null;
  if (a.k === 'npc') return { p: 'npc', o: a.o };
  if (a.k === 'crew') return { p: 'one', id: a.o.id };
  if (a.k === 'wild') {
    const w = a.o; if (G.res.food < 1) { note(L, 'Нужна еда, чтобы подружиться со зверем.'); return null; }
    G.res.food--; w.fed = (w.fed || 0) + 1; fx(L, 'pick');
    if (w.fed >= PETS[w.pet].need) { L.wild = L.wild.filter(x => x !== w); G.done['p' + w.key] = 1; const c = enlist(G, { kind: 'pet', pet: w.pet, name: one(PETS[w.pet].names.split(',')), cls: 'pet', x: w.x, y: w.y, fr: 40 }); fx(L, 'join'); note(L, `Ура, вы подружились! ${PETS[w.pet].n} ${c.name}: ${PETS[w.pet].d}.`, 1); }
    else pop(L, w.x, w.y - .8, `${w.fed} из ${PETS[w.pet].need}`, '#ff8fab');
    return null;
  }
  if (a.k === 'crate' || a.k === 'car') {
    const p = chunk(G, ck(a.x), ck(a.y)).place, loot = a.k === 'car' || p < 0 ? { parts: 4 } : PLACE[p].loot; let i = 0;
    for (const k in loot) give(G, L, k, ri(1, loot[k]), a.x + .5, a.y - .4 * i++);
    if (a.k === 'crate' && R() < .2) give(G, L, 'med', 1, a.x + .5, a.y - .9);
    G.mods[a.x + ',' + a.y] = { t: a.k === 'car' ? T.road : T.empty }; fx(L, 'pick'); return null;
  }
  if (a.k === 'garden') { const g = G.mods[a.x + ',' + a.y]; if (g.grow >= 1) { g.grow = 0; give(G, L, 'food', 3, a.x + .5, a.y); fx(L, 'pick'); } else note(L, `Растёт: ${Math.floor((g.grow || 0) * 100)}%`); return null; }
  if (a.k === 'bed') {
    if (!(G.time >= 19 || G.time < 6)) { note(L, 'Ещё светло. Спать можно с 19:00.'); return null; }
    if (nearZ(L, G.me, 9)) { note(L, 'Рядом зомби, сейчас не уснуть!'); return null; }
    const safe = count(G, 'guard') * .15 + Object.values(G.mods).filter(m => m.t === T.turret).length * .1 + (pet(G, 'dog') ? .1 : 0);
    L.sleep = { raid: R() < Math.max(.04, .5 - safe) ? (22 + ri(0, 6)) % 24 : null }; note(L, 'Спокойной ночи, командир…'); return null;
  }
  return null;
}
function recruit(G, L, w) {
  if (w.ask && !can(G, w.ask)) return null; if (w.ask) pay(G, w.ask);
  L.wild = L.wild.filter(x => x !== w); G.done['n' + w.key] = 1; fx(L, 'join');
  const { name, sex, skin, hair, shirt, x, y } = w; return enlist(G, { kind: 'npc', name, sex, skin, hair, shirt, x, y, fr: w.ask ? 35 : 20 });
}
function robot(G, L) { const c = robotCost(G); if (!can(G, c)) return null; pay(G, c); G.robots++; fx(L, 'join'); const p = nearFree(G, G.me.x, G.me.y, .5, 2) || G.me; return enlist(G, { kind: 'robot', name: 'Робот-' + G.robots, cls: 'find', x: p.x, y: p.y, fr: 50, hp: 90 }); }
function put(G, L, x, y, t) {
  const k = x + ',' + y, cur = tile(G, x, y);
  if (Math.hypot(x + .5 - G.me.x, y + .5 - G.me.y) > 7) return 'Слишком далеко, подойди ближе';
  if (t === 'del') { const m = G.mods[k]; if (!m || m.t < 10) return 'Здесь нечего разбирать'; if (m.t === T.fire && G.base.x === x && G.base.y === y) return 'Это главный костёр базы'; const c = BUILD[m.t].cost; G.mods[k] = { t: m.u || 0 }; for (const r in c) G.res[r] += Math.floor(c[r] / 2); fx(L, 'chop'); return ''; }
  if (SOLID.has(cur) || cur >= 10) return 'Место занято';
  if (SOLID.has(t) && [G.me, ...L.wild, ...L.z, ...G.crew].some(e => Math.abs(e.x - x - .5) < .8 && Math.abs(e.y - y - .5) < .8)) return 'Тут кто-то стоит';
  const c = price(G, t); if (!can(G, c)) return 'Не хватает: ' + Object.keys(c).filter(r => G.res[r] < c[r]).map(r => RES[r]).join(', ');
  pay(G, c); G.mods[k] = { t, hp: BUILD[t].hp, u: cur }; if (t === T.fire) { G.base = { x, y }; note(L, 'База теперь здесь!'); } fx(L, 'chop'); return '';
}

/* ---------- один шаг игры ---------- */
function step(G, L, dt, inp) {
  const m = G.me, sp = L.sleep ? 14 : 1, was = G.time; G.time += dt * sp / HOUR;
  if (G.time >= 24) G.time -= 24;
  if (was < 6 && G.time >= 6) dawn(G, L);
  const cross = h => late(was) < late(h) && late(G.time) >= late(h);
  if (cross(21)) note(L, 'Наступила ночь. Зомби выходят на улицы.', 1);
  if (cross(G.bed) && people(G).some(c => c.kind === 'npc')) { note(L, 'Отбой! Отряд идёт спать, охрана на посту.', 1); fx(L, 'horn'); }
  if (L.sleep) { m.hp = Math.min(100, m.hp + dt * 9); if (L.sleep.raid !== null && late(G.time) >= late(L.sleep.raid)) { L.sleep = null; note(L, 'Тревога! На базу лезут зомби!', 1); fx(L, 'horn'); for (let i = 3 + Math.min(9, G.day); i--;) spawnZ(G, L, 8, 11); } }
  L.cool -= dt; if (L.swing > 0) L.swing -= dt; if (L.shake > 0) L.shake -= dt; if (m.hit > 0) m.hit -= dt;
  // герой
  if (!L.sleep) {
    let { x = 0, y = 0 } = inp; const l = Math.hypot(x, y);
    if (l > .1) { const v = (pet(G, 'horse') ? 5.6 : 4.3) * (m.food <= 0 ? .7 : 1) * Math.min(1, l); L.dir = Math.atan2(y, x); move(G, m, x / l * v * dt, y / l * v * dt); }
    if (inp.hit) strike(G, L);
    m.food = Math.max(0, m.food - dt * .22);
    if (m.food > 50 && m.hp < 100) m.hp = Math.min(100, m.hp + dt * .7);
  }
  // кто живёт в соседних кварталах
  if ((L.chunkT -= dt) <= 0) {
    L.chunkT = .5; const cx = ck(m.x), cy = ck(m.y);
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const key = (cx + i) + ',' + (cy + j), c = chunk(G, cx + i, cy + j);
      if (c.npc && !G.done['n' + key] && !L.wild.some(w => w.id === 'n' + key)) L.wild.push({ ...newPerson(G), id: 'n' + key, key, x: c.npc[0], y: c.npc[1] });
      if (c.pet && !G.done['p' + key] && !L.wild.some(w => w.id === 'p' + key)) L.wild.push({ kind: 'pet', pet: c.kind, id: 'p' + key, key, x: c.pet[0], y: c.pet[1] }); }
    L.wild = L.wild.filter(w => dist(w, m) < 45); L.z = L.z.filter(z => dist(z, m) < 26);
    const p = chunk(G, cx, cy).place, in_ = tile(G, m.x, m.y) === T.floor ? p : -1; if (in_ >= 0 && L.in !== cx + ',' + cy) { L.in = cx + ',' + cy; note(L, PLACE[p].n); }
  }
  for (const w of L.wild) if (w.kind === 'pet') wander(G, w, w, dt, 2.5);
  // зомби
  const want = L.sleep ? 0 : night(G) ? Math.min(24, 5 + G.day) : 3;
  if ((L.spawn -= dt) <= 0) { L.spawn = night(G) ? 1.6 : 7; if (L.z.length < want) spawnZ(G, L, 11, 16); }
  for (const z of L.z) zombie(G, L, z, dt);
  if (L.sleep) L.z = L.z.filter(z => dist(z, m) < 9);
  L.z = L.z.filter(z => !z.dead);
  G.crew.forEach((c, i) => mate(G, L, c, i, dt * sp, dt));
  // постройки
  L.tick = (L.tick || 0) + dt;
  if (L.tick > .5) { const e = L.tick; L.tick = 0;
    for (const k in G.mods) { const b = G.mods[k]; if (b.t < 12) continue; const [x, y] = k.split(',').map(Number), at = { x: x + .5, y: y + .5 };
      if (b.t === T.garden) b.grow = Math.min(1, (b.grow || 0) + e * sp / (HOUR * 9));
      if (b.t === T.turret) { const z = nearZ(L, at, 7); if (z) { hurtZ(G, L, z, 9); shot(L, at, z); } }
      if (b.t === T.fire && dist(at, m) < 3 && m.hp < 100) m.hp = Math.min(100, m.hp + e * 3); } }
  for (const a of [L.pops, L.shots, L.msgs]) { for (const p of a) p.life -= dt; }
  L.pops = L.pops.filter(p => p.life > 0); L.shots = L.shots.filter(p => p.life > 0); L.msgs = L.msgs.filter(p => p.life > 0);
}
const shot = (L, a, b) => { L.shots.push({ x: a.x, y: a.y - .3, a: b.x, b: b.y - .3, life: .12 }); fx(L, 'shot'); };
function spawnZ(G, L, r0, r1) {
  const p = nearFree(G, G.me.x, G.me.y, r0, r1); if (!p) return;
  const k = R(), t = G.day > 4 && k < .12 ? 'big' : G.day > 2 && k < .4 ? 'run' : 'walk';
  L.z.push({ ...p, t, hp: { walk: 30, run: 22, big: 90 }[t] + G.day * 1.5, cd: 0, seed: R() * 9 });
}
function wander(G, e, home, dt, r) {
  if (home === e && e.hx === undefined) { e.hx = e.x; e.hy = e.y; }
  const hx = home === e ? e.hx : home.x, hy = home === e ? e.hy : home.y;
  if (!(e.wt > 0)) { e.wt = 1 + R() * 4; const a = R() * 7, d = R() * r; e.gx = R() < .4 ? e.x : hx + Math.cos(a) * d; e.gy = R() < .4 ? e.y : hy + Math.sin(a) * d; }
  e.wt -= dt; go(G, e, e.gx, e.gy, 1.2, dt, .3);
}
function go(G, e, x, y, v, dt, stop) { const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy); if (d < stop) return true; const s = Math.min(v * dt, d); return !move(G, e, dx / d * s, dy / d * s) && false; }
function zombie(G, L, z, dt) {
  if (z.dead) return; if (z.hit > 0) z.hit -= dt; z.cd -= dt;
  let t = G.me, d = dist(z, t); for (const c of G.crew) { if (c.down > 0) continue; const q = dist(z, c); if (q < d - 1) { d = q; t = c; } }
  const see = night(G) ? 16 : 8, v = { walk: 1.5, run: 2.9, big: 1.2 }[z.t];
  if (d > see) { wander(G, z, z, dt, 4); return; }
  if (d < .95) { if (z.cd <= 0) { z.cd = 1.1; const w = { walk: 7, run: 6, big: 16 }[z.t]; if (t === G.me) hitMe(G, L, w); else { t.hp -= w; t.hit = .2; if (t.hp <= 0) { t.down = 25; t.hp = 30; note(L, `${t.name} без сил и отдыхает на базе.`); const p = nearFree(G, G.base.x + .5, G.base.y + .5, 1, 4); if (p) Object.assign(t, p); } } } return; }
  const dx = (t.x - z.x) / d, dy = (t.y - z.y) / d; let a = z.side ? z.side * 1.3 : 0; if (z.st > 0) z.st -= dt; else a = z.side = 0;
  const c = Math.cos(a), s = Math.sin(a), ox = z.x, oy = z.y; move(G, z, (dx * c - dy * s) * v * dt, (dx * s + dy * c) * v * dt, true);
  if (Math.hypot(z.x - ox, z.y - oy) < v * dt * .35) {
    // упёрся: ломает постройку или обходит стену
    for (const [i, j] of [[dx, dy], [Math.sign(dx), 0], [0, Math.sign(dy)]]) { const k = fl(z.x + i * .8) + ',' + fl(z.y + j * .8), b = G.mods[k]; if (b && b.t >= 10) { if (z.cd <= 0) { z.cd = 1; b.hp -= z.t === 'big' ? 9 : 4; fx(L, 'chop'); if (b.hp <= 0) { if (b.t === T.fire && k === G.base.x + ',' + G.base.y) b.hp = 60; else { note(L, `Зомби сломали: ${BUILD[b.t].n.toLowerCase()}!`); G.mods[k] = { t: b.u || 0 }; } } } return; } }
    if (!(z.st > 0)) { z.side = R() < .5 ? 1 : -1; z.st = .6 + R() * .8; }
  }
}
function mate(G, L, c, i, wdt, dt) {
  const m = G.me, base = { x: G.base.x + .5, y: G.base.y + .5 }; if (c.hit > 0) c.hit -= dt; c.cd = (c.cd || 0) - dt; c.job = (c.job === undefined ? 20 : c.job) - wdt;
  c.sleep = false;
  if (c.down > 0) { c.down -= wdt; return; }
  c.hp = Math.min(c.kind === 'robot' ? 90 : 60, c.hp + dt * .5);
  // работа по классу
  if (c.job <= 0 && !asleep(G, c)) { c.job = 45 / power(c);
    if (c.cls === 'find') give(G, L, one(['wood', 'wood', 'parts']), 1 + (c.fr > 60 ? 1 : 0), c.x, c.y - .8); if (c.cls === 'cook' || c.pet === 'cat') give(G, L, 'food', 1, c.x, c.y - .8);
    if (c.cls === 'build') for (const k in G.mods) { const b = G.mods[k]; if (b.t >= 10) b.hp = Math.min(BUILD[b.t].hp, (b.hp || 0) + 12); } }
  if (c.cls === 'medic' && c.cd <= 0 && !asleep(G, c)) { const w = [m, ...G.crew].find(e => e.hp < (e === m ? 85 : 45) && !(e.down > 0) && dist(e, c) < 5); if (w) { c.cd = 5; const h = 8 * power(c); w.hp = Math.min(w === m ? 100 : 60, w.hp + h); pop(L, w.x, w.y - .8, '+' + Math.round(h), '#7bd389'); } }
  if (asleep(G, c)) { const a = c.id * 2.4, r = 1.7 + (c.id % 3) * .8, bx = base.x + Math.cos(a) * r, by = base.y + Math.sin(a) * r;
    if (dist(c, base) > 14) Object.assign(c, nearFree(G, base.x, base.y, 1, 4) || {}); if (Math.hypot(c.x - bx, c.y - by) < .5 || c.zt > 6) { c.sleep = true; return; } c.zt = (c.zt || 0) + dt; go(G, c, bx, by, 3, dt, .4); return; }
  c.zt = 0;
  const F = { fight: [6, 1.1, 11], shoot: [8, 7, 8], guard: [9, 1.2, 12], pet: [c.pet === 'dog' ? 6 : 0, 1, 9] }[c.cls] || [1.8, 1.1, 4], z = F[0] && nearZ(L, c, F[0]), atBase = c.mode === 'base' || c.cls === 'guard' && night(G);
  if (z && dist(z, atBase ? base : m) < 11) { const d = dist(z, c); if (d <= F[1]) { if (c.cd <= 0) { c.cd = .9; hurtZ(G, L, z, F[2] * power(c), c); if (c.cls === 'shoot' || c.kind === 'robot') shot(L, c, z); } } else go(G, c, z.x, z.y, 3.6, dt, .8); return; }
  if (atBase) { if (dist(c, base) > 14) Object.assign(c, nearFree(G, base.x, base.y, 1, 4) || {}); wander(G, c, base, dt, 4); return; }
  const a = i * 2.4, r = 1.3 + Math.sqrt(i) * .55, d = dist(c, m); if (d > 13) { Object.assign(c, nearFree(G, m.x, m.y, 1.5, 5) || {}); return; } go(G, c, m.x + Math.cos(a) * r, m.y + Math.sin(a) * r, d > 5 ? 6.5 : 4.2, dt, .45);
}
function dawn(G, L) {
  G.day++; L.sleep = null; L.gem = 1; fx(L, 'join'); const n = people(G).filter(c => c.kind === 'npc'), eat = Math.ceil(n.length / 3), fed = G.res.food >= eat; G.res.food = Math.max(0, G.res.food - eat);
  for (const c of n) { const h = late(bedOf(G, c)); fr(c, fed ? (h <= late(23) || c.cls === 'guard' ? 3 : -2) : -5); c.hp = 60; }
  note(L, `День ${G.day}! ${n.length ? fed ? `Отряд позавтракал: еда −${eat}.` : 'Отряду не хватило еды, все грустят.' : 'Поищи людей в соседних кварталах.'}`, 1);
}

/* ---------- рисование ---------- */
const COL = { 0: '#4c7a4b', 1: '#4a4a57', 2: '#8d8a94', 3: '#a07f60' };
function person(c, e, S, o = {}) {
  const x = e.x * S, y = e.y * S, u = S / 40, b = Math.sin(e.walk || 0) * 2.2 * u; c.save(); c.translate(x, y); if (e.sleep) c.rotate(1.5);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 11 * u, 11 * u, 4 * u, 0, 0, 7); c.fill();
  c.fillStyle = o.z ? '#3a3560' : '#2b2f55'; c.fillRect(-6 * u, 4 * u, 5 * u, 8 * u + b); c.fillRect(1 * u, 4 * u, 5 * u, 8 * u - b);
  const rr = (X, Y, W, H, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(X * u, Y * u, W * u, H * u, r * u); c.fill(); };
  if (e.kind === 'robot') { rr(-10, -9, 20, 17, 4, '#9aa3c7'); rr(-8, -24, 16, 13, 4, '#cfd6f2'); rr(-6, -20, 12, 5, 2, '#1a1140'); c.fillStyle = '#4cc9f0'; c.fillRect(-4 * u, -19 * u, 3 * u, 3 * u); c.fillRect(1 * u, -19 * u, 3 * u, 3 * u); c.fillStyle = '#ff5fa2'; c.beginPath(); c.arc(0, -27 * u, 2.5 * u, 0, 7); c.fill(); }
  else {
    const f = e.face || 1, sk = o.z ? o.z : e.skin; c.strokeStyle = sk; c.lineWidth = 4.5 * u; c.lineCap = 'round'; c.beginPath();
    if (o.z) { c.moveTo(-6 * u, -4 * u); c.lineTo((-6 + 13 * f) * u, (-6 + b) * u); c.moveTo(6 * u, -4 * u); c.lineTo((6 + 13 * f) * u, (-4 - b) * u); } else { c.moveTo(-9 * u, -5 * u); c.lineTo(-10 * u, 3 * u + b); c.moveTo(9 * u, -5 * u); c.lineTo(10 * u, 3 * u - b); } c.stroke();
    rr(-9, -9, 18, 16, 5, e.shirt); if (e.sex === 'f' && !o.z) rr(-10, -24, 20, 18, 8, e.hair);
    c.fillStyle = sk; c.beginPath(); c.arc(0, -16 * u, 8.5 * u, 0, 7); c.fill(); c.fillStyle = e.hair || '#3b3550'; c.beginPath(); c.arc(0, -18 * u, 9 * u, Math.PI, 0); c.fill();
    c.fillStyle = '#2a1458'; if (o.z || e.sleep) { c.fillRect((-5 + f) * u, -15 * u, 4 * u, 1.6 * u); c.fillRect((1 + f) * u, -15 * u, 4 * u, 1.6 * u); } else { c.beginPath(); c.arc((-3 + f) * u, -15 * u, 1.5 * u, 0, 7); c.arc((3 + f) * u, -15 * u, 1.5 * u, 0, 7); c.fill(); }
  }
  if (o.crown) { c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-7 * u, -25 * u); c.lineTo(-7 * u, -33 * u); c.lineTo(-3 * u, -29 * u); c.lineTo(0, -34 * u); c.lineTo(3 * u, -29 * u); c.lineTo(7 * u, -33 * u); c.lineTo(7 * u, -25 * u); c.fill(); }
  if (e.hit > 0) { c.globalAlpha = .5; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -8 * u, 16 * u, 0, 7); c.fill(); c.globalAlpha = 1; }
  c.restore();
}
function animal(c, e, S) {
  const u = S / 40, f = e.face || 1, k = e.pet, col = { dog: '#d98841', cat: '#8f8aa3', horse: '#8a4b20', owl: '#a88a68' }[k], z = k === 'horse' ? 1.5 : k === 'owl' ? .8 : 1, b = Math.sin(e.walk || 0) * 2;
  c.save(); c.translate(e.x * S, e.y * S); c.scale(f * u * z, u * z); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 9, 12, 3.5, 0, 0, 7); c.fill(); c.fillStyle = col;
  if (k === 'owl') { c.beginPath(); c.ellipse(0, -3, 9, 12, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-4, -8, 4, 0, 7); c.arc(4, -8, 4, 0, 7); c.fill(); c.fillStyle = '#2a1458'; c.beginPath(); c.arc(-4, -8, 2, 0, 7); c.arc(4, -8, 2, 0, 7); c.fill(); c.fillStyle = '#ffa94d'; c.fillRect(-1.5, -5, 3, 4); }
  else { c.fillRect(-9, 0, 4, 9 + b); c.fillRect(5, 0, 4, 9 - b); c.beginPath(); c.ellipse(0, -2, 12, 6.5, 0, 0, 7); c.fill(); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(-11, -3); c.lineTo(-17, -9 + b); c.stroke(); c.beginPath(); c.arc(11, -9, 6.5, 0, 7); c.fill(); c.beginPath(); c.moveTo(6, -13); c.lineTo(8, -20); c.lineTo(12, -14); c.lineTo(15, -20); c.lineTo(17, -11); c.fill(); if (k === 'horse') { c.fillStyle = '#3b2a20'; c.fillRect(2, -15, 5, 11); } c.fillStyle = '#2a1458'; c.beginPath(); c.arc(13, -10, 1.6, 0, 7); c.fill(); }
  c.restore();
}
function tag(c, x, y, S, t, col = '#fff', sz = 11) { c.font = `800 ${Math.max(11, sz * S / 44)}px Nunito,system-ui,sans-serif`; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = 'rgba(16,8,48,.85)'; c.strokeText(t, x * S, y * S); c.fillStyle = col; c.fillText(t, x * S, y * S); }
function object(c, G, t, x, y, S, tm) {
  const X = x * S, Y = y * S, u = S / 40, b = (a, d, w, h, f, r = 0) => { c.fillStyle = f; if (r) { c.beginPath(); c.roundRect(X + a * u, Y + d * u, w * u, h * u, r * u); c.fill(); } else c.fillRect(X + a * u, Y + d * u, w * u, h * u); }, o = (a, d, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(X + a * u, Y + d * u, r * u, 0, 7); c.fill(); };
  const m = G.mods[x + ',' + y];
  if (t === 5) { b(16, 22, 8, 16, '#6b4526'); o(20, 14, 17, '#2f6b45'); o(14, 10, 10, '#3f8757'); }
  if (t === 6 || t === 8) { b(5, 8, 30, 27, t === 8 ? '#5d4630' : '#b97d3c', 3); b(5, 8, 30, 8, t === 8 ? '#33261a' : '#d99a52', 3); if (t === 6) b(17, 14, 6, 7, '#ffd23f'); }
  if (t === 7) { b(1, 6, 38, 29, '#7d3f46', 7); b(8, 11, 24, 18, '#9fb8c4', 4); b(17, 11, 6, 18, '#7d3f46'); }
  if (t === 10) for (let i = 0; i < 4; i++) { b(1 + i * 10, 4, 8, 34, i % 2 ? '#a56f38' : '#8f5d2d', 2); }
  if (t === 11) { b(0, 2, 5, 38, '#5d3a1b'); b(35, 2, 5, 38, '#5d3a1b'); c.globalAlpha = .55; b(5, 10, 30, 6, '#d99a52'); b(5, 25, 30, 6, '#d99a52'); c.globalAlpha = 1; }
  if (t === 12) { b(6, 26, 28, 7, '#5d3a1b', 3); const f = Math.sin(tm * 9) * 2; o(20, 19, 11 + f, '#ff8a3d'); o(20, 21, 6.5 + f / 2, '#ffd23f'); }
  if (t === 13) { b(8, 20, 24, 17, '#4b5178', 4); o(20, 17, 10, '#9aa3c7'); b(20, 14, 18, 5, '#2b2f55', 2); }
  if (t === 14) { b(6, 3, 28, 35, '#6b4526', 4); b(9, 5, 22, 9, '#fff', 3); b(9, 16, 22, 20, '#6a2ee8', 3); }
  if (t === 15) { b(3, 5, 34, 31, '#5a3b22', 4); const g = (m && m.grow) || 0; for (let i = 0; i < 6; i++) o(10 + i % 3 * 10, 14 + (i > 2 ? 13 : 0), 2 + g * 3, g >= 1 ? '#ff5f4c' : '#7bd389'); }
  if (t === 16) { b(18, 14, 4, 24, '#2b2f55'); o(20, 11, 7, '#ffe9a0'); }
  if (m && m.t >= 10 && m.hp < BUILD[m.t].hp) { b(6, 0, 28, 3, 'rgba(0,0,0,.5)'); b(6, 0, 28 * m.hp / BUILD[m.t].hp, 3, '#7bd389'); }
}
const darkness = h => h >= 7 && h < 18.5 ? 0 : h >= 18.5 && h < 21.5 ? (h - 18.5) / 3 * .9 : h >= 5 && h < 7 ? (7 - h) / 2 * .9 : .9;
let shade = null;
function draw(c, G, L, W, H, S, tm, ui) {
  const m = G.me, sh = L.shake > 0 ? (R() - .5) * 8 : 0, ox = W / 2 - m.x * S + sh, oy = H / 2 - m.y * S + sh; ui.ox = ox; ui.oy = oy; ui.S = S;
  c.fillStyle = COL[0]; c.fillRect(0, 0, W, H); c.save(); c.translate(ox, oy);
  const x0 = fl(-ox / S) - 1, x1 = fl((W - ox) / S) + 1, y0 = fl(-oy / S) - 1, y1 = fl((H - oy) / S) + 1, tops = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const t = tile(G, x, y), ch = chunk(G, ck(x), ck(y)), P = ch.place >= 0 ? PLACE[ch.place] : null, lx = x - ck(x) * CH, ly = y - ck(y) * CH; let g = t;
    if (t >= 5) g = t === 7 ? 1 : t === 6 || t === 8 ? 3 : t >= 10 ? (G.mods[x + ',' + y].u || 0) : 0;
    const k = (x * 7 + y * 13) & 7; c.fillStyle = g === 3 && P ? P.f : g === 4 ? P ? P.w : '#5e4a3c' : COL[g] || COL[0]; c.fillRect(x * S, y * S, S + 1, S + 1);
    if (g === 0 && k < 2) { c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect((x + .3) * S, (y + .4) * S, S * .1, S * .25); c.fillRect((x + .45) * S, (y + .3) * S, S * .1, S * .35); }
    if (g === 1 && (lx === 0 && ly > 2 && y % 2 || ly === 0 && lx > 2 && x % 2)) { c.fillStyle = '#c9c27a'; if (ly === 0) c.fillRect(x * S, (y + .93) * S, S, S * .1); else c.fillRect((x + .93) * S, y * S, S * .1, S); }
    if (g === 3) { c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 1; c.strokeRect(x * S, y * S, S, S); if (k === 3) { c.beginPath(); c.moveTo((x + .2) * S, (y + .2) * S); c.lineTo((x + .5) * S, (y + .6) * S); c.lineTo((x + .8) * S, (y + .5) * S); c.stroke(); } }
    if (g === 4) { c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(x * S, y * S, S + 1, S * .3); if (k === 1) { c.fillStyle = 'rgba(70,130,80,.6)'; c.fillRect((x + .2) * S, (y + .2) * S, S * .5, S * .8); } }
    if (t >= 5) tops.push([t, x, y]);
  }
  const ent = [...tops.map(a => ({ y: a[2] + .8, f: () => object(c, G, a[0], a[1], a[2], S, tm) })), ...L.z.map(z => ({ y: z.y, f: () => { const s = z.t === 'big' ? 1.45 : 1; c.save(); c.translate(z.x * S * (1 - s), z.y * S * (1 - s)); c.scale(s, s); person(c, { ...z, shirt: { walk: '#5d6fa8', run: '#c0584f', big: '#6d4d86' }[z.t], walk: tm * 5 + z.seed }, S, { z: '#8fc79a' }); c.restore(); } })),
    ...[...L.wild, ...G.crew].map(e => ({ y: e.y, f: () => e.kind === 'pet' ? animal(c, e, S) : person(c, e, S) })), { y: m.y, f: () => person(c, L.sleep ? { ...m, sleep: true } : m, S, { crown: !L.sleep }) }].sort((a, b) => a.y - b.y);
  for (const e of ent) e.f();
  if (L.swing > 0) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = S * .1; c.beginPath(); const a = L.dir - 1 + (.2 - L.swing) * 8; c.arc(m.x * S, m.y * S, S * 1.1, a, a + 1); c.stroke(); }
  c.strokeStyle = '#ffe9a0'; c.lineWidth = 3; for (const s of L.shots) { c.beginPath(); c.moveTo(s.x * S, s.y * S); c.lineTo(s.a * S, s.b * S); c.stroke(); }
  c.restore();
  // темнота с дырами от света
  const D = darkness(G.time);
  if (D > .01) {
    if (!shade) shade = document.createElement('canvas'); const q = .5; if (shade.width !== fl(W * q) || shade.height !== fl(H * q)) { shade.width = fl(W * q); shade.height = fl(H * q); }
    const d = shade.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, shade.width, shade.height); d.fillStyle = `rgba(8,5,36,${D})`; d.fillRect(0, 0, shade.width, shade.height); d.globalCompositeOperation = 'destination-out'; d.setTransform(q, 0, 0, q, ox * q, oy * q);
    const lamp = (x, y, r) => { const g = d.createRadialGradient(x * S, y * S, 0, x * S, y * S, r * S); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(.5, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.arc(x * S, y * S, r * S, 0, 7); d.fill(); };
    lamp(m.x, m.y, pet(G, 'owl') ? 4.2 : 2.4);
    if (!L.sleep) { const r = (pet(G, 'owl') ? 10 : 7.5) * S, g = d.createRadialGradient(m.x * S, m.y * S, 0, m.x * S, m.y * S, r); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(.7, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.beginPath(); d.moveTo(m.x * S, m.y * S); d.arc(m.x * S, m.y * S, r, L.dir - .45, L.dir + .45); d.fill(); }
    for (const [t, x, y] of tops) if (t === 12) lamp(x + .5, y + .5, 5.5 + Math.sin(tm * 7) * .15); else if (t === 16) lamp(x + .5, y + .3, 4.5);
    c.drawImage(shade, 0, 0, W, H);
  }
  c.save(); c.translate(ox, oy);
  for (const e of G.crew) if (dist(e, m) < 14) tag(c, e.x, e.y - .78, S, e.sleep ? 'Z z z' : e.down > 0 ? `${e.name} отдыхает` : e.name, e.kind === 'pet' ? '#ffd9a0' : CLS[e.cls].c);
  for (const w of L.wild) if (dist(w, m) < (D > .5 ? 5 : 14)) tag(c, w.x, w.y - .8, S, w.kind === 'npc' ? '!' : PETS[w.pet].n, '#ffd23f', w.kind === 'npc' ? 22 : 11);
  tag(c, m.x, m.y - .98, S, G.name, '#ffd23f', 12);
  for (const p of L.pops) { c.globalAlpha = Math.min(1, p.life * 2); tag(c, p.x, p.y - (1.1 - p.life) * .8, S, p.t, p.c, 13); } c.globalAlpha = 1;
  if (ui.build) { c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 1; for (let y = fl(m.y) - 6; y <= m.y + 6; y++) for (let x = fl(m.x) - 6; x <= m.x + 6; x++) if (!SOLID.has(tile(G, x, y))) c.strokeRect(x * S, y * S, S, S); }
  c.restore();
  // стрелка к базе
  const bx = G.base.x + .5 - m.x, by = G.base.y + .5 - m.y, bd = Math.hypot(bx, by); if (bd * S > Math.min(W, H) * .45) { const a = Math.atan2(by, bx), r = Math.min(W, H) * .36; c.save(); c.translate(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); c.fillStyle = '#ffd23f'; c.font = '800 13px Nunito,sans-serif'; c.textAlign = 'center'; c.fillText(`База ${Math.round(bd)} м`, 0, -14); c.rotate(a); c.beginPath(); c.moveTo(12, 0); c.lineTo(-7, -8); c.lineTo(-7, 8); c.fill(); c.restore(); }
}

/* ---------- звуки ---------- */
let AC = null, amb = null;
function sound(n) {
  if (!hook.sound()) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const t = AC.currentTime;
    const o = (f, f2, len, v, type = 'sine', at = 0) => { const a = AC.createOscillator(), g = AC.createGain(); a.type = type; a.frequency.setValueAtTime(f, t + at); a.frequency.exponentialRampToValueAtTime(f2, t + at + len); g.gain.setValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); a.connect(g); g.connect(AC.destination); a.start(t + at); a.stop(t + at + len); };
    ({ swing: () => o(500, 180, .1, .04, 'triangle'), hit: () => o(190, 60, .15, .2, 'square'), chop: () => o(240, 90, .09, .14, 'triangle'), ouch: () => o(330, 110, .25, .12, 'sawtooth'), puff: () => o(300, 70, .4, .1), shot: () => o(900, 200, .08, .06, 'square'), pick: () => { o(600, 900, .1, .1); o(900, 1200, .12, .1, 'sine', .08); }, join: () => [523, 659, 784, 1047].forEach((f, i) => o(f, f, .25, .1, 'triangle', i * .1)), horn: () => { o(392, 392, .4, .09, 'triangle'); o(294, 294, .6, .09, 'triangle', .4); }, moan: () => o(120 + R() * 40, 80, 1.1, .07, 'sawtooth'), cricket: () => { for (let i = 0; i < 4; i++) o(4200, 4100, .04, .012, 'sine', i * .07); }, bird: () => { o(1800, 2500, .1, .018); o(2300, 1700, .12, .018, 'sine', .14); }, step: () => o(110, 70, .05, .035) })[n]();
  } catch (e) { }
}

/* ---------- экран и управление ---------- */
let hook = { sound: () => true, speak() { }, save() { }, load: () => null, gem() { } }, ui = null;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const costTxt = c => Object.keys(c).map(k => `${RES[k]} ${c[k]}`).join(', ');
const clock = h => `${String(fl(h)).padStart(2, '0')}:${String(fl(h % 1 * 6) * 10).padStart(2, '0')}`;
const BEDS = [20, 21, 22, 23, 0, 1, 2];
const html = '<div id="sq"><canvas></canvas><div class="sqtop"><a class="sqx" href="#games" aria-label="Выйти из игры">✕</a><div class="sqhud"></div></div><div class="sqmsg" aria-live="polite"></div><div class="sqstick"><i></i></div><div class="sqbtns"><button type="button" data-sq="use" class="use" hidden></button><button type="button" data-sq="hit" class="hit">Удар</button></div><div class="sqmenu"><button type="button" data-sq="crew">Отряд</button><button type="button" data-sq="build">Строить</button><button type="button" data-sq="eat">Поесть</button><button type="button" data-sq="heal">Лечиться</button></div><div class="sqbuild" hidden></div><div class="sqpanel" hidden></div></div>';
function mount(el, h) {
  stop(); hook = h; el.innerHTML = html; const root = el.querySelector('#sq'), $ = s => root.querySelector(s), cv = $('canvas'), saved = hook.load();
  const U = ui = { G: saved, L: live(), keys: {}, stick: null, build: null, panel: null, root, cv, last: 0, saveT: 0, off: [] };
  const on = (t, e, f, o) => { t.addEventListener(e, f, o); U.off.push(() => t.removeEventListener(e, f, o)); };
  document.body.classList.add('insq');
  const close = () => { U.panel = null; $('.sqpanel').hidden = true; };
  const show = p => { U.panel = p; const b = $('.sqpanel'); b.hidden = false; b.innerHTML = panel(U.G, p); b.scrollTop = 0; };
  U.close = close; U.show = show;
  if (!U.G) show({ p: 'start' });
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); U.W = root.clientWidth; U.H = root.clientHeight; cv.width = U.W * d; cv.height = U.H * d; U.d = d; U.S = Math.max(34, Math.min(64, Math.min(U.W, U.H) / 10.5)); }; size(); on(window, 'resize', size);
  const act = (a, b) => {
    const G = U.G, L = U.L;
    if (a === 'begin') { const i = $('#sqname'), sx = root.querySelector('[name=sqsex]:checked'); U.G = fresh((i.value.trim() || 'Командир').slice(0, 14), sx ? sx.value : 'f'); U.L = live(); close(); note(U.L, `Командир ${U.G.name}, это твоя база! Осмотри соседние кварталы: восклицательный знак значит, что там человек.`, 1); save(); return; }
    if (!G) return;
    if (a === 'close') close(); else if (a === 'crew') U.panel && U.panel.p === 'crew' ? close() : show({ p: 'crew' });
    else if (a === 'use') { if (U.panel) return; const p = use(G, L); if (p) { show(p); if (p.p === 'npc') hook.speak(`Привет! Меня зовут ${p.o.name}. ${p.o.story}`); } }
    else if (a === 'eat') { if (G.res.food && G.me.food < 95) { G.res.food--; G.me.food = Math.min(100, G.me.food + 35); G.me.hp = Math.min(100, G.me.hp + 5); L.fx.push('pick'); } else note(L, G.res.food ? 'Ты не хочешь есть.' : 'Еды нет. Ищи её в магазинах и домах.'); }
    else if (a === 'heal') { if (G.res.med && G.me.hp < 98) { G.res.med--; G.me.hp = Math.min(100, G.me.hp + 45); L.fx.push('pick'); } else note(L, G.res.med ? 'Здоровье и так полное.' : 'Аптечек нет. Ищи их в больницах.'); }
    else if (a === 'build') { U.build = U.build ? null : 10; close(); bar(); }
    else if (a === 'tool') { U.build = b === 'del' ? 'del' : +b; bar(); }
    else if (a === 'recruit') { const c = recruit(G, L, U.panel.o); if (c) { show({ p: 'one', id: c.id, hi: 1 }); save(); } }
    else if (a === 'one') show({ p: 'one', id: +b });
    else if (a === 'robot') { const c = robot(G, L); if (c) show({ p: 'one', id: c.id, hi: 1 }); }
    else if (a === 'bed') { G.bed = +b; show({ p: 'crew' }); }
    else if (a === 'reset') show({ p: 'reset' }); else if (a === 'wipe') { hook.save(null); U.G = null; U.L = live(); show({ p: 'start' }); }
    else { const c = G.crew.find(x => x.id === U.panel?.id); if (!c) return;
      if (a === 'cls') c.cls = b; if (a === 'mode') c.mode = c.mode === 'go' ? 'base' : 'go'; if (a === 'mybed') c.bed = b === '' ? null : +b;
      if (a === 'chat') { if (c.said !== G.day) { c.said = G.day; fr(c, 6); } U.panel.say = one(TALK); hook.speak(U.panel.say); } if (a === 'gift' && G.res.food) { G.res.food--; fr(c, 8); U.panel.say = c.kind === 'pet' ? 'Вкусно! Хвост виляет.' : 'Ого, это мне? Спасибо, командир!'; L.fx.push('pick'); } show(U.panel); }
  };
  U.act = act;
  const bar = () => { const b = $('.sqbuild'); b.hidden = !U.build; root.classList.toggle('building', !!U.build); if (U.build) b.innerHTML = Object.keys(BUILD).map(t => `<button type="button" data-sq="tool" data-v="${t}" class="${U.build == t ? 'on' : ''}"><b>${BUILD[t].n}</b><small>${costTxt(price(U.G, t))}</small></button>`).join('') + `<button type="button" data-sq="tool" data-v="del" class="${U.build === 'del' ? 'on' : ''}"><b>Разобрать</b><small>вернёт половину</small></button><button type="button" data-sq="build"><b>Готово</b><small>закрыть</small></button>`; };
  on(root, 'click', e => { const b = e.target.closest('[data-sq]'); if (!b) return; e.stopPropagation(); if (b.dataset.sq !== 'hit') act(b.dataset.sq, b.dataset.v); });
  on(root, 'submit', e => { e.preventDefault(); act('begin'); });
  on($('.hit'), 'pointerdown', e => { e.preventDefault(); U.keys.hit = true; }); on(window, 'pointerup', () => { U.keys.hit = false; });
  on(cv, 'pointerdown', e => { if (!U.G) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (U.build) { const s = put(U.G, U.L, fl((x - U.ox) / U.S), fl((y - U.oy) / U.S), U.build); if (s) note(U.L, s); bar(); return; } if (U.stick) return; U.stick = { id: e.pointerId, x0: x, y0: y, x: 0, y: 0 }; const st = $('.sqstick'); st.style.cssText = `display:block;left:${x}px;top:${y}px`; try { cv.setPointerCapture(e.pointerId); } catch (_) { } });
  on(cv, 'pointermove', e => { const s = U.stick; if (!s || s.id !== e.pointerId) return; const r = cv.getBoundingClientRect(); let x = (e.clientX - r.left - s.x0) / 48, y = (e.clientY - r.top - s.y0) / 48; const l = Math.max(1, Math.hypot(x, y)); s.x = x / l; s.y = y / l; $('.sqstick i').style.transform = `translate(${s.x * 40}px,${s.y * 40}px)`; });
  const up = e => { if (U.stick && U.stick.id === e.pointerId) { U.stick = null; $('.sqstick').style.display = 'none'; $('.sqstick i').style.transform = ''; } }; on(cv, 'pointerup', up); on(cv, 'pointercancel', up);
  const K = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', Space: 'hit' };
  on(window, 'keydown', e => { if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey) return; if (e.code === 'Escape') { if (U.build) act('build'); else if (U.G) close(); } if (K[e.code]) { if (U.panel && e.code === 'Space') return; U.keys[K[e.code]] = true; e.preventDefault(); } if (!e.repeat) { if (e.code === 'KeyE') act('use'); if (e.code === 'KeyB') act('build'); if (e.code === 'KeyQ') act('crew'); } });
  on(window, 'keyup', e => { if (K[e.code]) U.keys[K[e.code]] = false; }); on(window, 'blur', () => { U.keys = {}; }); on(document, 'visibilitychange', () => { if (document.hidden) save(); });
  const save = U.save = () => { if (U.G) hook.save(U.G); };
  const frame = now => {
    if (ui !== U) return; if (!root.isConnected) { stop(); return; } U.raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - U.last) / 1000 || 0); U.last = now; const G = U.G; if (!G) return;
    const L = U.L, k = U.keys;
    if (!U.panel) { const s = U.stick; step(G, L, dt, { x: s ? s.x : (k.r ? 1 : 0) - (k.l ? 1 : 0), y: s ? s.y : (k.d ? 1 : 0) - (k.u ? 1 : 0), hit: k.hit });
      if ((U.amb = (U.amb || 2) - dt) < 0) { U.amb = 2 + R() * 3; sound(nearZ(L, G.me, 9) ? 'moan' : night(G) ? 'cricket' : 'bird'); } const w = fl((G.me.walk || 0) / 3.1); if (w !== U.foot) { U.foot = w; sound('step'); } }
    for (const f of L.fx) sound(f); L.fx = []; if (L.gem) { L.gem = 0; hook.gem(); save(); }
    for (const q of L.msgs) if (q.voice) { q.voice = 0; hook.speak(q.t); }
    const c = cv.getContext('2d'); c.setTransform(U.d, 0, 0, U.d, 0, 0); draw(c, G, L, U.W, U.H, U.S, now / 1000, U);
    if ((U.hudT = (U.hudT || 0) - dt) <= 0) { U.hudT = .15; $('.sqhud').innerHTML = `<span><b>День ${G.day}, ${clock(G.time)}</b> ${night(G) ? 'ночь' : 'день'}</span><span class="bars"><i title="Здоровье"><u style="width:${G.me.hp}%;background:#ff5f7e"></u></i><i title="Сытость"><u style="width:${G.me.food}%;background:#ffa94d"></u></i></span><span>Дерево <b>${G.res.wood}</b></span><span>Детали <b>${G.res.parts}</b></span><span>Еда <b>${G.res.food}</b></span><span>Аптечки <b>${G.res.med}</b></span><span>Отряд <b>${G.crew.length}</b></span>`;
      const a = U.panel || U.build ? null : target(G, L), b = $('.use'); b.hidden = !a; if (a && b.textContent !== a.t) b.textContent = a.t; $('.sqmsg').innerHTML = L.msgs.map(q => `<p>${esc(q.t)}</p>`).join(''); }
    if ((U.saveT += dt) > 5) { U.saveT = 0; save(); }
  };
  U.raf = requestAnimationFrame(frame);
}
function stop() { if (!ui) return; const U = ui; ui = null; cancelAnimationFrame(U.raf); if (U.G) hook.save(U.G); U.off.forEach(f => f()); document.body.classList.remove('insq'); }
function panel(G, p) {
  const X = '<button type="button" class="sqclose" data-sq="close">Закрыть</button>', b = (a, v, t, s = '', on = false, off = false) => `<button type="button" data-sq="${a}" data-v="${v}" class="${on ? 'on' : ''}" ${off ? 'disabled' : ''}><b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`;
  if (p.p === 'start') return '<form><h2>Отряд</h2><p>Город опустел, по улицам бродят зомби. Но где-то в заброшках прячутся люди. Собери их в отряд! Ты командир.</p><label for="sqname">Как тебя зовут, командир?</label><input id="sqname" maxlength="14" autocomplete="off" placeholder="Имя"><div class="sqsex"><label><input type="radio" name="sqsex" value="f" checked> Девочка</label><label><input type="radio" name="sqsex" value="m"> Мальчик</label></div><p class="small">Телефон: веди пальцем по экрану, чтобы идти. Компьютер: WASD или стрелки, пробел — удар, E — действие, B — строить, Q — отряд. Деревья тоже рубят ударом.</p><button class="btn" type="submit">В город!</button></form>';
  if (p.p === 'reset') return `<h2>Начать заново?</h2><p>База и весь отряд пропадут навсегда.</p><div class="sqgrid">${b('wipe', '', 'Да, начать заново')}${b('crew', '', 'Нет, оставить')}</div>`;
  if (p.p === 'npc') { const o = p.o, ok = !o.ask || can(G, o.ask); return `<h2>${esc(o.name)}</h2><p>«Привет! Меня зовут <b>${esc(o.name)}</b>. ${o.story} ${o.ask ? o.ask.med ? 'Мне нужна аптечка. Поможешь?' : 'Я очень хочу есть. Поделишься едой?' : 'Можно мне с тобой?'}»</p><div class="sqgrid">${b('recruit', '', 'Взять в отряд', o.ask ? `отдать: ${costTxt(o.ask)}${ok ? '' : ' (не хватает)'}` : '', true, !ok)}${b('close', '', 'Не сейчас')}</div>`; }
  if (p.p === 'one') {
    const c = G.crew.find(x => x.id === p.id); if (!c) return X; const f = c.fr >= 80 ? 'лучшие друзья' : c.fr >= 50 ? 'друзья' : c.fr >= 25 ? 'приятели' : 'только познакомились', heart = `<p>Дружба: <b>${f}</b> (${Math.round(c.fr)} из 100). Чем крепче дружба, тем лучше помощь.</p><span class="sqheart"><u style="width:${c.fr}%"></u></span>`;
    const mode = b('mode', '', c.mode === 'go' ? 'Идёт с тобой' : 'Живёт на базе', 'нажми, чтобы поменять');
    if (c.kind === 'pet') return `<h2>${esc(c.name)}</h2><p>${PETS[c.pet].n}: ${PETS[c.pet].d}.</p>${p.say ? `<p class="sqsay">${p.say}</p>` : ''}${heart}<div class="sqgrid">${b('gift', '', 'Угостить', 'еда 1', false, !G.res.food)}${mode}</div>${X}`;
    return `<h2>${esc(c.name)}</h2>${p.hi ? '<p><b>Теперь в твоём отряде!</b> Кем назначишь?</p>' : ''}${p.say ? `<p class="sqsay">«${p.say}»</p>` : ''}${heart}<div class="sqgrid">${b('chat', '', 'Поболтать', 'раз в день укрепляет дружбу')}${c.kind === 'robot' ? '' : b('gift', '', 'Угостить', 'еда 1', false, !G.res.food)}${mode}</div>
    <h3>Класс</h3><div class="sqgrid">${Object.keys(CLS).filter(k => k !== 'none').map(k => b('cls', k, CLS[k].n, CLS[k].d, c.cls === k)).join('')}</div>${c.kind === 'robot' ? '<p class="small">Роботы не спят и не едят.</p>' : c.cls === 'guard' ? '<p class="small">Охранник ночью не спит, отбой не для него.</p>' : `<h3>Свой отбой</h3><div class="sqbeds">${b('mybed', '', 'Как у всех', '', c.bed === null)}${BEDS.map(h => b('mybed', h, h + ':00', '', c.bed === h)).join('')}</div>`}${X}`; }
  const rc = robotCost(G);
  return `<h2>${esc(G.name)} и отряд</h2><p>В отряде: ${G.crew.length}. Прогнали зомби: ${G.kills}.</p><h3>Общий отбой</h3><div class="sqbeds">${BEDS.map(h => b('bed', h, h + ':00', '', G.bed === h)).join('')}</div><p class="small">После отбоя люди идут на базу спать, а ты можешь гулять дальше. Если отбой позже 23:00, утром они уставшие.</p>
  <h3>Мастерская</h3><div class="sqgrid">${b('robot', '', 'Собрать робота', costTxt(rc), false, !can(G, rc))}</div><h3>Кто с тобой</h3>${G.crew.length ? `<div class="sqgrid">${G.crew.map(c => b('one', c.id, esc(c.name), `${c.kind === 'pet' ? PETS[c.pet].n : CLS[c.cls].n}, дружба ${Math.round(c.fr)}`)).join('')}</div>` : '<p>Пока никого. Иди в соседние кварталы и ищи восклицательный знак.</p>'}${X}<button type="button" class="sqclose dim" data-sq="reset">Начать игру заново</button>`;
}
return { mount, stop, fresh, live, step, use, recruit, robot, put, target, tile, chunk, panel, T, BUILD, CLS, SOLID, asleep, enlist, newPerson, nearFree, get ui() { return ui; } };
})();

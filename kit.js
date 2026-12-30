// Помощники для предметов, где ответ выбирают из вариантов (русский, окружающий мир, чтение, английский).
// Задание: { q: html вопроса, a: правильный ответ, opts: варианты, hint: подсказка, say?: что сказать вслух вместо q }

// Достаёт элементы по одному в случайном порядке; повтор начнётся, только когда пройдены все.
function bagOf(items) { let b = []; return () => { if (!b.length) b = shuffle(items); return b.pop(); }; }
// Числовые варианты стоят по порядку, остальные перемешаны.
const order = o => o.every(x => /^\d+$/.test(x)) ? o.sort((a, b) => a - b) : shuffle(o);

// Вопросы строками: «вопрос | ответ | неверные через ; | подсказка (можно не писать)».
function quiz(id, t, ex, hint, text) {
  const next = bagOf(text.trim().split('\n').map(l => l.split('|').map(x => x.trim())));
  return { id, t, ex, gen() { const [q, a, w, h] = next(); return { q, a, opts: order([a, ...w.split(';').map(x => x.trim())]), hint: h || hint }; } };
}

// Вставь букву: «м(о|а)ре:моря» — в скобках сначала верная буква, потом неверная; после двоеточия проверочное слово.
// Знак «-» значит, что буква не нужна.
function fill(id, t, ex, hint, text) {
  const none = text.includes('-'), lab = x => x === '-' ? 'ничего' : x;
  const next = bagOf(text.trim().split(/\s*[,\n]\s*/).filter(Boolean));
  const ask = none ? 'Вставь букву, если она нужна:' : 'Вставь пропущенную букву:';
  return { id, t, ex, gen() {
    const [, pre, a, w, post, chk] = next().match(/^(.*)\((.+?)\|(.+?)\)([^:]*)(?::(.*))?$/);
    const word = pre + (a === '-' ? '' : a) + post;
    return { q: `${ask}${big(pre + '_' + post)}`, say: `${ask} ${word}`, a: lab(a), opts: shuffle([lab(a), lab(w)]), hint: chk ? `${hint} Проверочное слово: <b>${chk}</b>.` : hint };
  } };
}

// Английские слова строками через «;»: «cat — кошка; dog — собака». Объяснение — сам список слов.
function words(id, t, intro, text) {
  const W = text.split(';').map(p => p.split(' — ').map(x => x.trim()));
  const ex = `<p>${intro}</p><div class="wl">${W.map(([e, ru]) => `<p><b>${e}</b> — ${ru}</p>`).join('')}</div>`;
  const next = bagOf(W);
  return { id, t, ex, gen() {
    const [e, ru] = next(), o = shuffle(W.filter(w => w[0] !== e)).slice(0, 3);
    return Math.random() < .5
      ? { q: `Что это значит?${big(e)}`, say: `Что значит ${e}?`, a: ru, opts: shuffle([ru, ...o.map(w => w[1])]), hint: `${e} — это «${ru}».` }
      : { q: `Как по-английски «${ru}»?`, a: e, opts: shuffle([e, ...o.map(w => w[0])]), hint: `«${ru}» по-английски — ${e}.` };
  } };
}

// «Тихий город»: сюжетная игра на выживание. Здесь данные, правила и рисунки; app.js хранит игру и озвучивает.
// Осторожно, спойлеры! Всё состояние игры C — обычный JSON, поэтому его можно сохранить на устройстве.
const CITY = (() => {
const DAYS = 12, ENERGY = 3;
const pl = (n, a, b, c) => { const x = n % 10, y = n % 100; return n + ' ' + (x === 1 && y !== 11 ? a : x >= 2 && x <= 4 && (y < 12 || y > 14) ? b : c); };
const chance = p => Math.random() < p;

/* ---------- люди ---------- */
const PEOPLE = {
  zoya: { n: 'Зоя', job: 'повар', does: 'еды тратится меньше', c: '#ffa94d', hair: '#8a3b1e', long: 1, talk: ['До всего этого у меня было кафе «Пончик». Когда всё закончится, угощу весь город!', 'Знаешь, что странно? В моём кафе вечером всегда играло радио. И в тот вечер тоже.'] },
  anya: { n: 'Аня', job: 'врач', does: 'лечит каждое утро', c: '#4cc9f0', hair: '#3b2a20', long: 1, talk: ['Я слушала сердце у одного зомби, пока убегала. Представляешь, оно бьётся! Медленно и спокойно.', 'Никто из них никого не укусил. Они просто идут на шум и толкаются. Странная болезнь.'] },
  tim: { n: 'Тим', job: 'школьник', does: 'находит больше вещей', c: '#7bd389', hair: '#d9902f', talk: ['Я просидел на крыше два дня! Зато весь город изучил. Каждый вечер огни на вышке мигают.', 'Моя сестра Соня тоже там, среди них. Я видел её у фонтана. Мы же её вернём, правда?'] },
  boris: { n: 'Борис', job: 'механик', does: 'стройка дешевле, чинит автобус', c: '#ff8fab', hair: '#5c5470', beard: 1, talk: ['Дай мне детали, и я починю что угодно. Кроме будильника, их я терпеть не могу!', 'Возил я как-то грузы на вышку. Ящики тяжёлые, а внутри что-то тихонько поёт.'] },
  dog: { n: 'Бублик', job: 'пёс', does: 'помогает в бою: удар +1', c: '#ffd23f', dog: 1, talk: ['Гав! (Бублик приносит тебе тапок. Чей он, неизвестно.)', 'Бублик смотрит на вышку и тихонько подвывает. Кажется, он слышит то, чего не слышишь ты.'] },
  lev: { n: 'Лев', job: 'старик из метро', does: 'удваивает опыт', c: '#b69cff', hair: '#e9e5fb', beard: 1, talk: ['Я… раньше работал с техникой. Давно. Не спрашивай, пожалуйста.', 'Иногда люди хотят сделать доброе дело, а выходит беда. Можно ли такого человека простить? Подумай, не отвечай сейчас.'] }
};

/* ---------- зомби ---------- */
const FOES = {
  walk: { n: 'Бродяга', hp: 9, d: 2, xp: 1, c: '#8fc79a', w: '#5d6fa8' },
  run: { n: 'Бегун', hp: 8, d: 3, xp: 2, c: '#a6d18a', w: '#c0584f' },
  big: { n: 'Громила', hp: 19, d: 4, xp: 3, c: '#7fb5a0', w: '#6d4d86', big: 1 },
  boss: { n: 'Робот-страж', hp: 38, d: 5, xp: 6, c: '#9aa3c7', w: '#4b5178', big: 1, robot: 1 }
};

/* ---------- улики ---------- */
const CLUES = {
  tune: 'Мелодия. В девять вечера все радио города играют одну и ту же тихую песню.',
  sleep: 'Карточки больных. «Пульс ровный, глаза закрыты. Пациенты не больны. Они СПЯТ».',
  phones: 'Дневник радиокружка. Кто сидел в наушниках, тот не стал зомби.',
  truck: 'Накладная. Лаборатория «Сон» отправила на вышку машину «Колыбельная».',
  badge: 'Пропуск. «Лаборатория «Сон». Профессор Лев Лунин». На фото старик из метро.'
};

/* ---------- места и сцены ---------- */
// Сцены идут по порядку. Выбор: t — надпись, need — чего не хватает, go — что произошло (возвращает рассказ),
// foes — бой, а win — награда после победы. stay — сцена остаётся на потом, силы не тратятся.
const has = (C, p) => C.people.includes(p);
const add = (C, k, n) => { C[k] = Math.max(0, C[k] + n); };
const heal = (C, n) => { C.hp = Math.max(0, Math.min(C.max, C.hp + n)); };
const join = (C, p) => { if (!has(C, p)) C.people.push(p); return ` <b>${PEOPLE[p].n} теперь с тобой: ${PEOPLE[p].does}.</b>`; };
const clue = (C, k) => { if (!C.clues.includes(k)) C.clues.push(k); return ` <b>Новая улика!</b> ${CLUES[k]}`; };
const lack = (C, k, n) => C[k] < n ? `нужно: ${NAMES[k]} ${n}` : '';
const NAMES = { food: 'еда', parts: 'детали', med: 'аптечки' };
const LATER = { t: 'Уйти и вернуться позже', stay: 1 };
const sneak = C => .55 + C.agi * .15;

const PLACES = {
  shop: { n: 'Магазин', loot: { food: 3, parts: 1 }, sc: [
    { t: 'Двери магазина открыты, тележки перевёрнуты. Между полками бродит зомби и что-то бормочет. За ним стоят коробки с едой.', ch: [
      { t: 'Прокрасться к коробкам', go: C => chance(sneak(C)) ? (add(C, 'food', 4), 'Тихо, как мышка! Зомби ничего не замечает. Еда +4.') : null, foes: ['walk'], win: C => (add(C, 'food', 4), 'Под ногой хрустнули чипсы, пришлось драться. Зато коробки твои! Еда +4.') },
      { t: 'Выйти на бой', foes: ['walk'], win: C => (add(C, 'food', 4), add(C, 'parts', 1), 'Путь свободен! Еда +4, детали +1.') }] },
    { t: 'Из-за двери склада кто-то стучит: «Эй! Есть там кто живой? Меня завалило, и я не ела два дня!»', ch: [
      { t: 'Разобрать завал и поделиться едой (еда 1)', need: C => lack(C, 'food', 1), go: C => (add(C, 'food', -1), 'Из-за двери выходит женщина в фартуке: «Я Зоя! Спасибо! Теперь за обеды отвечаю я».' + join(C, 'zoya')) },
      { t: 'Разобрать завал без еды', go: C => (heal(C, -2), 'Работать на голодный желудок тяжело: здоровье −2. «Я Зоя! Не беда, сейчас что-нибудь приготовим».' + join(C, 'zoya')) },
      LATER] },
    { t: 'Уже почти девять вечера. Вдруг радио на кассе включается само. Из него льётся тихая, очень красивая песенка. Тебе хочется присесть… и закрыть глаза…', ch: [
      { t: 'Выключить радио!', go: C => 'Щёлк! Сон как рукой сняло. На улице та же песня играет из каждого окна.' + clue(C, 'tune') },
      { t: 'Дослушать песню', go: C => (heal(C, -3), 'Глаза слипаются, ты падаешь и больно стукаешься о прилавок. От удара сон проходит. Здоровье −3.' + clue(C, 'tune')) }] }] },
  hosp: { n: 'Больница', loot: { med: 1, parts: 1 }, sc: [
    { t: 'В коридоре мигает лампа. Врач в белом халате держит дверь, а в неё ломятся двое зомби. «Помоги! Долго я их не удержу!»', ch: [
      { t: 'Броситься на помощь', foes: ['walk', 'walk'], win: C => (add(C, 'med', 1), '«Ты вовремя! Я Аня. Врач тебе точно пригодится». Аптечки +1.' + join(C, 'anya')) },
      { t: 'Отвлечь их сиреной (детали 2)', need: C => lack(C, 'parts', 2), go: C => (add(C, 'parts', -2), 'Сирена воет в другом конце коридора, и зомби бредут туда. Врач выбегает к тебе: «Гениально! Я Аня».' + join(C, 'anya')) },
      LATER] },
    { t: 'В кабинете главного врача на столе лежит стопка карточек. Все они заполнены в один день: в тот самый, когда всё началось.', ch: [
      { t: 'Прочитать карточки', go: C => 'Ты читаешь одну карточку за другой, и по спине бегут мурашки.' + clue(C, 'sleep') }] },
    { t: 'Склад лекарств! Но перед ним дремлет громила. На полке у входа лежит одна аптечка, а внутри их целая гора.', ch: [
      { t: 'Взять одну и тихо уйти', go: C => (add(C, 'med', 1), 'Иногда осторожность важнее. Аптечки +1.') },
      { t: 'Сразиться за весь склад', foes: ['big'], win: C => (add(C, 'med', 4), 'Громила садится на пол и сопит. Склад твой! Аптечки +4.') }] }] },
  school: { n: 'Школа', loot: { parts: 2, food: 1 }, sc: [
    { t: 'На крыше школы мальчишка машет красной курткой. Лестница сломана, а во дворе носится зомби-бегун.', ch: [
      { t: 'Залезть по трубе', go: C => chance(sneak(C)) ? 'Ты наверху! Мальчик сияет: «Ого, как в кино! Я Тим. Возьмёшь меня с собой?»' + join(C, 'tim') : (heal(C, -4), 'Труба скрипит, и ты падаешь в кусты. Здоровье −4. Зато со второй попытки всё выходит! «Я Тим!» — говорит мальчик.' + join(C, 'tim')) },
      { t: 'Прогнать бегуна', foes: ['run'], win: C => 'Мальчик спускается по верёвке из шарфов: «Вот это бой! Я Тим, я с тобой!»' + join(C, 'tim') },
      LATER] },
    { t: 'Дверь с табличкой «Радиокружок». Внутри паяльники, провода и толстая тетрадь. На стене висят большие наушники.', ch: [
      { t: 'Взять наушники и тетрадь', go: C => { C.flags.phones = 1; return 'В наушниках ночью спокойнее: защита убежища +1.' + clue(C, 'phones'); } }] },
    { t: 'В спортзале темно. Кто-то огромный бросает мяч в стену: бум… бум… Это же учитель физкультуры! За ним стойка со снаряжением.', ch: [
      { t: 'Принять вызов', foes: ['big'], win: C => { C.weapon++; return 'Учитель ложится на маты и храпит. Ты берёшь крепкую биту. Оружие стало лучше: удар +2!'; } },
      { t: 'Бросить мяч в коридор', go: C => chance(sneak(C)) ? (add(C, 'parts', 3), 'Он послушно бежит за мячом! Ты хватаешь инструменты и убегаешь. Детали +3.') : (heal(C, -3), add(C, 'parts', 2), 'Мяч отскочил прямо в тебя! Здоровье −3. Но кое-что ты всё-таки уносишь. Детали +2.') }] }] },
  garage: { n: 'Гараж', loot: { parts: 3 }, sc: [
    { t: 'Из-под грузовика торчат ботинки. «Не бойся, я не зомби! Я механик. Домкрат сломался, и я застрял. Ещё и руку поранил».', ch: [
      { t: 'Дать аптечку (аптечки 1)', need: C => lack(C, 'med', 1), go: C => (add(C, 'med', -1), add(C, 'parts', 3), 'Вдвоём вы поднимаете грузовик. «Я Борис. Держи запчасти, хорошему человеку не жалко!» Детали +3.' + join(C, 'boris')) },
      { t: 'Поднять грузовик руками', go: C => (heal(C, -4), 'Ух, тяжело! Здоровье −4. Зато Борис на свободе и жмёт тебе руку.' + join(C, 'boris')) },
      LATER] },
    { t: 'В дальнем боксе под брезентом стоит старый жёлтый автобус. Мотор разобран, но колёса целы. На нём можно было бы увезти всех из города…', ch: [
      { t: 'Запомнить это место', go: C => { C.flags.bus = 1; return 'Теперь автобус можно починить в убежище. Нужны Борис и 10 деталей.'; } }] },
    { t: 'В кабинете диспетчера звонит телефон. Ты берёшь трубку, а там та самая тишина. Зато на столе лежит папка «Срочные грузы». За дверью шаркают шаги.', ch: [
      { t: 'Схватить папку и бежать', go: C => chance(sneak(C)) ? 'Успеваешь выскочить в окно!' + clue(C, 'truck') : null, foes: ['run'], win: C => 'Бегун был быстрый, но ты быстрее.' + clue(C, 'truck') },
      { t: 'Встретить гостя', foes: ['walk', 'run'], win: C => (add(C, 'parts', 3), 'Путь свободен, и ящик с запчастями тоже твой. Детали +3.' + clue(C, 'truck')) }] }] },
  park: { n: 'Парк', loot: { food: 2, parts: 1 }, sc: [
    { t: 'Под скамейкой сидит рыжий пёс. Он дрожит, но хвост уже виляет. На ошейнике написано «Бублик».', ch: [
      { t: 'Накормить пса (еда 1)', need: C => lack(C, 'food', 1), go: C => (add(C, 'food', -1), 'Бублик съедает всё за секунду и облизывает тебе нос.' + join(C, 'dog')) },
      { t: 'Нарвать ему малины с колючего куста', go: C => (heal(C, -2), 'Ай, колется! Здоровье −2. Зато Бублик, оказывается, обожает малину.' + join(C, 'dog')) },
      LATER] },
    { t: 'У фонтана стоит девочка-зомби и держит за верёвочку сдувшийся шарик. Она не нападает. Рядом с ней лежит рюкзак.', ch: [
      { t: 'Взять рюкзак', go: C => (add(C, 'food', 4), 'Еда +4. Девочка тихо говорит: «Мама, ещё пять минуточек…» Разве зомби так говорят?') },
      { t: 'Не трогать рюкзак и укрыть девочку пледом', go: C => { C.flags.sonya = 1; return 'Девочка улыбается с закрытыми глазами. На рюкзаке написано «Соня, 2 „Б“». Ты это запомнишь.'; } }] },
    { t: 'Карусель крутится сама собой, и на ней катается громила. Из будки управления торчат отличные детали.', ch: [
      { t: 'Остановить карусель и драться', foes: ['big'], win: C => (add(C, 'parts', 6), 'У громилы кружится голова, и он садится на траву. Детали +6.') },
      { t: 'Разобрать будку, пока он катается', go: C => chance(sneak(C)) ? (add(C, 'parts', 5), 'Он так и не заметил! Детали +5.') : null, foes: ['big'], win: C => (add(C, 'parts', 6), 'Карусель остановилась не вовремя, но ты справляешься! Детали +6.') }] }] },
  metro: { n: 'Метро', open: C => C.day >= 3 ? '' : 'откроется на 3-й день', loot: { food: 1, parts: 2 }, sc: [
    { t: 'Эскалатор не работает, внизу темнота. Фонарик выхватывает два силуэта на платформе. Они тебя слышат.', ch: [
      { t: 'Спуститься и сражаться', foes: ['run', 'walk'], win: C => (add(C, 'parts', 3), add(C, 'food', 1), 'На станции становится тихо. В киоске есть чем поживиться: детали +3, еда +1.') }, LATER] },
    { t: 'В пустом вагоне сидит старик в плаще и кашляет. Рядом потёртый чемодан. «Уходи, — говорит он. — Я не заслужил помощи».', ch: [
      { t: 'Всё равно помочь (аптечки 1)', need: C => lack(C, 'med', 1), go: C => (add(C, 'med', -1), 'Старик долго смотрит на тебя. «Ты добрая душа. Зови меня Лев. Я пойду с вами. Может, ещё сумею всё исправить».' + join(C, 'lev')) },
      LATER] },
    { t: 'Под сиденьем вагона что-то блестит. Это пластиковая карточка с фотографией.', ch: [
      { t: 'Поднять карточку', go: C => 'Ты протираешь её рукавом и замираешь.' + clue(C, 'badge') }] }] },
  tower: { n: 'Радиовышка', open: C => C.day >= 5 ? '' : 'откроется на 5-й день', loot: { parts: 3 }, sc: [
    { t: 'Вышка гудит, на самом верху мигает красный огонь. Чем ближе к ней, тем больше вокруг зомби. Дверь охраняют двое.', ch: [
      { t: 'Прорваться внутрь', foes: ['big', 'run'], win: C => (add(C, 'parts', 3), 'Дверь открыта. Внутри жужжит аппаратура. Детали +3.') }, LATER] },
    { t: 'Главный пульт весь в искрах. Если его починить, отсюда можно будет передать на весь город что угодно.', ch: [
      { t: 'Починить передатчик (детали 7)', need: C => lack(C, 'parts', 7), go: C => { add(C, 'parts', -7); C.flags.tower = 1; return 'Лампочки загораются зелёным. Передатчик готов! Но что передать? Ответ, похоже, в лаборатории.'; } }, LATER] }] },
  lab: { n: 'Лаборатория', open: C => C.clues.length >= 4 ? '' : `улики: ${C.clues.length} из 4`, loot: { parts: 2, med: 1 }, sc: [
    { t: 'Улики привели тебя сюда: белое здание с луной на вывеске, лаборатория «Сон». Ворота открываются, и путь преграждает огромный робот: «Тише. Город спит».', ch: [
      { t: 'Сразиться со стражем', foes: ['boss'], win: C => (add(C, 'med', 2), 'Робот замирает, его глаза гаснут. Аптечки +2. Дверь в главный зал открыта.') }, LATER] },
    { t: C => 'В зале тихо поёт машина «Колыбельная». На экране запись: «Она поможет всем, кого мучают кошмары. Профессор Лунин». Песня вышла слишком сильной: весь город уснул и ходит во сне. Зомби — это просто спящие люди!' + (has(C, 'lev') ? ' Лев снимает шляпу: «Это сделал я. Моя внучка боялась засыпать. Я хотел помочь…»' : ''), ch: [
      { t: 'Простить Льва', show: C => has(C, 'lev'), go: () => 'Лев вытирает глаза. «Спасибо. Тогда слушай: если передать с вышки утреннюю песню, проснутся все. Я её сочиню».' },
      { t: 'Прогнать Льва', show: C => has(C, 'lev'), go: C => { C.people = C.people.filter(p => p !== 'lev'); C.flags.levGone = 1; return 'Лев молча берёт чемодан и уходит. Теперь придётся справляться без него.'; } },
      { t: 'Прочитать записи до конца', show: C => !has(C, 'lev'), go: C => 'В конце записей сказано: «Разбудить всех может только утренняя песня. Но сочинить её сумеет один человек: я сам».' + (C.flags.levGone ? '' : ' Где же искать этого профессора?') }] },
    { t: 'Перед тобой пульт «Колыбельной». Пора решать судьбу города.', ch: [
      { t: 'Включить утреннюю песню на весь город', need: C => !has(C, 'lev') ? 'нужен тот, кто её сочинит' : !C.flags.tower ? 'нужен починенный передатчик на вышке' : '', end: 'wake' },
      { t: 'Просто выключить машину', end: 'off' },
      LATER] }] }
};
const LOOT_T = {
  shop: ['Ты обыскиваешь нижние полки.', 'В подсобке нашлась забытая тележка.'], hosp: ['Ты проверяешь шкафчики в палатах.', 'В машине скорой помощи кое-что осталось.'],
  school: ['В столовой и в кабинете труда есть полезное.', 'Ты заглядываешь в шкафчики.'], garage: ['Ты разбираешь старую машину.', 'В ящиках полно болтов и пружин.'],
  park: ['На кустах созрела малина, а в киоске остались сухарики.', 'Ты ищешь среди палаток.'], metro: ['Ты обходишь дальний вагон.', 'В служебной комнате есть ящики.'],
  tower: ['Ты снимаешь детали со старых антенн.'], lab: ['Ты осматриваешь пустые кабинеты.']
};

/* ---------- ночи и концовки ---------- */
const NIGHTS = ['Первая ночь. За окном шаркают шаги.', 'Кто-то скребётся в дверь и вздыхает.', 'Огни на вышке мигают три раза. Зомби все разом поворачивают головы.', 'Идёт дождь. По лужам шлёпают десятки ног.', 'Далеко играет музыка. Кто её включил?', 'Полная луна. Зомби ходят по улице кругами, будто водят хоровод.', 'Электричества нет, но радио соседей всё равно поёт.', 'Песня звучит громче, чем вчера. И зомби стало больше.', 'Туман такой густой, что видно только силуэты.', 'Земля дрожит. Идут громилы.', 'Песня играет уже без остановки. Глаза слипаются у всех.', 'Последняя ночь. Весь спящий город собрался у твоих дверей.'];
const ENDS = {
  wake: { n: 'Доброе утро, город!', mood: 'cheer', t: C => `С вышки льётся утренняя песня. Зомби останавливаются, зевают, потягиваются… и открывают глаза! Люди обнимаются прямо на улицах. Лев слышит: «Дедушка!» и бежит навстречу внучке.${has(C, 'tim') ? ' Тим находит свою сестру Соню.' : ''}${C.flags.sonya ? ' Девочка Соня возвращает тебе плед: «Спасибо! Под ним снились хорошие сны».' : ''}${has(C, 'zoya') ? ' А Зоя печёт пончики на весь город.' : ''} Ты спасаешь всех!` },
  off: { n: 'Тишина', mood: 'happy', t: () => 'Щёлк. Песня смолкает. Зомби садятся на землю и засыпают по-настоящему. Кто-то проснётся завтра, а кто-то только через месяц. Вам предстоит долго за всеми ухаживать, но опасности больше нет. Можно ли было разбудить всех сразу?' },
  bus: { n: 'Жёлтый автобус', mood: 'happy', t: C => `Мотор чихает и заводится! ${C.people.length > 1 ? 'Вся ваша команда едет' : 'Вы едете'} по пустому шоссе навстречу солнцу. Впереди новая жизнь. Но в зеркале виден город, который так и не раскрыл свою тайну до конца.` },
  dawn: { n: 'Убежище выстояло', mood: 'happy', t: () => 'Двенадцать ночей позади. Утром над городом кружат вертолёты спасателей: они увидели свет в твоём окне. Все, кто был в убежище, спасены. Но город всё ещё спит, и песня всё ещё звучит…' }
};

/* ---------- правила ---------- */
const fresh = () => ({ v: 1, day: 1, en: ENERGY, hp: 22, max: 22, food: 4, parts: 3, med: 1, wall: 0, weapon: 0, str: 0, agi: 0, xp: 0, lvl: 1, people: [], clues: [], flags: {}, step: {}, talk: {}, mode: 'intro', msg: '', save: '' });
const atk = C => 3 + C.weapon * 2 + C.str + (has(C, 'dog') ? 1 : 0);
const disc = C => has(C, 'boris') ? 1 : 0;
const wallCost = C => 3 + C.wall - disc(C);
const gunCost = C => 5 + C.weapon * 2 - disc(C);
const defence = C => C.wall * 2 + Math.floor(C.people.length / 2) + (C.flags.phones ? 1 : 0) + (C.tries || 0);
const danger = C => 1 + Math.floor(C.day * 1.1);
const eats = C => Math.max(1, 1 + Math.floor(C.people.length / 2) - (has(C, 'zoya') ? 1 : 0));
const xpNeed = C => 3 + C.lvl * 2;
const sceneOf = C => PLACES[C.at].sc[C.step[C.at] || 0];
const sceneText = C => { const s = sceneOf(C); return typeof s.t === 'function' ? s.t(C) : s.t; };
const choices = C => sceneOf(C).ch.map((c, i) => ({ c, i })).filter(x => !x.c.show || x.c.show(C));

const intent = f => { const x = Math.random(); f.plan = f.last === 'heavy' ? 'hit' : x < .5 ? 'hit' : x < .8 ? 'heavy' : 'yawn'; f.last = f.plan; };
function fight(C, foes, win) {
  C.fight = { foes: foes.map(k => ({ k, hp: FOES[k].hp })), win, log: 'Смотри, что собирается сделать враг, и выбирай ход.', boost: 0, xp: 0, fx: '' };
  C.fight.foes.forEach(intent); C.mode = 'fight';
}
const say = (C, t) => { C.msg = t; C.mode = 'msg'; };
function loot(C) {
  const L = PLACES[C.at].loot, out = [];
  for (const k in L) { const n = r(k === 'med' ? 0 : 1, L[k]) + (has(C, 'tim') && k === Object.keys(L)[0] ? 1 : 0); if (n) { add(C, k, n); out.push(`${NAMES[k]} +${n}`); } }
  return `${pick(LOOT_T[C.at])} Находки: ${out.join(', ') || 'только пыль'}.`;
}
function morning(C) {
  C.day++; C.tries = 0;
  if (C.day > DAYS) { C.mode = 'end'; C.end = 'dawn'; return; }
  C.en = ENERGY;
  const n = eats(C), out = [];
  if (C.food >= n) { add(C, 'food', -n); heal(C, 3); out.push(`На завтрак ушло: еда ${n}. Здоровье +3.`); }
  else { C.food = 0; heal(C, -4); if (C.hp < 1) C.hp = 1; out.push('Еды не хватило, все голодные. Здоровье −4.'); }
  if (has(C, 'anya')) { heal(C, 4); out.push('Аня лечит тебя: здоровье +4.'); }
  if (C.day === 3) out.push('Вода в метро ушла, теперь туда можно спуститься.');
  if (C.day === 5) out.push('С радиовышки сошёл туман, дорога к ней открыта.');
  if (C.day === DAYS) out.push('Песня звучит всё громче. Сегодня последний день!');
  say(C, `<b>Утро, день ${C.day}.</b> ${out.join(' ')}`);
  checkpoint(C);
}
function checkpoint(C) { C.save = ''; C.save = JSON.stringify(C); }
function night(C) {
  const a = danger(C) + r(0, 2) + (C.day === DAYS ? 2 : 0), d = defence(C), gap = a - d, story = NIGHTS[C.day - 1];
  C.night = 1;
  if (gap <= 0) { say(C, `<b>Ночь.</b> ${story} Стены выдержали, никто не прорвался!`); return; }
  const n = Math.min(3, Math.ceil(gap / 2)), kinds = C.day < 4 ? ['walk'] : C.day < 8 ? ['walk', 'run'] : ['walk', 'run', 'big'];
  C.wait = Array.from({ length: n }, () => pick(kinds));
  say(C, `<b>Ночь.</b> ${story} Они прорвались! Врагов: ${n}. Защищай убежище!`);
}
// Что показать после сообщения: бой, повышение уровня, утро или карту.
function next(C) {
  if (C.hp <= 0) { C.mode = 'lose'; return; }
  if (C.wait) { const w = C.wait; C.wait = null; fight(C, w, 'night'); return; }
  if (C.xp >= xpNeed(C)) { C.mode = 'level'; return; }
  if (C.night) { C.night = 0; morning(C); return; }
  C.mode = 'map';
}
function won(C) {
  const F = C.fight, w = F.win, gain = F.xp * (has(C, 'lev') ? 2 : 1);
  C.xp += gain; C.fight = null;
  let t;
  if (w === 'night') t = 'Ночь отбита! Убежище в безопасности.';
  else if (w === 'loot') t = 'Победа! ' + loot(C);
  else { t = sceneOf(C).ch[w].win(C); C.step[C.at] = (C.step[C.at] || 0) + 1; }
  say(C, `${t} <i>Опыт +${gain}.</i>`);
}
function turn(C, m) {
  const F = C.fight, log = [];
  let block = false;
  F.fx = '';
  if (m === 'run') { if (F.win === 'night') return; C.fight = null; heal(C, -1); if (C.hp < 1) C.hp = 1; say(C, 'Ты убегаешь дворами. Здоровье −1. Сюда можно вернуться, когда хватит сил.'); return; }
  if (m === 'med') { if (!C.med) return; add(C, 'med', -1); heal(C, 12); log.push('Аптечка помогла: здоровье +12.'); }
  if (m === 'block') { block = true; F.boost = 3; log.push('Ты закрываешься щитом и копишь силы.'); }
  if (m === 'hit') {
    const f = F.foes[0], d = atk(C) + r(0, 2) + F.boost;
    log.push(F.boost ? `Мощный удар: −${d}!` : `Удар: −${d}.`); F.boost = 0; f.hp -= d; F.fx = 'hurt';
    if (f.hp <= 0) { F.foes.shift(); F.xp += FOES[f.k].xp; log.push(`${FOES[f.k].n} ${FOES[f.k].robot ? 'выключается' : 'садится на землю и сопит'}.`); }
  }
  if (!F.foes.length) { won(C); return; }
  let dmg = 0;
  F.foes.forEach((f, i) => {
    // вперёд лезет первый, остальные толкаются слабее
    let d = f.plan === 'yawn' ? 0 : FOES[f.k].d * (f.plan === 'heavy' ? 2 : 1);
    if (i) d = Math.ceil(d / 2);
    dmg += d; intent(f);
  });
  if (block) dmg = Math.floor(dmg / 4);
  heal(C, -dmg);
  log.push(dmg ? `Тебе досталось: −${dmg}.` : 'Тебя не задели!');
  F.log = log.join(' ');
  if (C.hp <= 0) { C.fight = null; C.mode = 'lose'; }
}

// Все нажатия в игре приходят сюда. Возвращает false, если так ходить нельзя.
function act(C, a) {
  const [k, v] = a.split(':');
  if (C.mode === 'intro' && k === 'start') { C.mode = 'map'; checkpoint(C); return true; }
  if (C.mode === 'msg' && k === 'next') { next(C); return true; }
  if (C.mode === 'fight' && ['hit', 'block', 'med', 'run'].includes(k)) { turn(C, k); return true; }
  if (C.mode === 'lose' && k === 'retry') { const s = C.save, o = JSON.parse(s), t = (C.tries || 0) + 1; for (const x in C) delete C[x]; Object.assign(C, o, { save: s, tries: t }); C.hp = Math.max(C.hp, Math.ceil(C.max * .7)); return true; }
  if (C.mode === 'level' && ['str', 'max', 'agi'].includes(k)) {
    C.xp -= xpNeed(C); C.lvl++;
    if (k === 'max') { C.max += 6; heal(C, 12); } else C[k]++;
    next(C); return true;
  }
  if (C.mode === 'scene' && k === 'pick') {
    const c = sceneOf(C).ch[v];
    if (!c || (c.show && !c.show(C)) || (c.need && c.need(C))) return false;
    if (c.stay) { C.en++; C.mode = 'map'; return true; }
    if (c.end) { C.mode = 'end'; C.end = c.end; return true; }
    const t = c.go ? c.go(C) : null;
    if (t === null) { fight(C, c.foes, +v); return true; }
    C.step[C.at] = (C.step[C.at] || 0) + 1; C.xp++;
    say(C, t); return true;
  }
  if (C.mode !== 'map') return false;
  if (k === 'go') {
    const P = PLACES[v];
    if (!P || C.en < 1 || (P.open && P.open(C))) return false;
    C.en--; C.at = v;
    if (sceneOf(C)) C.mode = 'scene';
    else if (chance(.35)) { C.wait = [pick(C.day < 5 ? ['walk'] : C.day < 9 ? ['walk', 'run'] : ['run', 'big'])]; say(C, 'Здесь уже кто-то есть! Из темноты к тебе бредёт зомби.'); C.wait2 = 1; }
    else say(C, loot(C));
    return true;
  }
  if (k === 'wall' && C.wall < 5 && C.en && C.parts >= wallCost(C)) { C.parts -= wallCost(C); C.en--; C.wall++; say(C, `Стены убежища стали крепче! Уровень ${C.wall} из 5, защита +2.`); return true; }
  if (k === 'gun' && C.weapon < 4 && C.en && C.parts >= gunCost(C)) { C.parts -= gunCost(C); C.en--; C.weapon++; say(C, 'Оружие улучшено: удар +2!'); return true; }
  if (k === 'rest' && C.en && C.hp < C.max) { C.en--; heal(C, 7); say(C, 'Ты отдыхаешь у печки с кружкой чая. Здоровье +7.'); return true; }
  if (k === 'heal' && C.med && C.hp < C.max) { C.med--; heal(C, 12); return true; }
  if (k === 'fix' && C.flags.bus && !C.flags.busok && has(C, 'boris') && C.en && C.parts >= 10) { C.parts -= 10; C.en--; C.flags.busok = 1; say(C, 'Борис вытирает руки: «Готово! Автобус на ходу. Скажи слово, и мы уедем из города». Но что будет с остальными?'); return true; }
  if (k === 'leave' && C.flags.busok) { C.mode = 'end'; C.end = 'bus'; return true; }
  if (k === 'talk' && has(C, v)) { const p = PEOPLE[v], i = C.talk[v] || 0; C.talk[v] = (i + 1) % p.talk.length; say(C, `<b>${p.n}:</b> ${p.talk[i]}`); return true; }
  if (k === 'night') { night(C); return true; }
  return false;
}
// Бой при обычном поиске даёт находки, а не продолжение сюжета.
const act2 = (C, a) => { const ok = act(C, a); if (C.wait2 && C.mode === 'fight') { C.fight.win = 'loot'; delete C.wait2; } return ok; };

/* ---------- рисунки ---------- */
function foeSvg(k, cls = '') {
  const f = FOES[k];
  if (f.robot) return `<svg class="zomb ${cls}" viewBox="0 0 100 120" aria-hidden="true"><rect x="22" y="50" width="56" height="48" rx="10" fill="${f.w}"/><rect x="28" y="12" width="44" height="34" rx="10" fill="${f.c}"/><rect x="34" y="22" width="32" height="12" rx="6" fill="#1a1140"/><circle cx="43" cy="28" r="3.5" fill="#ff5fa2"/><circle cx="57" cy="28" r="3.5" fill="#ff5fa2"/><path d="M50 12V3" stroke="${f.c}" stroke-width="3"/><circle cx="50" cy="4" r="4" fill="#ffd23f"/><path d="M22 58 8 82M78 58l14 24" stroke="${f.c}" stroke-width="10" stroke-linecap="round"/><path d="M54 62a12 12 0 1 0 8 18 10 10 0 0 1-8-18z" fill="#ffd23f"/><rect x="30" y="98" width="14" height="18" rx="5" fill="${f.c}"/><rect x="56" y="98" width="14" height="18" rx="5" fill="${f.c}"/></svg>`;
  const w = f.big ? 30 : 21;
  return `<svg class="zomb ${cls}" viewBox="0 0 100 120" aria-hidden="true"><path d="M${50 - w + 5} 64 ${22 - (f.big ? 8 : 0)} 74M${50 + w - 5} 64 ${84} 58" stroke="${f.c}" stroke-width="${f.big ? 12 : 8}" stroke-linecap="round"/><rect x="${50 - w * .7}" y="92" width="${w * .55}" height="24" rx="4" fill="#3a3560"/><rect x="${50 + w * .15}" y="92" width="${w * .55}" height="24" rx="4" fill="#3a3560"/><path d="M${50 - w} 60q${w}-14 ${w * 2} 0l-3 38-7-5-6 6-7-5-7 5-7-6-6 5z" fill="${f.w}"/><circle cx="50" cy="34" r="${f.big ? 23 : 20}" fill="${f.c}"/><path d="M32 24q4-14 18-13 16-1 19 14l-7-5-5 4-7-6-6 5-5-4z" fill="#3b3550"/><path d="M38 35q4 4 8 0M54 35q4 4 8 0" stroke="#2a1458" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M37 40h9M54 40h9" stroke="#5f8f78" stroke-width="2" stroke-linecap="round"/><ellipse cx="50" cy="47" rx="5" ry="3.5" fill="#2a1458"/></svg>`;
}
function face(p) {
  const x = PEOPLE[p];
  if (x.dog) return `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="29" fill="${x.c}"/><path d="M14 18q-8 6-5 20l9-6zM46 18q8 6 5 20l-9-6z" fill="#8a4b20"/><ellipse cx="30" cy="31" rx="16" ry="17" fill="#d98841"/><ellipse cx="30" cy="39" rx="9" ry="8" fill="#ffe9cf"/><circle cx="24" cy="27" r="2.4" fill="#2a1458"/><circle cx="36" cy="27" r="2.4" fill="#2a1458"/><ellipse cx="30" cy="35" rx="3.5" ry="2.5" fill="#2a1458"/><path d="M28 42h5v4a2.5 2.5 0 0 1-5 0z" fill="#ff5fa2"/></svg>`;
  return `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="29" fill="${x.c}"/>${x.long ? `<path d="M15 28q0-18 15-18t15 18v18H15z" fill="${x.hair}"/>` : ''}<path d="M14 58q2-12 16-12t16 12z" fill="#f4f2ff"/><ellipse cx="30" cy="31" rx="12" ry="14" fill="#f1c9a5"/><path d="M17 28q0-16 13-16t13 16q-5-7-13-7t-13 7z" fill="${x.hair}"/>${x.beard ? `<path d="M18 33q0 15 12 15t12-15q-5 5-12 4-7 1-12-4z" fill="${x.hair}"/>` : ''}<circle cx="25" cy="30" r="1.8" fill="#2a1458"/><circle cx="35" cy="30" r="1.8" fill="#2a1458"/><path d="M26 38q4 3 8 0" stroke="#7a2e3a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
}
const B = (c, w) => `<rect x="12" y="16" width="56" height="40" rx="3" fill="${c}"/>${w}`;
const win4 = '<path d="M20 24h8v8h-8zM36 24h8v8h-8zM52 24h8v8h-8z" fill="#ffd23f" opacity=".8"/>';
const ART = {
  shop: B('#c0584f', '<path d="M8 16h64l-4 12H12z" fill="#ffd23f"/><path d="M20 16h10v12H20zM42 16h10v12H42z" fill="#fff"/><rect x="18" y="36" width="24" height="14" fill="#9be1f5"/><rect x="48" y="36" width="12" height="20" fill="#4a1f2a"/>'),
  hosp: B('#dcd5f7', '<path d="M36 6h8v7h7v8h-7v7h-8v-7h-7v-8h7z" fill="#ff5f7e"/><path d="M18 34h9v9h-9zM53 34h9v9h-9z" fill="#4cc9f0"/><rect x="34" y="40" width="12" height="16" fill="#6a5fa8"/>'),
  school: B('#d9902f', '<path d="M8 18 40 4l32 14z" fill="#8a4b20"/><circle cx="40" cy="14" r="4" fill="#fff"/>' + win4 + '<rect x="34" y="40" width="12" height="16" fill="#5a3220"/>'),
  garage: B('#5d6fa8', '<rect x="18" y="26" width="44" height="30" fill="#2b2f55"/><path d="M18 32h44M18 38h44" stroke="#8d9bd0" stroke-width="2"/><rect x="26" y="43" width="28" height="10" rx="3" fill="#ffd23f"/><circle cx="32" cy="54" r="4" fill="#111"/><circle cx="48" cy="54" r="4" fill="#111"/>'),
  park: '<path d="M20 56V40M56 56V36" stroke="#8a4b20" stroke-width="5"/><circle cx="20" cy="30" r="14" fill="#4fa86a"/><circle cx="56" cy="25" r="17" fill="#3b8a56"/><path d="M28 50h20M31 50v6M45 50v6" stroke="#d9902f" stroke-width="3"/>',
  metro: '<path d="M14 56V30a26 20 0 0 1 52 0v26z" fill="#4b5178"/><path d="M22 56V34a18 14 0 0 1 36 0v22z" fill="#120a30"/><path d="M27 56h26M30 50h20M33 44h14" stroke="#8d9bd0" stroke-width="2"/><circle cx="40" cy="12" r="9" fill="#ff5f7e"/><path d="M35 16V9l5 5 5-5v7" stroke="#fff" stroke-width="2.2" fill="none"/>',
  tower: '<path d="M40 8 26 56M40 8l14 48M34 28h12M31 40h18M34 28l15 12M46 28 31 40M31 40l22 14M49 40 27 54" stroke="#cfc6f5" stroke-width="2.5" fill="none"/><circle cx="40" cy="8" r="4.5" fill="#ff5fa2"/><path d="M28 14q-4-6 0-12M52 14q4-6 0-12" stroke="#ff5fa2" stroke-width="2" fill="none"/>',
  lab: B('#e9e5fb', '<path d="M44 6a11 11 0 1 0 8 17A9 9 0 0 1 44 6z" fill="#ffd23f"/><path d="M18 32h12v8H18zM50 32h12v8H50z" fill="#b69cff"/><rect x="34" y="36" width="12" height="20" fill="#6a2ee8"/>')
};
const art = k => `<svg viewBox="0 0 80 60" aria-hidden="true">${ART[k]}</svg>`;
// Панорама города над игрой: днём светлее, ночью горят окна убежища.
function sky(C) {
  const dark = C.mode === 'fight' && C.fight.win === 'night' || C.night;
  const H = [38, 60, 46, 74, 52, 66, 40, 58, 78, 48, 62, 44], b = H.map((h, i) => `<rect x="${i * 34}" y="${120 - h}" width="30" height="${h}" fill="${dark ? '#17103c' : '#4a3f7d'}"/>` + (i % 3 ? '' : `<rect x="${i * 34 + 8}" y="${130 - h}" width="6" height="7" fill="#ffd23f" opacity=".55"/>`)).join('');
  return `<svg class="csky" viewBox="0 0 400 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="400" height="130" fill="${dark ? '#0c0727' : '#8a5f93'}"/>${dark ? '' : '<rect y="70" width="400" height="60" fill="#d98a7a" opacity=".55"/>'}<circle cx="330" cy="30" r="15" fill="${dark ? '#f4f2ff' : '#ffd9a0'}"/>${b}<path d="M300 120 310 30l10 90" stroke="#ff8fab" stroke-width="2" fill="none"/><circle class="blink" cx="310" cy="28" r="4" fill="#ff5fa2"/><rect y="118" width="400" height="12" fill="#1d1445"/><g class="shamble"><g transform="translate(60 84) scale(.3)">${foeSvg('walk').replace('<svg', '<svg width="100" height="120"')}</g><g transform="translate(130 86) scale(.28)">${foeSvg('run').replace('<svg', '<svg width="100" height="120"')}</g></g></svg>`;
}

/* ---------- экран ---------- */
const btn = (a, t, sub = '', off = false, cls = '') => `<button type="button" class="cbtn ${cls}" data-city="${a}" ${off ? 'disabled' : ''}><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
const meter = (v, m, c) => `<span class="hpb"><i style="width:${Math.max(0, v / m * 100)}%;background:${c}"></i></span>`;
const PLAN = { hit: 'бредёт к тебе', heavy: 'замахивается!', yawn: 'зевает' };
function hud(C) {
  return `<div class="chud"><div class="chp"><span>Здоровье <b>${C.hp}/${C.max}</b></span>${meter(C.hp, C.max, C.hp < C.max * .35 ? '#ff5f7e' : '#7bd389')}</div>
  <div class="cres"><span>День <b>${C.day}/${DAYS}</b></span><span>Силы <b>${C.en}/${ENERGY}</b></span><span>Еда <b>${C.food}</b></span><span>Детали <b>${C.parts}</b></span><span>Аптечки <b>${C.med}</b></span></div></div>`;
}
function goal(C) {
  if (C.clues.length < 4) return `Узнай, откуда взялись зомби: найдено улик ${C.clues.length} из 4. Ищи людей и готовься к ночам.`;
  const s = C.step.lab || 0;
  return s < 1 ? 'Улик хватает! Отправляйся в лабораторию. Там тебя ждёт опасный противник.' : s < 2 ? 'Зайди в главный зал лаборатории.' : 'Реши судьбу города: в лаборатории ждёт пульт.';
}
function mapView(C) {
  const no = C.en < 1;
  const places = Object.keys(PLACES).map(k => { const P = PLACES[k], shut = P.open ? P.open(C) : '', left = P.sc.length - (C.step[k] || 0);
    return `<button type="button" class="cplace${shut ? ' shut' : ''}" data-city="go:${k}" ${shut || no ? 'disabled' : ''}>${art(k)}<b>${P.n}</b><small>${shut || (left ? 'здесь что-то есть' : 'поискать вещи')}</small>${left && !shut ? '<i class="cnew">!</i>' : ''}</button>`; }).join('');
  const people = C.people.length ? `<div class="cppl">${C.people.map(p => `<button type="button" class="cman" data-city="talk:${p}">${face(p)}<span><b>${PEOPLE[p].n}, ${PEOPLE[p].job}</b><small>${PEOPLE[p].does}</small></span></button>`).join('')}</div>` : '<p class="small">Пока здесь только ты. В городе есть люди, которым нужна помощь.</p>';
  const bus = C.flags.bus ? (C.flags.busok ? btn('leave', 'Уехать на автобусе', 'история закончится', false, 'warn') : btn('fix', 'Починить автобус', has(C, 'boris') ? 'детали 10' : 'нужен механик', no || !has(C, 'boris') || C.parts < 10)) : '';
  const D = defence(C), A = danger(C) + (C.day === DAYS ? 2 : 0);
  return `<p class="cgoal"><b>Цель:</b> ${goal(C)}</p>
  <h2>Куда пойдём?</h2>${no ? '<p class="small">Силы на сегодня кончились. Пора встречать ночь.</p>' : '<p class="small">Каждый поход тратит 1 силу.</p>'}<div class="cmap">${places}</div>
  <h2>Убежище</h2><div class="cacts">
  ${btn('wall', 'Укрепить стены', C.wall >= 5 ? 'лучше некуда' : `уровень ${C.wall}, детали ${wallCost(C)}`, no || C.wall >= 5 || C.parts < wallCost(C))}
  ${btn('gun', 'Улучшить оружие', C.weapon >= 4 ? 'лучше некуда' : `удар ${atk(C)}, детали ${gunCost(C)}`, no || C.weapon >= 4 || C.parts < gunCost(C))}
  ${btn('rest', 'Отдохнуть', 'здоровье +7', no || C.hp >= C.max)}
  ${btn('heal', 'Взять аптечку', 'здоровье +12, без сил', !C.med || C.hp >= C.max)}${bus}</div>
  <p class="small">Защита ${D}, угроза этой ночью от ${A} до ${A + 2}. ${D >= A + 2 ? 'Стены точно выдержат.' : D >= A ? 'Стены могут и не выдержать.' : 'Готовься к бою!'} Завтрак: еда ${eats(C)}.</p>
  <div class="go"><button type="button" class="btn alt" data-city="night">Встретить ночь</button></div>
  <h2>Команда</h2>${people}
  ${C.clues.length ? `<details class="rules"><summary>Улики: ${C.clues.length}</summary><ul>${C.clues.map(k => `<li>${CLUES[k]}</li>`).join('')}</ul></details>` : ''}
  <p class="small">Уровень героя ${C.lvl}, опыт ${C.xp} из ${xpNeed(C)}.</p>`;
}
function fightView(C) {
  const F = C.fight;
  return `<div class="cfoes">${F.foes.map((f, i) => `<div class="cfoe${i ? '' : ' first'}">${foeSvg(f.k, !i && F.fx ? 'hurt' : '')}<b>${FOES[f.k].n}</b>${meter(f.hp, FOES[f.k].hp, '#ff5fa2')}<small class="${f.plan}">${PLAN[f.plan]}</small></div>`).join('')}</div>
  <p class="cstory" aria-live="polite">${F.log}</p><div class="cacts">
  ${btn('hit', 'Удар', F.boost ? 'сила накоплена: +3' : `урон от ${atk(C)}`, false, 'main')}
  ${btn('block', 'Щит', 'почти весь урон мимо')}
  ${btn('med', 'Аптечка', `осталось ${C.med}`, !C.med)}
  ${btn('run', 'Убежать', F.win === 'night' ? 'из дома нельзя' : 'здоровье −1', F.win === 'night')}</div>
  <p class="small">Подсказка: если враг замахивается, закройся щитом. После щита удар сильнее.</p>`;
}
function view(C, seen = []) {
  const top = '<a class="backl" href="#games">← Игры</a>', again = '<div class="go"><button type="button" class="btn" data-city="new">Начать новую игру</button></div>';
  if (C.mode === 'intro') return `${top}<h1>Тихий город</h1><div class="cbox">${sky(C)}<p class="cstory">${INTRO}</p><p class="small">У тебя ${DAYS} дней. Днём исследуй город, спасай людей и укрепляй убежище. Ночью приходят зомби. От твоих решений зависит, чем всё закончится. Концовок ${Object.keys(ENDS).length}, открыто: ${seen.length}.</p><div class="go"><button type="button" class="btn" data-city="start">Начать</button></div></div>`;
  if (C.mode === 'end') { const E = ENDS[C.end]; return `${top}<div class="cbox">${sky({ ...C, night: 0 })}<p class="small">Концовка</p><h1>${E.n}</h1><p class="cstory">${E.t(C)}</p><p>Дней: ${Math.min(C.day, DAYS)}, спасено друзей: ${C.people.length} из 6, улик: ${C.clues.length} из 5.</p>${C.prize ? `<p class="gemwin big">+${pl(C.prize, 'кристалл', 'кристалла', 'кристаллов')}</p>` : ''}<p class="small">Открыто концовок: ${seen.length} из ${Object.keys(ENDS).length}.</p>${again}</div>`; }
  let body = '';
  if (C.mode === 'lose') body = '<h2>Силы кончились</h2><p class="cstory">Глаза закрываются… Но это ещё не конец. Попробуй прожить этот день по-другому. Утром у тебя прибавится здоровья, а защита убежища вырастет на 1.</p><div class="go"><button type="button" class="btn" data-city="retry">Начать день заново</button></div>';
  if (C.mode === 'msg') body = `<p class="cstory">${C.msg}</p><div class="go"><button type="button" class="btn" data-city="next">Дальше</button></div>`;
  if (C.mode === 'scene') body = `<div class="cscene">${art(C.at)}<h2>${PLACES[C.at].n}</h2></div><p class="cstory">${sceneText(C)}</p><div class="cacts one">${choices(C).map(({ c, i }) => { const n = c.need ? c.need(C) : ''; return btn('pick:' + i, c.t, n, !!n); }).join('')}</div>`;
  if (C.mode === 'level') body = `<h2>Новый уровень: ${C.lvl + 1}!</h2><p class="cstory">Ты становишься опытнее. Что развить?</p><div class="cacts">${btn('str', 'Сила', 'удар +1')}${btn('max', 'Здоровье', 'максимум +6 и лечение')}${btn('agi', 'Ловкость', 'чаще удаётся прокрасться')}</div>`;
  if (C.mode === 'fight') body = fightView(C);
  if (C.mode === 'map') body = mapView(C) + `<details class="rules"><summary>Начать игру заново</summary><p>Весь прогресс этой истории сотрётся.</p>${again}</details>`;
  return `${top}<h1>Тихий город</h1><div class="cbox">${C.mode === 'fight' ? '' : sky(C)}${hud(C)}${body}</div>`;
}
const INTRO = 'Ты просыпаешься в пустой квартире. Телефон молчит, во дворе никого. Нет, постой… Кто-то всё-таки идёт. Он шатается, вытянул руки, и глаза у него закрыты. За ним ещё один. И ещё. Весь город превратился в зомби. Почему же ты нет?';
// Что прочитать вслух на этом экране.
const voice = C => C.mode === 'intro' ? INTRO : C.mode === 'scene' ? sceneText(C) : C.mode === 'msg' ? C.msg : C.mode === 'end' ? ENDS[C.end].t(C) : '';
return { fresh, act: act2, view, voice, art, foeSvg, ENDS, PLACES, choices, sceneOf, atk, wallCost, gunCost, defence, danger, DAYS };
})();

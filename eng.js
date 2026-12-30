// Английский язык 2–3 классов (темы как в учебниках Spotlight). В 1 классе английского нет.
// Английские слова космонавт читает английским голосом.
const EN_ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const ENG = {
  2: [
    ['Первые слова', [
      { id: 'abc', t: 'Английский алфавит',
        ex: `<p>В английском алфавите <b>26 букв</b>:</p><p>${EN_ABC.split('').join(' ')}</p><p>Многие буквы похожи на русские, но читаются по-другому: <b>B</b> — «би», <b>C</b> — «си», <b>H</b> — «эйч», <b>P</b> — «пи». Спой алфавитную песенку, так легче запомнить!</p>`,
        gen() {
          const i = r(1, 24), c = EN_ABC[i], up = Math.random() < .5, a = up ? EN_ABC[i + 1] : EN_ABC[i - 1];
          const w = shuffle([...EN_ABC].filter(x => x !== a && x !== c)).slice(0, 3);
          return { q: up ? `Какая буква идёт после буквы <b>${c}</b>?` : `Какая буква стоит перед буквой <b>${c}</b>?`, a, opts: shuffle([a, ...w]), hint: `Пропой алфавит до буквы ${c}.` };
        } },
      words('hello', 'Привет! Знакомство', 'Так знакомятся и здороваются по-английски:', 'Hello! — Привет!; Goodbye! — До свидания!; What’s your name? — Как тебя зовут?; My name is Vega. — Меня зовут Вега.; How are you? — Как дела?; I’m fine, thank you. — Хорошо, спасибо.; Thank you! — Спасибо!; Please — Пожалуйста; Yes — Да; No — Нет'),
      words('colors', 'Цвета', 'Цвета по-английски:', 'red — красный; blue — синий; green — зелёный; yellow — жёлтый; white — белый; black — чёрный; orange — оранжевый; pink — розовый; brown — коричневый; purple — фиолетовый; grey — серый'),
      words('num10', 'Числа от 1 до 10', 'Считаем по-английски:', 'one — один; two — два; three — три; four — четыре; five — пять; six — шесть; seven — семь; eight — восемь; nine — девять; ten — десять')
    ]],
    ['Мой мир', [
      words('animals', 'Животные', 'Животные по-английски:', 'cat — кошка; dog — собака; fish — рыба; bird — птица; frog — лягушка; horse — лошадь; cow — корова; pig — свинья; duck — утка; chicken — курица; rabbit — кролик; mouse — мышь'),
      words('family', 'Семья', 'Моя семья — my family:', 'family — семья; mummy — мама; daddy — папа; sister — сестра; brother — брат; grandma — бабушка; grandpa — дедушка; baby — малыш'),
      words('toys', 'Игрушки', 'Мои игрушки — my toys:', 'ball — мяч; doll — кукла; teddy bear — плюшевый мишка; car — машинка; train — поезд; plane — самолёт; boat — лодка; robot — робот; drum — барабан; kite — воздушный змей'),
      words('food', 'Еда', 'Что мы едим:', 'apple — яблоко; banana — банан; milk — молоко; bread — хлеб; cake — торт; pizza — пицца; egg — яйцо; juice — сок; ice cream — мороженое; sweets — конфеты; soup — суп')
    ]]
  ],
  3: [
    ['В школе и дома', [
      words('school', 'Школьные вещи', 'Что лежит в портфеле:', 'pen — ручка; pencil — карандаш; book — книга; schoolbag — портфель; ruler — линейка; rubber — ластик; pencil case — пенал; desk — парта; chair — стул; crayon — цветной мелок'),
      words('num20', 'Числа от 11 до 20', 'Считаем дальше. Почти все числа с 13 до 19 кончаются на -teen:', 'eleven — одиннадцать; twelve — двенадцать; thirteen — тринадцать; fourteen — четырнадцать; fifteen — пятнадцать; sixteen — шестнадцать; seventeen — семнадцать; eighteen — восемнадцать; nineteen — девятнадцать; twenty — двадцать'),
      words('house', 'Мой дом', 'Комнаты и вещи в доме:', 'house — дом; room — комната; kitchen — кухня; bathroom — ванная; bedroom — спальня; living room — гостиная; garden — сад; window — окно; door — дверь; bed — кровать; table — стол'),
      words('days', 'Дни недели', 'Дни недели в английском всегда пишут с большой буквы:', 'Monday — понедельник; Tuesday — вторник; Wednesday — среда; Thursday — четверг; Friday — пятница; Saturday — суббота; Sunday — воскресенье')
    ]],
    ['Я и мир', [
      words('body', 'Тело', 'Части тела:', 'head — голова; eye — глаз; ear — ухо; nose — нос; mouth — рот; hand — рука (кисть); arm — рука; leg — нога; foot — стопа; hair — волосы'),
      words('clothes', 'Одежда и погода', 'Что надеть в какую погоду:', 'hat — шапка; coat — пальто; dress — платье; skirt — юбка; shoes — туфли; jacket — куртка; T-shirt — футболка; sunny — солнечно; rainy — дождливо; cold — холодно; hot — жарко; windy — ветрено'),
      words('verbs', 'Что я умею', 'Слова-действия. «I can swim» значит «Я умею плавать».', 'run — бегать; jump — прыгать; swim — плавать; sing — петь; dance — танцевать; read — читать; write — писать; draw — рисовать; fly — летать; climb — лазать; play — играть'),
      quiz('grammar', 'Am, is, are, have, can',
        `<p>Маленькие слова, без которых не обойтись:</p><p>• <b>I am</b> — я есть; <b>he/she/it is</b> — он/она есть; <b>we/you/they are</b> — мы/вы/они есть. Например: I am happy. She is eight.<br>• <b>I have got</b> — у меня есть; <b>he/she has got</b> — у него/неё есть.<br>• <b>I can</b> — я умею, могу.<br>• Перед словом на гласный звук пишут <b>an</b>: an apple, an egg. Перед остальными — <b>a</b>: a cat, a dog.</p>`,
        'I am, he/she is, we/they are. He/she has got. An перед гласной.', `
I ___ a pupil. | am | is;are
She ___ eight. | is | am;are
They ___ friends. | are | is;am
We ___ happy. | are | am;is
He ___ my brother. | is | are;am
I ___ got a cat. | have | has;is
He ___ got a dog. | has | have;are
I ___ swim. (Я умею плавать.) | can | am;have
This is ___ apple. | an | a;am
This is ___ dog. | a | an;is
I have got ___ egg. | an | a;am
It ___ a red ball. | is | are;am`)
    ]]
  ]
};

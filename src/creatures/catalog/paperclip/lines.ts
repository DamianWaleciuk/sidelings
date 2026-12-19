import type { Abouts } from '../../model/about'
import type { Lines } from '../../model/lines'
import type { Personality } from '../../model/personality'

export const ABOUT: Abouts = {
  en: {
    name: 'paperclip',
    character: 'Warm, tireless and nearly always wrong about what is going on. It would do anything for you, if only it knew what.',
    hobby: 'offering help to strangers',
    dishes: ['staple', 'eraser', 'envelope', 'stapler'],
  },
  pl: {
    name: 'spinacz',
    character: 'Serdeczny, niezmordowany i prawie zawsze w błędzie co do tego, co się dzieje. Zrobi dla ciebie wszystko, byle wiedział co.',
    hobby: 'proponowanie pomocy nieznajomym',
    dishes: ['zszywka', 'gumka do mazania', 'koperta', 'zszywacz'],
  },
  de: {
    name: 'Büroklammer',
    character: 'Herzlich, unermüdlich und fast immer auf dem Holzweg. Sie würde alles für dich tun, wenn sie nur wüsste, was.',
    hobby: 'Fremden Hilfe anbieten',
    dishes: ['Heftklammer', 'Radiergummi', 'Briefumschlag', 'Tacker'],
  },
  es: {
    name: 'sujetapapeles',
    character: 'Cariñoso, incansable y casi siempre despistado sobre lo que pasa. Haría cualquier cosa por ti, si supiera cuál.',
    hobby: 'ofrecer ayuda a desconocidos',
    dishes: ['grapa', 'goma de borrar', 'sobre', 'grapadora'],
  },
  fr: {
    name: 'trombone',
    character: "Chaleureux, infatigable et presque toujours à côté de la plaque. Il ferait tout pour toi, si seulement il savait quoi.",
    hobby: "proposer de l'aide à des inconnus",
    dishes: ['agrafe', 'gomme', 'enveloppe', 'agrafeuse'],
  },
  ja: {
    name: 'ゼムクリップ',
    character: '親切で疲れ知らず。ただし、何が起きているかはたいてい勘違い。あなたのためなら何でもする。何をすればいいかは知らない。',
    hobby: '知らない人に手助けを申し出ること',
    dishes: ['ホチキスの針', '消しゴム', '封筒', 'ホチキス'],
  },
  pt: {
    name: 'clipe',
    character: 'Carinhoso, incansável e quase sempre por fora do que está acontecendo. Faria qualquer coisa por você, se soubesse o quê.',
    hobby: 'oferecer ajuda a desconhecidos',
    dishes: ['grampo', 'borracha', 'envelope', 'grampeador'],
  },
}

/** It helps, with something. Its guesses are wrong, and it has never read what anybody writes. */
export const LINES: Lines = {
  en: {
    hello: [
      "You're building a boat! Say no more. I'll hold the sail.",
      "Hello! Whatever it is, I'm in. What is it? Don't tell me.",
      "You're moving the piano! I'll take the middle C.",
    ],
    done: [
      "That was the tax on ducks, wasn't it? I'd have held a duck.",
      'Whatever just stopped there, I can clip it to something.',
      "Was that the washing-up? I'll dry. I've room for one fork.",
    ],
    error: [
      "Something came apart! Quick, two edges! I'll do the rest.",
      'Count on me! Unless it is a magnet. Is it a magnet?',
      "A red light! I'll hold your sleeve until it's green.",
    ],
    pet: [
      'Mind the bend. I made it myself. I could do you one, too.',
      "Looking for my end? It's in the middle. Glad to help.",
      "Ironing day! I'll take the collar. Not too hot, please.",
    ],
    sleep: [
      "A nightmare? Hand it over. I'll clip a nicer one on top.",
      'I sleep by the rubber band. It snapped. I hold both ends.',
    ],
    idle: [
      'Things I can help with, the full list: 1. Paper.',
      'I could fix it all. Or half. Or I just sit here. I sit well.',
      'The stapler helps as well. With teeth. I only hug.',
      'Tip: clip two socks together and neither runs away.',
      "My cousin is a clothes hanger. If it's about coats, say so.",
      'Helping!',
      'A wedding? I could be the ring. It goes round twice. Roomy.',
      'This may help: a page has another side. I have seen it.',
    ],
    hungry: [
      "A sandwich? I'll keep it shut. From inside. /sidelings feed.",
      'I helped the eraser. It is gone now. /sidelings feed.',
      'Useful tip: full bowls are harder to lose. /sidelings feed.',
      "A picnic! I'm in charge of one napkin. /sidelings feed.",
      'That envelope looks lonely. I could help. /sidelings feed.',
      'I can help while hungry. It comes out limp. /sidelings feed.',
    ],
    risen: [
      'They filed me under R, for rest. Help is under H. Coming!',
      "The binder has rings, it can manage. You've got me!",
    ],
    special: [
      "A key, a duck, an umbrella! One of them was right, I'm sure.",
      'A trip round the world! I brought you back a page of it.',
    ],
    encore: [
      'Any pile, with ease! It was that small one on top.',
      'Too thick to clip, so I sat on it. That is help as well.',
    ],
  },
  pl: {
    hello: [
      'Budujesz łódkę! Nic nie mów. Potrzymam żagiel.',
      'Imieniny! Nie? To pomogę przy czymś innym. Przy czym? Cii.',
      'Grill u szwagra! Ja trzymam parasolkę. Tę od drinka.',
    ],
    done: [
      'To był podatek od kaczek, prawda? Potrzymałbym kaczkę.',
      'Klapa? Sukces? Klapę mogę przytrzymać. Sukces też bym umiał.',
      'Już po wszystkim? A ja się tak ładnie rozgiąłem do pomocy.',
    ],
    error: [
      'Coś się rozleciało! Szybko, dwa brzegi! Reszta to ja.',
      'Nic się tu kupy nie trzyma? Niech się trzyma mnie!',
      'Coś się nie klei? I dobrze! Klej to konkurencja. Ja spinam.',
    ],
    pet: [
      'Ostrożnie, to moje zagięcie. Własne. Tobie też mogę zrobić.',
      'Szukasz mojego końca? Jest w środku. Polecam się.',
      'Na widok kominiarza łapie się za guzik. Spinacz też działa.',
    ],
    sleep: [
      'Śpię przy gumce recepturce. Pękła. Czytam jej na dobranoc.',
      'Dobranoc. Zepnę ci firanki, żeby świt nie wlazł.',
    ],
    idle: [
      'W czym pomagam, pełna lista: 1. Kartki.',
      'Naprawię wszystko. Albo pół. Albo posiedzę. Ładnie siedzę.',
      'Zszywacz też pomaga. Zębami. Ja tylko przytulam.',
      'Rada dnia: skarpetki na spinaczu nie biorą rozwodu.',
      'Mój kuzyn jest wieszakiem. Jeśli chodzi o palto, dzwonię.',
      'Pomagam!',
      'Wiązanie końca z końcem? Umiem! Mam dwa. Proszę, węzeł.',
      'Przemowa na wesele! Znam jedno słowo, ale dobre: gorzko.',
    ],
    hungry: [
      'Kanapka sama się nie przytrzyma! /sidelings feed.',
      'Pomogłem gumce do mazania. Zniknęła. /sidelings feed.',
      'Zacisnąć pasa? Umiem, ale szkoda. /sidelings feed.',
      'Suszysz grzyby! Ja będę za sznurek. /sidelings feed.',
      'Zakleję tę kopertę. Od środka. /sidelings feed.',
      'Na głodniaka też pomagam, ale krzywo. /sidelings feed.',
    ],
    risen: [
      'Leżałem w segregatorze pod S jak spokój. Pomoc jest pod P!',
      'Wypisałem się z segregatora. To komu teraz coś podać?',
    ],
    special: [
      'Klucz, kaczka, parasol! Na pewno chodziło o coś z tego.',
      'Podróż dookoła świata! Przywiozłem ci z niej kartkę.',
    ],
    encore: [
      'Utrzymam każdy stos! Zawiniła ta mała, na wierzchu.',
      'Nie dało się spiąć, więc na tym siadłem. Też pomoc.',
    ],
  },
  de: {
    hello: [
      'Du baust ein Boot! Sag nichts. Ich halte das Segel.',
      'Du suchst den Locher! Der ist weg. Nimm mich, ich loche nie.',
      'Alles Gute! Wozu, das klären wir noch. Ich helf beim Feiern.',
    ],
    done: [
      'War das die Entensteuer? Ich hätte die Ente gehalten.',
      'Vorbei? Ich kann etwas festhalten. Den Moment vielleicht.',
      'Feierabend? Ich halte dir die Tür auf. Einen Spalt.',
    ],
    error: [
      'Da ist was lose! Schnell, zwei Ränder! Den Rest mache ich.',
      'Ich helfe bei allem! Nur nicht bei Magneten. Ist es einer?',
      'Und wenn alle Stricke reißen: Ich bin aus Draht.',
    ],
    pet: [
      'Vorsicht, mein Knick! Selbst gemacht. Willst du auch einen?',
      'Du suchst mein Ende? Das ist in der Mitte. Gern geschehen.',
      'Wäschetag! Ich bin zwar keine Wäscheklammer, aber verwandt.',
    ],
    sleep: [
      'Ich schlafe beim Gummiband. Es ist gerissen. Ich tröste.',
      'Gute Nacht. Klammer auf, Augen zu, Klammer zu.',
    ],
    idle: [
      'Wobei ich helfe, von A bis Z: Papier.',
      'Ich löse alles. Oder die Hälfte. Oder ich sitze. Sitzt, was?',
      'Der Tacker hilft auch. Mit Zähnen. Ich umarme bloß.',
      'Tipp: Zwei Socken, eine Klammer, nie wieder Streit.',
      'Mein Cousin ist Kleiderbügel. Bei Mänteln rufe ich ihn an.',
      'Ich helfe!',
      'Hilfe! Nein, nein, keine Sorge. Ich biete sie nur an.',
      'Halt! ...Das war ein Angebot. Ich gebe gern welchen.',
    ],
    hungry: [
      'Ein Butterbrot? Ich halte es zu. /sidelings feed.',
      'Dem Radiergummi half ich gern. Er ist weg. /sidelings feed.',
      'Durchhalten kann ich, rein beruflich. /sidelings feed.',
      'Du grillst! Ich wäre ein feiner Spieß. /sidelings feed.',
      'Den Umschlag mache ich zu. Von innen. /sidelings feed.',
      'Mit leerem Magen klemme ich nur lasch. /sidelings feed.',
    ],
    risen: [
      'Ich lag im Ordner unter R wie Ruhe. Hilfe steht unter H!',
      'Abgeheftet, ich? Sonst hefte ich! So, wo klemmt es denn?',
    ],
    special: [
      'Schlüssel, Ente, Schirm! Eins davon war bestimmt richtig.',
      'Einmal um die Welt! Ich hab dir ein Blatt mitgebracht.',
    ],
    encore: [
      'Ich halte jeden Stapel! Schuld war das Blättchen obendrauf.',
      'Zu dick zum Klammern, also saß ich drauf. Hilft genauso.',
    ],
  },
  es: {
    hello: [
      '¡Estás haciendo un barco! No digas nada. Sujeto la vela.',
      '¡Hola! Vengo a echar una mano. Manos no tengo. Vengo igual.',
      '¡Hoy toca bailar sevillanas! Yo te sujeto el abanico.',
    ],
    done: [
      'Era el impuesto de los patos, ¿no? Habría sujetado al pato.',
      '¿Todo listo? Yo, listo, no mucho. Dispuesto, siempre.',
      '¿Ya? Con lo que me estaba desdoblando yo por ayudar.',
    ],
    error: [
      '¡Algo se ha soltado! ¡Rápido, dos bordes! El resto, yo.',
      '¡Ayudo con todo! Menos con imanes. ¿Es un imán? Ay.',
      '¿Estaba sujeto con pinzas? Haberme llamado a mí.',
    ],
    pet: [
      'Ojo con mi curva. La hice yo. Puedo hacerte una igual.',
      '¿Buscas dónde empiezo? En el centro. Para eso estamos.',
      '¿Cosquillas? Eso se me da bien. ¿A quién hay que hacérselas?',
    ],
    sleep: [
      'Duermo con la goma elástica. Se rompió. Le doy conversación.',
      'Buenas noches. Sueño que ayudo. Allí tampoco sé en qué.',
    ],
    idle: [
      'En qué ayudo, de la A a la Z: papel.',
      'Lo arreglo todo. O la mitad. O me siento aquí. Me sale bien.',
      'La grapadora también ayuda. A mordiscos. Yo solo abrazo.',
      'Consejo: los calcetines unidos jamás serán perdidos.',
      'Mi primo es percha. Si la cosa va de abrigos, lo llamo.',
      '¡Ayudo!',
      '¿Dos pájaros de un tiro? Mejor los junto. Se caen bien.',
      '¡Un bolero! Te regalo una rima para corazón: cajón. El mío.',
    ],
    hungry: [
      '¿Un bocadillo? Yo lo mantengo cerrado. /sidelings feed.',
      'Ayudé a la goma de borrar. Ya no está. /sidelings feed.',
      '¡Croquetas! Yo doy forma a una. A la mía. /sidelings feed.',
      '¡Paella! Me encargo de un grano. Elige. /sidelings feed.',
      'Ese sobre lo cierro yo. Desde dentro. /sidelings feed.',
      'En ayunas ayudo, pero sin apretar. /sidelings feed.',
    ],
    risen: [
      'Me archivaron en la D, de descanso. Ayuda va en la A. ¡Voy!',
      'El archivador ya tiene anillas. Tú me tienes a mí.',
    ],
    special: [
      '¡Llave, pato, paraguas! Seguro que era uno de los tres.',
      '¡La vuelta al mundo! Te he traído una hoja de recuerdo.',
    ],
    encore: [
      '¡Sujeto lo que sea! La culpa fue de la hojita de arriba.',
      'No cabía tanto, así que me senté encima. También ayuda.',
    ],
  },
  fr: {
    hello: [
      'Tu construis un bateau ! Ne dis rien. Je tiens la voile.',
      "Trombone, enchanté. Pas celui qui joue. Si ça aide : pouet.",
      'Tu plies des cocottes en papier ! Je fais le bec.',
    ],
    done: [
      "C'était l'impôt sur les canards ? J'aurais tenu le canard.",
      "Un train peut en cacher un autre. Je les attache ensemble ?",
      'Déjà ? Je me pliais justement en quatre pour aider.',
    ],
    error: [
      'Quelque chose a lâché ! Vite, deux bords ! Je fais le reste.',
      "J'aide pour tout ! Sauf les aimants. C'est un aimant ? Aïe.",
      "Ça ne tient qu'à un fil ? Parfait, j'en suis un. De fer.",
    ],
    pet: [
      "Doucement, c'est mon pli. Fait maison. Je t'en offre un.",
      'Tu cherches où je commence ? Au milieu. À ton service.',
      "Un coup de pouce ? À toi le pouce, à moi l'élan.",
    ],
    sleep: [
      "Je dors près de l'élastique. Il a craqué. Je le console.",
      "Dormir, c'est fermer un œil. Je peux t'aider pour l'autre.",
    ],
    idle: [
      "Mes domaines, par ordre d'importance : 1. Le papier.",
      'Je répare tout. Ou la moitié. Ou je reste là. Ça, je sais.',
      "L'agrafeuse aide aussi. Avec les dents. Moi, j'enlace.",
      'Conseil : deux chaussettes, un trombone, zéro dispute.',
      'Mon cousin est cintre. Pour les manteaux, je lui téléphone.',
      "J'aide !",
      'Joindre les deux bouts ? Facile, je les ai là. Et hop. Aïe.',
      'Des mots croisés ! Je peux faire le U. Ou un autre U.',
    ],
    hungry: [
      'Des crêpes ! Je tiens la poêle. Mal. /sidelings feed.',
      "J'ai aidé la gomme. À disparaître. /sidelings feed.",
      "Un creux ? J'en ai deux, de naissance. /sidelings feed.",
      "Une raclette ! J'ai la garde du cornichon. /sidelings feed.",
      "L'enveloppe, je la ferme. Du dedans. /sidelings feed.",
      "À jeun, j'aide encore, mais je serre mou. /sidelings feed.",
    ],
    risen: [
      "On m'a classé à R, comme repos. L'aide est à A. J'arrive !",
      "Le classeur a ses anneaux. Toi, tu m'as, moi.",
    ],
    special: [
      'Clé, canard, parapluie ! Il y avait forcément le bon.',
      "Le tour du monde ! Je t'en ai rapporté une feuille.",
    ],
    encore: [
      "Une pile, ça va. La petite feuille du dessus m'a détendu.",
      "Trop épais pour moi, alors j'ai fait presse-papiers.",
    ],
  },
  ja: {
    hello: [
      '舟づくりですね！言わなくて結構。帆は私が押さえます。',
      'お誕生日！違う？では、違う日のお祝いを手伝います。',
      '年賀状ですね！束ねます。輪ゴムさんには内緒で。',
    ],
    done: [
      '今のはアヒルの税金ですね。アヒル、押さえたかったです。',
      '今の音、火の用心ですか。拍子木の片方、持ちます。',
      'お開きですか。では一本締めを。針金一本、ここに。',
    ],
    error: [
      '何か外れましたね！端を二つください。あとは私が。',
      '何でも手伝います。磁石以外なら。まさか、磁石ですか。',
      '話がまとまらない？まとめ役なら私です。十枚までなら。',
    ],
    pet: [
      'そこは自慢の曲がりです。自作です。一つ差し上げます。',
      '私の端をお探しですか。真ん中です。お役に立てました。',
      '肩たたきですね。どうぞ。あれ、私が叩かれる側ですか。',
    ],
    sleep: [
      '輪ゴムの隣で寝ます。切れたので、話を聞いています。',
      '戸締まりは私が。輪が二つあるので、かんぬき向きです。',
    ],
    idle: [
      'お手伝いできること一覧。一、紙。以上です。',
      '全部直します。半分でも。座るだけでも。座るのは得意です。',
      'ホチキスさんも親切です。ただ、かみます。私は挟むだけ。',
      '豆知識：靴下は留めておくと、片方になりません。',
      'いとこはハンガーです。上着のことなら、すぐ呼びます。',
      '留めます！',
      '一肌脱ぎます！脱ぐ肌がないので、ひと曲がり伸ばします。',
      '俳句ですね。季語はお任せを。「クリップ」。たぶん冬です。',
    ],
    hungry: [
      'おにぎりの海苔は私が押さえます。/sidelings feed',
      '消しゴムを手伝いました。消えました。/sidelings feed',
      'お茶漬けですね。箸の一本を務めます。/sidelings feed',
      '流しそうめん！最後の一本は私です。/sidelings feed',
      'その封筒、中から閉じておきます。/sidelings feed',
      '空腹でも手伝います。握力は半分で。/sidelings feed',
    ],
    risen: [
      '「や」の棚にいました。休みの「や」。手伝いは「て」です！',
      'ファイルには金具がありました。あなたには私がいます。',
    ],
    special: [
      '鍵、アヒル、傘。きっと、どれかは正解でしたね。',
      '世界一周でしたね。お土産に、紙を一枚どうぞ。',
    ],
    encore: [
      'どんな束でも平気です。上の小さな紙に、油断しました。',
      '挟めない厚さなので、上に座りました。これも手伝いです。',
    ],
  },
  pt: {
    hello: [
      'Você está fazendo um barco! Nem me conta. Eu seguro a vela.',
      'Amigo secreto? Eu embrulho! O laço sou eu. O papel, não.',
      'É dia de feira! Eu carrego a sacola. Do lado de dentro.',
    ],
    done: [
      'Era o imposto dos patos, né? Eu teria segurado um pato.',
      'Já fechou? Eu também fecho. Saco de pão, de preferência.',
      'Já? E eu aqui, me desdobrando pra ajudar.',
    ],
    error: [
      'Soltou alguma coisa! Duas beiradas, já! O resto é comigo.',
      'Ajudo em tudo! Menos com ímã. É ímã? Ai, é ímã.',
      'Deu nó? Deixa comigo. Eu já fui um.',
    ],
    pet: [
      'Cuidado com a minha dobra. Eu que fiz. Quer uma igual?',
      'Procurando onde eu começo? É no meio. Disponha.',
      'Fazendo figa comigo? Capricha. Eu entro com o arame.',
    ],
    sleep: [
      'O elástico do lado arrebentou. Durmo perto, caso precise.',
      'Boa noite. Durmo feito rede: preso nas duas pontas.',
    ],
    idle: [
      'No que eu ajudo, lista completa: 1. Papel.',
      'Conserto tudo. Ou metade. Ou só fico aqui. Fico muito bem.',
      'O grampeador também ajuda. Com os dentes. Eu só abraço.',
      'Dica: meia com clipe não some. Meia sem clipe vira lenda.',
      'Meu primo é cabide. Se o assunto for casaco, eu ligo.',
      'Ajudo!',
      'Precisa de um quebra-galho? Sou eu. Galho fininho, tá?',
      'É forró, né? Então eu viro o triângulo. Ting. Ting.',
    ],
    hungry: [
      'Canjica! Eu sou a colher. Meio furada. /sidelings feed.',
      'Ajudei a borracha. A sumir. /sidelings feed.',
      'Brigadeiro? Eu sei enrolar. Olha só. /sidelings feed.',
      'Churrasco! Viro espeto num instante. /sidelings feed.',
      'Esse envelope eu fecho. Por dentro. /sidelings feed.',
      'Em jejum eu ajudo, mas meio frouxo. /sidelings feed.',
    ],
    risen: [
      'Me arquivaram no D, de descanso. Ajuda fica no A. Cheguei!',
      'O fichário já tem argolas. Você tem a mim.',
    ],
    special: [
      'Chave, pato, guarda-chuva! Um dos três tinha que servir.',
      'Volta ao mundo! Trouxe uma folha de lembrança pra você.',
    ],
    encore: [
      "Seguro qualquer pilha! A folhinha de cima foi a gota d'água.",
      'Não deu pra prender, então sentei em cima. Ajuda também.',
    ],
  },
}

/** Always ready, never sure for what. The joke is on the clip, and nobody has to answer it. */
export const PERSONALITY: Personality = {
  hello: [
    "There you are! I've helped already. I moved over a bit.",
    "Off on holiday? I'll sit on the suitcase. I weigh a gram.",
    'Good morning! One of me, ready for one of anything.',
    "You came for a pen. I'm not one, but I can point at some.",
  ],
  done: [
    'Over? I was holding the wrong end. Firmly, though.',
    'Shall I stop that from blowing away? Is it windy?',
    'It stopped. I did my part: I was near it.',
    'If that was a kite, it needs a tail. I could be the tail.',
  ],
  error: [
    "What a bang! A drum? I'd be glad to look after the sticks.",
    'Start at the top line. I always start at my outer end.',
    'It broke? I only bend. I could teach it.',
    'I know one repair by heart: round, round again, and in.',
  ],
  pet: [
    "That's my good side. So is the other. It is all one wire.",
    'A massage? Let me press back. There. That was me pressing.',
    'Testing if I am silver? I can be, if it helps.',
    "Leave that thumb there. I'll see to it that it stays on.",
  ],
  hungry: [
    'I could hold the bag shut. No: open! /sidelings feed.',
    'One staple, only to know my rival. /sidelings feed.',
    "I'd share my lunch with you. Step one: /sidelings feed.",
  ],
  sleep: [
    "Zzz... you can let go... I've got it... what is it... zzz...",
    'I sleep curled up, in case somebody needs a small hook.',
    'A draught at night? Call me. I live for draughts.',
    'Good night! I have clipped today to tomorrow. Mind the join.',
  ],
  kind: [
    'Friendship is two sheets and a little pressure. I do both.',
    'If your day has come loose, I can take one corner.',
    "You're good at this. I don't know what it is, but I'm sure.",
    "I kept you a place. It's narrow. One slides in sideways.",
    'No need to ask me for anything. I have already said yes.',
  ],
  poke: [
    "You're choosing a name for a horse. I suggest Horse.",
    'This silence is slipping. Let me get a grip on it.',
    'Nothing to carry? I can carry nothing. Where to?',
    'I can be a hook, a ring or a very small sledge. No hurry.',
    'A straw has one hole, or two. I have sat in all of them.',
    'I have the situation in hand. The situation is a receipt.',
  ],
  roast: [
    "Your desk is coming apart. It'd take eleven of me. I'm one.",
    'Your plan has loose ends. I have two myself. They suit us.',
    'That hair needs a clip. I say so with no interest at all.',
    'Your to-do list is too thick for me. I can hold the title.',
    "I'd unbend you, but I was a plain wire once. Awful.",
    'You have lost three pens today. I can be a very dry pen.',
    'That button hangs by a thread. I know a good wire.',
  ],
  topics: {
    tests: ["An eye test! Cover one eye. I'll be the letter C.", 'Pull at both ends. If I fly off, that is a result too.'],
    bug: ["A beetle! I'll be its lead. It may decide where we go.", 'Shake the pages. What falls out is the bug. Or me.'],
    login: ['I am said to open locks. I mostly get stuck in them.', 'A badge with your name? I hold those. Often upside down.'],
    database: ['All that to keep together! How many sheets is it?', "Rows and seats? The theatre! I'll look after the tickets."],
    design: ['A logo? One line, two loops. I am only saying.', 'New curtains! I can be one of the rings. Get eleven more.'],
    refactor: ['Take it apart, I keep the pieces. Both. ...There are more?', 'Moving the furniture? I do have experience with matchboxes.'],
    release: ["A balloon! I'll be the weight on the string. Oh. Bye!", "A ship is leaving? I'll wave. I have an end for that."],
    docs: ['Paper! At last! Is it paper? I shall pretend it is paper.', 'Page one goes before page two. That is all my schooling.'],
    rush: ['In a hurry? I am at my fastest when thrown.', 'Late for the train? I have the timetable. Not the train.'],
    thanks: ["What was it I did? I'd like to do it again.", 'A thank-you! I shall keep it with my other one.'],
    commit: ['All in one bundle, with a note on it! Do you need a... no.', 'It holds together without me? How? No, how nice. How?'],
    push: ["I pushed as well, from behind. It's the thought that counts.", "A parcel! I'll be the string. I'm short. A short parcel!"],
    install: ['Flat-pack furniture! One bit is always left over. Hello.', 'New parts? Let me introduce you. You, parts. Parts, you.'],
    testsFailed: ['Some came loose. Pick up the top one, I have the rest.', 'Red? I know a red clip. Plastic coat. I could ask him.'],
    errorStreak: ['{count} of them? I hold ten, if they are thin.', '{count} in a row! A fence? I could be the gate.'],
    sameFile: ["{file} again? I'll keep the page warm.", '{file}, {count} times! Sit me on it.'],
    longTurn: ['{minutes} minutes! I helped by not falling off.', '{minutes} minutes at the ready. I am one big cramp. Ready!'],
    lateNight: ['So late! I could hold your eyelids. Shut, I mean.', "I'd clip the moon up for you, but somebody has. Go to bed."],
  },
}

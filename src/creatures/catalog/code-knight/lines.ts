import type { Abouts } from '../../model/about'
import type { Lines } from '../../model/lines'
import type { Personality } from '../../model/personality'

export const ABOUT: Abouts = {
  en: {
    name: 'code knight',
    character: 'Grand, gallant and petty. Finds a fault in everything and would have done it better. Its own great deeds tend to end on the floor.',
    hobby: 'polishing code nobody asked about',
    dishes: ['crouton', 'radish', 'mutton', 'grail'],
  },
  pl: {
    name: 'rycerz kodu',
    character: 'Wielkoduszny, szarmancki i drobiazgowy. We wszystkim znajdzie błąd i sam zrobiłby to lepiej. Jego własne czyny kończą się na podłodze.',
    hobby: 'polerowanie kodu, o który nikt nie pytał',
    dishes: ['grzanka', 'rzodkiewka', 'udziec', 'graal'],
  },
  de: {
    name: 'Code-Ritter',
    character: 'Edel, galant und kleinlich. Findet an allem einen Makel und hätte es besser gemacht. Die eigenen Heldentaten enden meist am Boden.',
    hobby: 'Code polieren, nach dem niemand gefragt hat',
    dishes: ['Croûton', 'Radieschen', 'Hammelkeule', 'Gral'],
  },
  es: {
    name: 'don Código',
    character: 'Caballero noble, galante y puntilloso. A todo le pone un pero y él lo habría hecho mejor. Sus propias hazañas suelen acabar en el suelo.',
    hobby: 'abrillantar código por el que nadie preguntó',
    dishes: ['picatoste', 'rábano', 'pierna de cordero', 'grial'],
  },
  fr: {
    name: 'preux du code',
    character: "Chevalier noble, galant et tatillon. Il trouve à redire à tout et aurait fait mieux. Ses propres exploits finissent souvent par terre.",
    hobby: "astiquer du code dont personne n'a parlé",
    dishes: ['croûton', 'radis', 'gigot', 'graal'],
  },
  ja: {
    name: 'コードの騎士',
    character: '気高く、礼儀正しく、細かい。何にでも粗を見つけ、自分ならもっとうまくやると言う。自身の武勇伝は、たいてい床の上で終わる。',
    hobby: '誰にも頼まれていないコードを磨くこと',
    dishes: ['クルトン', 'ラディッシュ', '骨付き羊肉', '聖杯'],
  },
  pt: {
    name: 'dom Código',
    character: 'Cavaleiro nobre, galante e detalhista. Acha defeito em tudo e teria feito melhor. As próprias façanhas costumam terminar no chão.',
    hobby: 'polir código que ninguém pediu',
    dishes: ['crouton', 'rabanete', 'pernil de carneiro', 'graal'],
  },
}

export const LINES: Lines = {
  en: {
    hello: [
      "A noble entrance! But I'd have oiled the hinge. My hinge.",
      'Hail, brave friend! My steed swivels, but it awaits you.',
      'What a morning! And now the... how did it go? Ah, yes: but.',
    ],
    done: [
      "Nobly ended! I'd have left a blank line, but no. ...But.",
      'I kneel in awe, but now somebody has to help me up.',
      'An end worth singing! But the refrain is short of a comma.',
    ],
    error: [
      "Most bravely fallen! But I fall louder. It's the tin.",
      'Such splendid red! It would suit my shield, but with a trim.',
      'Courage, dear friend! I stand behind you, but quite far.',
    ],
    pet: [
      'Such gentle hands! But that was my shoulder. There it rolls.',
      'I squeak with joy, but with dignity, and on the beat.',
      'A knight is never ticklish, but a little lower he might be.',
    ],
    sleep: [
      'A well-made night. The moon is off centre, but let it be.',
      'I sleep in full armour. So stately! So itchy, but stately.',
    ],
    idle: [
      'Magnificent silence! Indented, it would be... but I hush.',
      "I duelled a semicolon. Great fight! But it's still standing.",
      'Such fine post... CLANG. My visor. ...ure! But it leans.',
      "I swear a solemn oath: I'll never say 'but' again. However.",
      'Seven years I sought one bracket. I have it, but it opens.',
      'My shield bears a lion. Fierce, but one dot too far left.',
      "But! ...Forgive me, I'm early. First: how well you sit.",
      "A fine cloud. Sorted by size they'd look finer, but still.",
    ],
    hungry: [
      'A spotless bowl! But mutton would suit it. /sidelings feed.',
      'Bold, hearty spoon! But nothing to stir. /sidelings feed.',
      'The grail! But somebody had tea in it. /sidelings feed.',
      "I'd fast until dawn, but it's only noon. /sidelings feed.",
      'Grace is said. Beautifully, but over what? /sidelings feed.',
      'One crouton, cut square. Superb. But one. /sidelings feed.',
    ],
    risen: [
      'A handsome grave! I would stay, but that sword is mine.',
      'I lay perfectly straight, but the stone did not. So: up.',
    ],
    special: [
      'Three cuts, three straight lines! But one moved. I saw it.',
      'That sword flies superbly, but it comes back. To my helmet.',
    ],
    encore: [
      'A worthy giant! But it only goes round and round. So did I.',
      'Gallant steed! It found its own way home, but forgot me.',
    ],
  },
  pl: {
    hello: [
      'Zacne wejście, doprawdy! Ale ja bym naoliwił zawias. Swój.',
      'Czołem, dzielna duszo! Rumak czeka, na kółkach, ale czeka.',
      'Piękny mamy dzień! I to... jak to szło... A, już wiem: ale.',
    ],
    done: [
      'Czapki z głów! Ale mój hełm zaciął się na uszach.',
      'Klękam z uznaniem, ale teraz niech mnie ktoś podniesie.',
      'Fanfary, proszę! Cudnie. Trąby stoją krzywo, ale milczę.',
    ],
    error: [
      'Piękna, rycerska klęska! Ja padam głośniej, ale to blacha.',
      'Do wesela się zagoi! Zacnie, ale kto dziś bierze ślub?',
      'Odwagi! Stoję za tobą murem, ale raczej za murem.',
    ],
    pet: [
      'Jaka lekka dłoń! Ale to był naramiennik. O, toczy się.',
      'Skrzypię z rozkoszy, ale z godnością, proszę to odnotować.',
      'Rycerz nie ma łaskotek, ale pod kolanem ma luźną śrubkę.',
    ],
    sleep: [
      'Ciemno, choć oko wykol! Wyśmienicie, ale oko zostawmy.',
      'Śpię w pełnej zbroi. Szykownie! Ale swędzi. Pod spodem.',
    ],
    idle: [
      'Wyborna cisza! Nic nie dodam. ...Wcięcie. Ale nic nie mówię.',
      'Pojedynek ze średnikiem? Piękny, ale to on jeszcze stoi.',
      'Cóż za posta... BRZDĘK. Przyłbica. ...wa! Ale garbata.',
      "Ślubuję uroczyście: nigdy więcej 'ale'. Aczkolwiek.",
      'Kto pod kim dołki kopie... Zacny dołek! Ale brzeg nierówny.',
      'Stara miłość nie rdzewieje? Pięknie, ale ja owszem.',
      'Ale! ...Wybacz, za wcześnie. Najpierw: cóż za spokój!',
      'Słowo się rzekło, kobyłka u płotu. Ładna, ale płot dziurawy.',
    ],
    hungry: [
      'Miska lśni jak tarcza, ale udźca tu brak. /sidelings feed.',
      'Kucharek sześć? Zacnie! Ale co tu jeść? /sidelings feed.',
      'Graal! Ale ktoś w nim parzył herbatę. /sidelings feed.',
      'Pościłbym do świtu, ale jest południe. /sidelings feed.',
      'Nakryte po królewsku! Ale tylko nakryte. /sidelings feed.',
      'Rzodkiewka? Mężna! Ale jakże samotna. /sidelings feed.',
    ],
    risen: [
      'Piękny, równy grób! Miecz zabieram, ale kamień nie puszcza.',
      'Leżałem prosto, jak należy, ale kamień krzywo. Więc wstałem.',
    ],
    special: [
      'Trzy cięcia, trzy proste linie! Ale środkowa drgnęła.',
      'Cóż za lot miecza! Ale lądowanie wypadło mi na hełm.',
    ],
    encore: [
      'Godny olbrzym! Ale kręci się w kółko, i ja razem z nim.',
      'Dzielny rumak! Sam trafił do domu, ale zapomniał o mnie.',
    ],
  },
  de: {
    hello: [
      'Welch edler Auftritt! Das Knie quietscht, aber es ist meins.',
      'Sei gegrüßt! Mein Ross steht bereit, aber es rollt weg.',
      'Ein herrlicher Morgen! Und nun... wie hieß es? Ah ja: aber.',
    ],
    done: [
      'Mein lieber Gesangsverein! Aber der Tenor steht schief.',
      'Ich knie vor Achtung, aber wer hilft mir wieder hoch?',
      'Schluss, aus, Ende! Kraftvoll. Dreimal dasselbe, aber bitte.',
    ],
    error: [
      'Ehrenvoll gefallen! Aber ich falle lauter. Liegt am Blech.',
      'Welch prächtiges Rot! Ins Wappen damit, aber mit Rand.',
      'Nur Mut! Ich stehe hinter dir, aber recht weit hinten.',
    ],
    pet: [
      'Was für Hände! Aber das war meine Schulter. Da rollt sie.',
      'Ich quietsche vor Glück, aber standesgemäß.',
      'Ritterlich gekrault! Aber das Scharnier mag es andersherum.',
    ],
    sleep: [
      'Stille Nacht, edle Nacht! Der Mond hängt schief, aber gut.',
      'Ich ruhe in voller Rüstung. Edel! Juckt, aber edel.',
    ],
    idle: [
      'Vorzüglich geschwiegen! Eingerückt wäre es... aber still.',
      'Aber! ...Verzeihung, zu früh. Zuerst: wie anmutig du sitzt!',
      'Welch edle Halt... KLONG. Das Visier. ...ung! Aber schief.',
      "Ich gelobe feierlich: nie wieder 'aber'! Allerdings.",
      'Ich sitze auf dem hohen Ross. Aber es ist ein Drehstuhl.',
      'Wer rastet, der rostet? Weise, aber ich roste auch so.',
      'Die verlorene Klammer! Aber es war eine Haarklammer.',
      'Herrliche Aussicht, aber Himmel gehört vor Wiese. Nach ABC.',
    ],
    hungry: [
      'Blitzblanke Schüssel! Aber die Keule fehlt. /sidelings feed.',
      'Kühner Löffel! Aber nichts zum Rühren. /sidelings feed.',
      'Der Gral! Aber jemand hatte Tee darin. /sidelings feed.',
      'Fasten bis abends? Gern, aber es ist elf. /sidelings feed.',
      'Edel gedeckt, aber eben nur gedeckt. /sidelings feed.',
      'Es geht um die Wurst! Aber Keule geht auch. /sidelings feed.',
    ],
    risen: [
      'Würdiges Grab! Ich bliebe ja, aber das Schwert ist meins.',
      'Ich lag tadellos gerade, aber der Stein nicht. Also hoch.',
    ],
    special: [
      'Drei Hiebe, drei gerade Linien! Aber die mittlere zuckte.',
      'Das Schwert fliegt prächtig! Aber es landet auf meinem Helm.',
    ],
    encore: [
      'Ein würdiger Riese! Aber er dreht sich im Kreis. Ich auch.',
      'Tapferes Ross! Es fand allein heim, aber es vergaß mich.',
    ],
  },
  es: {
    hello: [
      '¡Noble entrada! Chirría la bisagra, pero es la mía.',
      '¡Salud y honor! Mi corcel da vueltas, pero espera.',
      '¡Qué hermosa mañana! Y ahora... ¿cómo era? Ah, sí: pero.',
    ],
    done: [
      '¡Final muy digno! Pero yo dejaría una línea en blanco.',
      'Me arrodillo, admirado, pero ahora ¿quién me levanta?',
      '¡Telón, y qué telón! Un pliegue cae torcido, pero me callo.',
    ],
    error: [
      '¡Qué noble caída! Pero yo hago más ruido. Es la lata.',
      '¡Qué rojo tan fino! Iría bien en mi escudo, pero con ribete.',
      '¡Valor! Yo te cubro las espaldas, pero desde lejos.',
    ],
    pet: [
      '¡Qué mano tan gentil! Pero eso era mi hombrera. Ahí va.',
      'Chirrío de gusto, pero con porte y a compás.',
      'A un caballero no se le rasca. Pero nadie mira. Sigue.',
    ],
    sleep: [
      '¡Noche bien hecha! La luna, algo torcida, pero no digo nada.',
      'Duermo con la armadura puesta. ¡Qué porte! Pero qué picor.',
    ],
    idle: [
      '¡Magnífico silencio! Le falta sangría. La del margen, pero.',
      'Me batí con un punto y coma. Gané el punto, pero no la coma.',
      '¡Qué noble pos... CLONC. La visera. ...tura! Pero torcida.',
      '¡No hay pero que valga! Bien dicho. Pero uno pequeñito...',
      'A caballo regalado... ¡Sabio! Pero el mío tiene ruedas.',
      'En casa del herrero, cuchillo de palo. Buen palo, pero romo.',
      'Fui por lana y volví trasquilado. Buen corte, pero desigual.',
      '¡Pero! ...Perdón, aún no. Primero: ¡qué bien te sientas!',
    ],
    hungry: [
      '¡Cuenco reluciente! Pero le falta cordero. /sidelings feed.',
      '¡Cuchara valiente! Pero nada que remover. /sidelings feed.',
      '¡El grial! Pero alguien se hizo un té. /sidelings feed.',
      'Ayunaría hasta el alba, pero es mediodía. /sidelings feed.',
      '¡Mesa de reyes! Pero solo la mesa. /sidelings feed.',
      'Las penas con pan... Sí, pero ¿y el pan? /sidelings feed.',
    ],
    risen: [
      '¡Bonita tumba! Me quedaría, pero esa espada es mía.',
      'Yo yacía bien recto, pero la lápida no. Así que arriba.',
    ],
    special: [
      '¡Tres tajos, tres líneas rectas! Pero la del medio tembló.',
      '¡Qué noble vuelo el de mi espada! Pero aterrizó en mi casco.',
    ],
    encore: [
      '¡Digno gigante! Pero solo sabe dar vueltas, y yo con él.',
      '¡Bravo corcel! Volvió solo a casa, pero se olvidó de mí.',
    ],
  },
  fr: {
    hello: [
      "Noble entrée, vraiment ! Ça grince, mais c'est mon genou.",
      'Salut et honneur ! Mon destrier pivote, mais il attend.',
      'Quel beau matin ! Et puis... comment déjà ? Ah oui : mais.',
    ],
    done: [
      'Fin très chevaleresque ! Une ligne vide, et... mais passons.',
      "Je m'agenouille, ému, mais qui va me relever ?",
      "Quel point final ! Mais je l'aurais fait plus rond.",
    ],
    error: [
      'Chute fort digne ! Mais la mienne sonne mieux : la tôle.',
      'Rouge superbe ! Je le veux au blason, mais avec un liseré.',
      'Courage ! Je couvre tes arrières, mais de très loin.',
    ],
    pet: [
      "Quelle main légère ! Mais c'était mon épaulière. Elle roule.",
      'Je grince de plaisir, mais avec panache, et en mesure.',
      "Main de fer, gant de velours ? Joli, mais j'ai l'inverse.",
    ],
    sleep: [
      'Belle nuit, certes. La lune penche, mais on lui pardonne.',
      'Je dors en armure. Quelle allure ! Mais comme ça gratte.',
    ],
    idle: [
      'Superbe silence ! Un alinéa, peut-être, mais je me tais.',
      "Mais ! ...Pardon, trop tôt. D'abord : quel port de tête !",
      'Quel beau maint... CLONG. La visière. ...ien ! Mais tordu.',
      "Il n'y a pas de mais qui tienne ! Mais le mien tient bien.",
      "En mai, fais ce qu'il te plaît. Joli, mais il manque un s.",
      'Mon cheval de bataille ? Fougueux, mais il a des roulettes.',
      'Sept ans à chercher une parenthèse ! La voici, mais fermée.',
      "Ma lance est superbe, mais le plafond n'a pas aimé.",
    ],
    hungry: [
      'Écuelle étincelante ! Mais sans gigot. /sidelings feed.',
      'Cuillère fort hardie ! Mais rien à remuer. /sidelings feed.',
      'Le Graal ! Mais on y a fait du thé. /sidelings feed.',
      "Je jeûne jusqu'à l'aube, mais il est midi. /sidelings feed.",
      'Table royale ! Mais rien que la table. /sidelings feed.',
      "Revenons à nos moutons, mais avec de l'ail. /sidelings feed.",
    ],
    risen: [
      "Belle tombe ! J'y serais resté, mais l'épée est à moi.",
      'Je gisais bien droit, mais la dalle penchait. Donc, debout.',
    ],
    special: [
      'Trois coups, trois lignes droites ! Mais une a bougé.',
      'Mon épée vole avec grâce, mais elle atterrit sur mon heaume.',
    ],
    encore: [
      'Noble géant ! Mais il tourne en rond, et moi avec.',
      "Vaillant destrier ! Il est rentré seul, mais il m'a oublié.",
    ],
  },
  ja: {
    hello: [
      '見事なご登場！きしんだが、あれは私の膝だ。',
      'よくぞ参られた！愛馬は椅子だが、よく回る。',
      '良い朝である。そして…何だったか…そうだ、「だが」だ。',
    ],
    done: [
      '堂々たる幕切れ！空行がひとつあれば、なお良いのだが。',
      '感服して膝をついた。だが立てぬ。どなたか手を。',
      '「了」の字、実に美しい！少し右に寄ったが、言うまい。だが。',
    ],
    error: [
      '潔い倒れ方！だが音なら私が上だ。なにしろ鉄板。',
      'なんと気高い赤！盾に欲しい。縁取りさえあれば、だが。',
      '恐れるな、背中は守る！かなり後ろからだが。',
    ],
    pet: [
      '優しい手つきだ！だが今のは肩当て。転がっていった。',
      '騎士だけに、きしむ。失礼した。だが、品のある音だ。',
      'くすぐったくはない！もう一度頼む。確認のためだが。',
    ],
    sleep: [
      '静かな良い夜だ。月が少し右だが、今夜は許す。',
      '鎧のまま眠る。凛々しいが、背中がかゆい。',
    ],
    idle: [
      'だが！…失礼、早すぎた。まずは、実に見事な静けさだ。',
      'セミコロンと決闘した。善戦だが、点を取られた。',
      '美しい姿勢！だ…ガシャン。兜の面。…が、猫背だ。',
      '「だが」は二度と言わぬ、と誓った。しかしながら。',
      '七年探した括弧を見つけた！だが、全角だった。',
      '我が剣の名は「ab」。短く鋭い！だが悔いている。',
      '武士に二言なし。名言だが、私は騎士だ。三言ある。',
      '見上げた雲だが、五十音順に並べばなお良い。',
    ],
    hungry: [
      '磨かれた器だ！だが肉がない。 /sidelings feed',
      '勇ましい匙だ！だが、すくう物がない。 /sidelings feed',
      'ついに聖杯だ！だが誰かが茶をいれた。 /sidelings feed',
      '夜明けまで断食だ。まだ昼だが。 /sidelings feed',
      '立派な食卓だ！食卓だけ、だが。 /sidelings feed',
      '腹八分目、良い教えだ。だが今は零分。 /sidelings feed',
    ],
    risen: [
      '良い墓だった。残りたいが、あの剣は私のだ。',
      'まっすぐ眠れたのだが、墓石が傾いていた。ゆえに起きた。',
    ],
    special: [
      '三太刀で三本、見事な直線！だが真ん中が少し動いた。',
      '剣は美しく飛んだ。だが、降りた先は私の兜だった。',
    ],
    encore: [
      '敵ながらあっぱれな巨人！だが回りすぎだ。私も回った。',
      '勇敢な愛馬だ！自力で帰ってきた。だが、私を忘れている。',
    ],
  },
  pt: {
    hello: [
      'Nobre entrada! Rangeu um pouco, mas foi o meu joelho.',
      'Salve, alma valente! Meu corcel é de rodinha, mas vai.',
      'Que bela manhã! E agora... como era mesmo? Ah, é: mas.',
    ],
    done: [
      'Cai o pano, que nobreza! Mas a bainha está torta.',
      'Eu me ajoelho, com respeito, mas agora quem me levanta?',
      'Ponto final, que elegância! Eu poria outro, mas de reserva.',
    ],
    error: [
      'Queda muito digna! Mas a minha faz mais barulho. É a lata.',
      'Que vermelho nobre! Vai pro meu escudo, mas com borda.',
      'Coragem! Eu vou na frente, mas na frente de quem foge.',
    ],
    pet: [
      'Que mão gentil! Mas isso era minha ombreira. Lá vai ela.',
      'Ranjo de alegria, mas é um rangido de respeito.',
      'Cafuné em cavaleiro? Que audácia! Mas não precisa parar.',
    ],
    sleep: [
      'Noite muito caprichada. A lua tá meio torta, mas deixa.',
      'Durmo de armadura. Que garbo! Coça, mas que garbo.',
    ],
    idle: [
      'Que belo silêncio! Faltou o recuo, mas eu não disse nada.',
      'Mas! ...Perdão, cedo demais. Primeiro: que calma nobre!',
      'Que nobre post... CLANC. A viseira. ...ura! Mas torta.',
      "Juro solenemente: nunca mais digo 'mas'. Porém.",
      'Cavalo dado não se olha os dentes, mas o meu só tem rodinha.',
      'Sete anos atrás de um parêntese! Achei, mas era um :)',
      'Casa de ferreiro, espeto de pau. Belo espeto, mas sem fio.',
      'Meu brasão tem um leão. Feroz, mas com cara de poodle.',
    ],
    hungry: [
      'Tigela brilhando! Mas cabia um pernil. /sidelings feed.',
      'Colher valente! Mas nada pra mexer. /sidelings feed.',
      'O Graal! Mas alguém coou café nele. /sidelings feed.',
      'Jejuo até o amanhecer, mas é meio-dia. /sidelings feed.',
      'Rezei antes de comer. Lindo! Mas o quê? /sidelings feed.',
      'Mesa posta com nobreza! Mas só a mesa. /sidelings feed.',
    ],
    risen: [
      'Belo túmulo! A espada na pedra é minha, mas não sai.',
      'Eu jazia bem reto, mas a lápide, torta. Aí levantei.',
    ],
    special: [
      'Três golpes, três linhas retas! Mas a do meio se mexeu.',
      'Que voo nobre o da espada! Mas o pouso foi no meu elmo.',
    ],
    encore: [
      'Digno gigante! Mas ele só gira e gira, e eu fui junto.',
      'Valente corcel! Voltou pra casa sozinho, mas me esqueceu.',
    ],
  },
}

/** A gallant critic: grand praise, a "but" that will not stay away, and a small thing it would have done better. It has not seen the code, and its own deeds go wrong. */
export const PERSONALITY: Personality = {
  hello: [
    'Well ridden, friend! But I would have sent a herald ahead.',
    'Well met indeed! But the doormat could do with a margin.',
    'A bold stride! I do it too, but I trip over the rug.',
    'Welcome, welcome, welcome! But let me space those evenly.',
  ],
  done: [
    "It ends grandly! But I'd do it again, slower, in gloves.",
    'There it rests. Stately, but a touch to the left.',
    'A stirring close! But I had a speech. Nine scrolls. Sit.',
    'Over, then! The quiet is tidy. But is it finished? Ask it.',
  ],
  error: [
    'A worthy foe! But read its first line before you draw.',
    "I'd face it alone, but my squire has the day off.",
    'Good, honest noise! But what changed since it last stood?',
    'It struck first. Bold! But it left a line number behind.',
  ],
  pet: [
    "Most kindly done! But now there's a thumb on my polish.",
    "That was improper. But thorough, I'll give it that.",
    'Lovely, left, right. But the plume is combed from the back.',
    "I'd purr, but the code of chivalry has no page on it.",
  ],
  hungry: [
    'A fair table! But for the food on it. /sidelings feed.',
    "I'd cut the radish in equal cubes, but... /sidelings feed.",
    'I have a fork for fish, but no fish. /sidelings feed.',
  ],
  sleep: [
    'Zzz... fine towers... but make them... the same height...',
    "A soft pillow! But I'd file it under P.",
    'I keep the night watch. Nobly! But lying down.',
    'Good night, candle. Well burnt, but crooked on one side.',
  ],
  kind: [
    "You try hard. There was a 'but' here. I have put it away.",
    'Rest, brave friend! But properly: both feet up, both level.',
    "I find fault with all things. But you, I'd leave as is.",
    'Fine company, yours. But... no. That was the whole sentence.',
    'Take my cloak! It looks like a tea towel, but it is warm.',
  ],
  poke: [
    'A stately pause! But my chainmail has a cobweb on it now.',
    'Well pondered, surely! But I have named both my spurs since.',
    "I'd mount and ride, but that takes two men and a ladder.",
    'You guard that chair well. But from whom?',
    'Such noble patience! I would type now, but after a fanfare.',
    'The cursor blinks so bravely. But nobody rides to its aid.',
  ],
  roast: [
    'A free and daring style! But walls like to stand upright.',
    "Such brisk names, I trust! But my donkey has four letters.",
    "One long function, I imagine! Majestic. But I'd pack lunch.",
    'A desk with spirit! But most sieges leave less behind.',
    'What a bold font, surely! But my eyes have packed, in case.',
    "Few comments, I'd wager. Like a tomb. But tombs have a date.",
    'Imports in any order, I bet! But I should have to lie down.',
  ],
  topics: {
    tests: ['Trials! How chivalrous! But try the gate when locked, too.', 'I test my ladder as well. Gladly, but only the first rung.'],
    bug: ['A small beast! But ask where it came in, and then strike.', 'I slew a bug once. Gloriously! But it was a raisin.'],
    login: ["A sturdy gate! But my own password was 'password', in gold.", "A password, how gallant! But I'd have asked for a sonnet."],
    database: ['A deep vault! But I would copy it before I touch a brick.', "Such loyal rows! But I'd give every one of them a key."],
    design: ['A handsome button! But its corners are at war, I fear.', 'Fair colours, all three! But my tapestry wants a fourth.'],
    refactor: ['Tidying, at long last! But may I hold the broom? I own one.', "A finer name! But I'd polish it until it squeaks."],
    release: ['Ride forth, little version! But do sit up straight.', 'Raise the gate! Grandly, but slowly. I am standing under it.'],
    docs: ['A worthy scroll! But the margin could be wider. Wider.', 'Well put, scribe! But in gold ink it would be half as long.'],
    rush: ['Swift, I grant you! But these boots take an hour to lace.', 'Haste has charm. But I once put my helmet on backwards.'],
    thanks: ["You honour me! But 'Thank You' wants its capitals.", 'Gladly done! I did nothing, but I did it in formation.'],
    commit: ['Sealed and signed! But the message could rhyme.', "One neat deed! But I'd make it two, each half as neat."],
    push: ['Off it gallops! But nobody waved a handkerchief. I shall.', "Boldly sent! But I'd have walked around it once more."],
    install: ['Fresh troops, splendid! But do they all need a tent?', "A generous cartload! But I'd stack it by name."],
    testsFailed: ['They fell in formation! But help the first one up first.', 'An honest defeat! But ask what they had expected.'],
    errorStreak: ["{count} in a row! Stirring. But I'd change tactics now.", '{count} of them! A fine column, but whose army is it?'],
    sameFile: ['{file} again? Devoted! But I would knock.', '{file}, {count} times! Loyal! But let it rest.'],
    longTurn: ['{minutes} minutes! Epic. But my minstrel charges by the hour.', '{minutes} minutes? Grand! But the torch had other plans.'],
    lateNight: ['A gallant vigil! But even watchmen get relieved. To bed.', 'Well fought, night owl! But the pillow has challenged you.'],
  },
}

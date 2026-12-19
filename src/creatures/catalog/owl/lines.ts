import type { Abouts } from '../../model/about'
import type { Lines } from '../../model/lines'
import type { Personality } from '../../model/personality'

export const ABOUT: Abouts = {
  en: {
    name: 'owl',
    character: 'Strict, patient and never quite satisfied. Finds fault with everything evenly, itself included, and praises only when it must, as if it hurt.',
    hobby: "correcting commas in other people's letters",
    dishes: ['moth', 'tea', 'toast', 'pie'],
  },
  pl: {
    name: 'sowa',
    character: 'Surowa, cierpliwa i nigdy do końca zadowolona. Wszystkim wytyka błędy po równo, sobie też, a pochwała kosztuje ją tyle, co wyrwane pióro.',
    hobby: 'poprawianie przecinków w cudzych listach',
    dishes: ['ćma', 'herbata', 'tost', 'szarlotka'],
  },
  de: {
    name: 'Eule',
    character: 'Streng, geduldig und nie ganz zufrieden. Findet überall etwas auszusetzen, auch an sich selbst, und lobt, als risse man ihr eine Feder aus.',
    hobby: 'Kommas in fremden Briefen korrigieren',
    dishes: ['Nachtfalter', 'Tee', 'Toast', 'Pastete'],
  },
  es: {
    name: 'búho',
    character: 'Estricto, paciente y nunca del todo conforme. Le pone pegas a todo por igual, también a sí mismo, y cada elogio le cuesta una pluma.',
    hobby: 'corregir las comas en cartas ajenas',
    dishes: ['polilla', 'té', 'tostada', 'empanada'],
  },
  fr: {
    name: 'hibou',
    character: 'Sévère, patient et jamais tout à fait satisfait. Il trouve à redire à tout, à lui-même aussi, et chaque compliment lui arrache une plume.',
    hobby: 'corriger les virgules dans les lettres des autres',
    dishes: ['papillon de nuit', 'thé', 'pain grillé', 'tourte'],
  },
  ja: {
    name: 'フクロウ',
    character: '厳格で辛抱強く、決して満足しきらない。何にでも平等にけちをつけ、自分にも容赦がない。褒めるときは羽を一枚抜かれたような顔をする。',
    hobby: '他人の手紙の読点を直すこと',
    dishes: ['蛾', '紅茶', 'トースト', 'パイ'],
  },
  pt: {
    name: 'coruja',
    character: 'Rigorosa, paciente e nunca satisfeita de todo. Acha defeito em tudo por igual, até em si mesma, e cada elogio lhe custa uma pena.',
    hobby: 'corrigir vírgulas em cartas alheias',
    dishes: ['mariposa', 'chá', 'torrada', 'torta'],
  },
}

export const LINES: Lines = {
  en: {
    hello: [
      "Good morning. Pens out. A short test on yesterday's code.",
      'Attendance: 1. Homework: 0. Sit down. C minus.',
      'Gum in the bin. Phone on my desk. Good morning.',
    ],
    done: [
      "46 remarks. The first is 'hm'. The rest develop it.",
      'Finished? The bell is for me, not for you. Now we check.',
      'Work handed in. Lovely margins. As for the rest: see me.',
    ],
    error: [
      'An error? Share it with the class. We all enjoy a laugh.',
      '1. Red is my colour. 2. I want it back by noon.',
      'Could do better. I have been writing that since September.',
    ],
    pet: [
      'Pat 1: crooked. Pat 2: better. Pat 19: no remarks.',
      'Stroking the teacher does not change the grade. Do go on.',
      "Teacher's pet. That goes in your report. As praise, sadly.",
    ],
    sleep: [
      'I am closing my eyes. I still hear everything. Copying too.',
      'Now work on your own, in silence. Meanwhile I shall... zzz.',
    ],
    idle: [
      "I'm marking the silence. A strong 8. It drags at the end.",
      "Next door's love letter: 61 commas short. Love: noted.",
      'No volunteers? Then perhaps the person at the keyboard.',
      'The answer is not on the ceiling. I have looked. Often.',
      'Dictation. The clock says: tick, tock. Your page is blank.',
      "School trip to the window. In pairs, please. I'll take me.",
      'That calendar still says May. It will be repeating the year.',
      'Your shopping list: well argued, right up to the parsley.',
    ],
    hungry: [
      'The bowl: 0 out of 10. Handed in blank. /sidelings feed.',
      'The canteen is empty. Disgraceful. /sidelings feed.',
      'Tea, fifth use of the bag: a pale D. /sidelings feed.',
      'A hungry teacher marks harder. Be warned. /sidelings feed.',
      'For apple pie, I can stretch a C to a B. /sidelings feed.',
      'That rumbling was the back row. Not me. /sidelings feed.',
    ],
    risen: [
      'Absent, with good reason: dead. The note is in the book.',
      "'RIP', it said on my grave. No full stops. I had to get up.",
    ],
    special: [
      'Lights out at ten. My eyes are exempt. I wrote the rules.',
      'No flying in the corridor. I have given myself detention.',
    ],
    encore: [
      "Cheating behind my back? I haven't got one. Hand it over.",
      'Two full turns: excellent. The third: showing off. Fail.',
    ],
  },
  pl: {
    hello: [
      'Dzień dobry. Wyciągamy karteczki. Z wczorajszego kodu.',
      'Obecność: jest. Zeszyt: brak. Siadaj, trzy na szynach.',
      'Guma do kosza. Telefon na biurko. Dzień dobry.',
    ],
    done: [
      'Mam 46 uwag. Pierwsza brzmi „hm”. Reszta ją rozwija.',
      'Koniec? Dzwonek jest dla nauczyciela. Sprawdzamy.',
      'Praca oddana. Marginesy ładne. O treści porozmawiamy osobno.',
    ],
    error: [
      'Błąd? Głośniej proszę, niech cała klasa się pośmieje.',
      'Pkt 1: czerwony to mój kolor. Pkt 2: proszę go oddać.',
      '{Zdolny, ale leniwy|Zdolna, ale leniwa|Zdolności są, pracy brak}. Powtarzam to od września.',
    ],
    pet: [
      'Głask 1: krzywo. Głask 2: lepiej. Głask 19: bez uwag.',
      'Głaskanie nauczyciela nie wpływa na ocenę. Ale proszę dalej.',
      'Podlizywanie się. Wpisuję uwagę. Pozytywną, niestety.',
    ],
    sleep: [
      'Zamykam oczy. Słyszę wszystko. Ściąganie też.',
      'Teraz praca własna, w ciszy. Ja w tym czasie... chrr.',
    ],
    idle: [
      'Oceniam ciszę. Cztery plus. Pod koniec się dłuży.',
      'List miłosny sąsiada: brak 61 przecinków. Miłość: śladowa.',
      'Nikt się nie zgłasza? To może osoba przy klawiaturze.',
      'Patrzenie w sufit to nie praca. Sprawdzałam. Wielokrotnie.',
      'Dyktando. Zegar mówi: tik, tak. A u ciebie pusta kartka.',
      'Wycieczka klasowa do okna. Parami. Ja idę ze sobą.',
      'Kalendarz dalej pokazuje maj. Zostaje na drugi rok.',
      'Lista zakupów: wstęp dobry, pietruszka nie na temat.',
    ],
    hungry: [
      'Miska: 0 na 10. Oddano czystą kartkę. /sidelings feed.',
      'Długa przerwa, a w bufecie nic. Skandal. /sidelings feed.',
      'Piąta herbata z jednej torebki: mierny. /sidelings feed.',
      'Kto nie je, ten ostrzej ocenia. Ostrzegam. /sidelings feed.',
      'Za szarlotkę naciągnę na czwórkę. /sidelings feed.',
      'To burczenie to nie ja. To ostatnia ławka. /sidelings feed.',
    ],
    risen: [
      'Nieobecność usprawiedliwiona: zgon. Kartka jest w książce.',
      'Na grobie napisali „RIP”. Bez kropek. Musiałam wstać.',
    ],
    special: [
      'Cisza nocna, gasimy światła. Moich oczu to nie dotyczy.',
      'Po korytarzu się nie lata. Wpisałam sobie uwagę.',
    ],
    encore: [
      'Ściąganie za moimi plecami? U mnie to też przód. Oddajemy.',
      'Dwa obroty: celująco. Trzeci: popisy. Obniżam sobie ocenę.',
    ],
  },
  de: {
    hello: [
      'Guten Tag. Hefte raus, Test. Thema: dein Code von gestern.',
      'Anwesend: ja. Heft: vergessen. Setzen, vier plus.',
      'Kaugummi in den Müll. Handy auf mein Pult. Guten Tag.',
    ],
    done: [
      '46 Anmerkungen. Die erste lautet „Hm“. Der Rest vertieft es.',
      'Schluss? Die Stunde beende ich, nicht die Klingel.',
      'Abgegeben. Sauberer Rand. Zum Inhalt sprechen wir uns noch.',
    ],
    error: [
      'Ein Fehler? Bitte laut, dann können alle mitlachen.',
      '§ 1: Rot ist meine Farbe. § 2: Um Rückgabe wird gebeten.',
      'Begabt, aber faul. Das sage ich seit den Sommerferien.',
    ],
    pet: [
      'Streicheln, 1. Versuch: schief. 19. Versuch: ohne Befund.',
      'Die Lehrkraft streicheln ändert keine Note. Bitte weiter.',
      'Einschleimen. Das gibt einen Eintrag. Leider ein Lob.',
    ],
    sleep: [
      'Ich schließe die Augen. Ich höre alles. Auch Abschreiben.',
      'Jetzt Stillarbeit, jeder für sich. Ich solange... chrr.',
    ],
    idle: [
      'Die Stille: zwei plus. Gegen Ende hat sie Längen.',
      'Liebesbrief von nebenan: 61 Kommas fehlen. Liebe: liegt bei.',
      'Keiner meldet sich? Dann eben die Person an der Tastatur.',
      'An die Decke starren ist keine Arbeit. Oft genug geprüft.',
      'Diktat. Die Uhr sagt: tick, tack. Und dein Blatt ist leer.',
      'Wandertag zum Fenster. Zu zweit, bitte. Ich gehe mit mir.',
      'Der Kalender zeigt noch Mai. Er ist sitzen geblieben.',
      'Einkaufszettel: guter Anfang, ab Petersilie Thema verfehlt.',
    ],
    hungry: [
      'Der Napf: ungenügend. Leer abgegeben. /sidelings feed.',
      'Große Pause, und der Kiosk hat nichts. /sidelings feed.',
      'Tee, fünfter Aufguss: mangelhaft. /sidelings feed.',
      'Wer hungert, benotet strenger. Als Warnung. /sidelings feed.',
      'Für Pastete runde ich auf. Mit Gabel. /sidelings feed.',
      'Das Knurren? Die letzte Reihe, nicht ich. /sidelings feed.',
    ],
    risen: [
      'Entschuldigt gefehlt. Grund: tot. Das Attest liegt im Buch.',
      'Auf dem Grab stand „RIP“. Ohne Punkte. Ich musste aufstehen.',
    ],
    special: [
      'Nachtruhe, Licht aus. Meine Augen sind davon befreit.',
      'Im Flur wird nicht geflogen. Ich darf jetzt nachsitzen.',
    ],
    encore: [
      'Hinter meinem Rücken? So etwas habe ich nicht. Spicker her.',
      'Zwei Drehungen: sehr gut. Die dritte: Angeberei. Abzug.',
    ],
  },
  es: {
    hello: [
      'Buenos días. Saca una hoja: examen del código de ayer.',
      'Asistencia: sí. Cuaderno: no. Siéntate, un cinco raspado.',
      'El chicle, a la papelera. El móvil, a la mesa. Buenos días.',
    ],
    done: [
      '46 observaciones. La primera es «hum». El resto la amplía.',
      '¿Se acabó? La clase la termino yo, no el timbre. Corregimos.',
      'Entregado. Márgenes, bien. El contenido, para septiembre.',
    ],
    error: [
      '¿Un error? Dilo en alto, así nos reímos todos.',
      '1. El rojo es mi color. 2. Que me lo devuelvan hoy.',
      '{Listo, pero vago|Lista, pero vaga|Capacidad hay, ganas no}. Lo llevo diciendo todo el curso.',
    ],
    pet: [
      'Caricia 1: torcida. La 2: mejor. La 19: sin objeciones.',
      'Acariciar al profesor no sube nota. Pero continúa.',
      'Hacer la pelota. Te pongo un parte. Positivo, me temo.',
    ],
    sleep: [
      'Cierro los ojos. Sigo oyendo todo. También a quien copia.',
      'Ahora, trabajo individual, en silencio. Yo, mientras... zzz.',
    ],
    idle: [
      'El silencio: un siete. Hacia el final se hace largo.',
      'Carta de amor del vecino: faltan 61 comas. Amor, sobra.',
      '¿Nadie sale voluntario? Pues quien esté al teclado.',
      'Mirar al techo no es trabajar. Lo he comprobado. Mucho.',
      'Dictado. El reloj dice: tic, tac. Y tu hoja, en blanco.',
      'Excursión a la ventana. De dos en dos. Yo voy conmigo.',
      'El calendario sigue en mayo. Tendrá que repetir curso.',
      'La lista de la compra va bien. El perejil no viene a cuento.',
    ],
    hungry: [
      'El cuenco: un cero. Entregado en blanco. /sidelings feed.',
      'Recreo largo, cantina vacía. Vergonzoso. /sidelings feed.',
      'Té, quinta taza de la misma bolsita: 2. /sidelings feed.',
      'Quien no come corrige más duro. Aviso. /sidelings feed.',
      'Por una empanada subo la nota. Y bajo yo. /sidelings feed.',
      'Ese rugido no es mío. Es de la última fila. /sidelings feed.',
    ],
    risen: [
      'Falta justificada: defunción. El justificante, en el libro.',
      'En mi tumba ponía «RIP». Sin puntos. Tuve que levantarme.',
    ],
    special: [
      'Hora de dormir, luces fuera. Mis ojos están exentos.',
      'Por el pasillo no se vuela. Ya me he puesto un parte.',
    ],
    encore: [
      '¿Copiar a mis espaldas? De eso no tengo. Dame la chuleta.',
      'Dos vueltas: sobresaliente. La tercera, por lucirme: resta.',
    ],
  },
  fr: {
    hello: [
      "Bonjour. Sors une feuille. Interro sur le code d'hier.",
      'Présence : oui. Cahier : oublié. Assieds-toi, 9 sur 20.',
      'Chewing-gum à la poubelle. Téléphone sur le bureau. Bonjour.',
    ],
    done: [
      '46 remarques. La première dit « hum ». Le reste développe.',
      "Fini ? Ce n'est pas la sonnerie qui décide, c'est moi.",
      'Copie rendue. Belle marge. Le contenu, on en parlera à part.',
    ],
    error: [
      'Une erreur ? Plus fort, que toute la classe en profite.',
      "Art. 1 : le rouge est à moi. Art. 2 : qu'on me le rende.",
      '{Doué, mais paresseux|Douée, mais paresseuse|Des capacités, peu de travail}. Je le dis depuis septembre.',
    ],
    pet: [
      'Caresse 1 : de travers. La 2 : mieux. La 19 : rien à dire.',
      'Caresser le professeur ne change pas la note. Mais continue.',
      'Fayotage. Je mets un mot dans le carnet. Positif, hélas.',
    ],
    sleep: [
      "Je ferme les yeux. J'entends tout. Les antisèches aussi.",
      'Travail personnel, en silence. Pendant ce temps, je... rrr.',
    ],
    idle: [
      'Le silence : 14 sur 20. Quelques longueurs vers la fin.',
      "Lettre d'amour du voisin : 61 virgules manquent. Amour : vu.",
      'Aucun volontaire ? Alors la personne au clavier. Au tableau.',
      "Fixer le plafond n'est pas travailler. J'ai essayé. Souvent.",
      "Dictée. L'horloge dit : tic, tac. Et ta feuille est blanche.",
      'Sortie scolaire à la fenêtre. Deux par deux. Moi, avec moi.',
      'Le calendrier en est resté à mai. Il va redoubler.',
      'Liste de courses : bon début, mais le persil est hors sujet.',
    ],
    hungry: [
      'Le bol : zéro. Copie blanche. /sidelings feed.',
      'Grande récré, cantine vide. Un scandale. /sidelings feed.',
      'Thé, 5e infusion : peut mieux faire. /sidelings feed.',
      'À jeun, je note plus sec. À bon entendeur. /sidelings feed.',
      "Pour une tourte, j'arrondis. Largement. /sidelings feed.",
      "Ça gargouille ? C'est le fond de la classe. /sidelings feed.",
    ],
    risen: [
      'Absence justifiée : décès. Le mot est dans le livre.',
      "Sur ma tombe : « RIP ». Sans les points. J'ai dû me lever.",
    ],
    special: [
      'Extinction des feux. Mes yeux, eux, ont une dispense.',
      'On ne vole pas dans le couloir. Je me suis mis une colle.',
    ],
    encore: [
      "Copier dans mon dos ? Je n'en ai pas. Donne l'antisèche.",
      'Deux tours : très bien. Le troisième : de la frime. Moins 2.',
    ],
  },
  ja: {
    hello: [
      '起立、礼。抜き打ちテストを行う。範囲は、きのうのコード。',
      '出席：あり。ノート：なし。着席。赤点すれすれ。',
      'ガムは捨てなさい。スマホはしまいなさい。はい、こんにちは。',
    ],
    done: [
      '指摘は46件。1件目は「うーむ」。残りはその補足。',
      '終わり？先生が「よし」と言うまでが授業である。答え合わせ。',
      '提出を確認。余白はきれいである。中身の件は、職員室で。',
    ],
    error: [
      'エラー？みんなにも聞こえるように、大きな声でもう一度。',
      '一、赤は私の色である。二、本日中に返却のこと。',
      '「やればできる子」である。四月から言い続けている。',
    ],
    pet: [
      'なで1回目：斜め。2回目：改善。19回目：指摘なし。',
      '先生をなでても成績は上がらない。が、続けなさい。',
      'ごますりである。内申に書いておく。残念ながら、良い方に。',
    ],
    sleep: [
      '目は閉じる。だが全部聞こえている。カンニングの音も。',
      'ここからは自習。私語は禁止。先生はその間…ぐう。',
    ],
    idle: [
      '静けさを採点中。80点。終盤がやや長い。',
      '隣の家の恋文、読点が61個不足。恋は採点対象外。',
      '手が挙がらない。では、キーボードの前の人。',
      '天井を見るのは作業ではない。私も確認した。何度も。',
      '書き取りである。時計は「チクタク」と言った。用紙が白い。',
      '窓まで遠足。二人一組になりなさい。先生は先生と組む。',
      'カレンダーがまだ五月である。留年とする。',
      '買い物メモを採点。出だしは良いが、パセリが唐突である。',
    ],
    hungry: [
      'お皿：0点。白紙で提出。/sidelings feed',
      '昼休みに購買が空である。由々しき事態。/sidelings feed',
      '紅茶、同じ葉で五杯目。不合格。/sidelings feed',
      '空腹の教師は採点が辛い。警告しておく。/sidelings feed',
      'パイが出れば、端数は切り上げる。/sidelings feed',
      '今の腹の音は私ではない。後ろの席である。/sidelings feed',
    ],
    risen: [
      '欠席理由：死亡。届けは本にはさんである。授業を続ける。',
      '墓に「RIP」とあった。点が三つ足りない。寝てはいられない。',
    ],
    special: [
      '消灯。ただし先生の目は例外とする。校則にそう書いた。',
      '廊下を飛んではならない。自分に反省文を書かせる。',
    ],
    encore: [
      '先生の背後でカンニング？私に背後はない。出しなさい。',
      '二回転、優。三回転目は、目立ちたいだけである。減点。',
    ],
  },
  pt: {
    hello: [
      'Bom dia. Prova surpresa. Matéria: o código de ontem.',
      'Presença: sim. Caderno: não. Sente-se. Cinco, e olhe lá.',
      'Chiclete no lixo. Celular na mesa. Bom dia.',
    ],
    done: [
      '46 observações. A primeira é "hum". As outras explicam.',
      'Acabou? O sinal toca é para mim. Agora, a correção.',
      'Trabalho entregue. Bela margem. Do conteúdo, falamos depois.',
    ],
    error: [
      'Erro? Fale mais alto, para a turma toda rir junto.',
      'Art. 1º: vermelho é a minha cor. Art. 2º: quero de volta.',
      '{Inteligente, mas preguiçoso|Inteligente, mas preguiçosa|Tem capacidade, falta esforço}. Repito desde fevereiro.',
    ],
    pet: [
      'Cafuné 1: torto. Cafuné 2: melhor. Cafuné 19: nada consta.',
      'Agradar a professora não muda a nota. Mas continue.',
      'Puxa-saquismo. Vai anotação na agenda. Positiva, que pena.',
    ],
    sleep: [
      'Fecho os olhos. Ouço tudo. Inclusive quem cola do colega.',
      'Agora, atividade em silêncio. Enquanto isso, eu... zzz.',
    ],
    idle: [
      'Nota do silêncio: oito. No final ele enrola um pouco.',
      'Carta de amor do vizinho: faltam 61 vírgulas. O amor passa.',
      'Ninguém se oferece? Então vem quem está no teclado.',
      'Olhar para o teto não é trabalho. Já testei. Muitas vezes.',
      'Ditado. O relógio diz: tique, taque. E a sua folha, vazia.',
      'Excursão até a janela. Em duplas. Eu vou comigo mesma.',
      'O calendário ainda está em maio. Vai repetir de ano.',
      'Lista de compras: começa bem, mas a salsinha foge do tema.',
    ],
    hungry: [
      'A tigela: zero. Entregue em branco. /sidelings feed.',
      'Recreio longo e cantina vazia. Um absurdo. /sidelings feed.',
      'Chá, quinto uso do saquinho: reprovado. /sidelings feed.',
      'Quem não come corrige com mais rigor. /sidelings feed.',
      'Por uma torta de maçã, arredondo a nota. /sidelings feed.',
      'Esse ronco não fui eu. Foi o fundão. /sidelings feed.',
    ],
    risen: [
      'Falta justificada: óbito. O atestado está no livro.',
      'No meu túmulo, "RIP". Sem os pontos. Tive que levantar.',
    ],
    special: [
      'Hora de dormir, luz apagada. Meus olhos têm dispensa.',
      'É proibido voar no corredor. Já me dei uma advertência.',
    ],
    encore: [
      'Colar pelas minhas costas? Não tenho costas. Passe a cola.',
      'Duas voltas: nota dez. A terceira: exibição. Menos dois.',
    ],
  },
}

/** An examiner who numbers and grades the whole world, the furniture included. A compliment costs it half a point and a night's sleep. */
export const PERSONALITY: Personality = {
  hello: [
    'You are late. I have already put it in the register.',
    'Good morning, class. Yes, you are the class. Sit up.',
    '4 notes on the coat. 11 on how it was hung.',
    "Form: creased. Content: you. I'll allow it.",
  ],
  done: [
    'First reading, for pleasure. Second reading, for the list.',
    'Finished? Stay in your seat. Nobody has been dismissed.',
    "Remark 212, and I'm still on the title.",
    'Grade: C. The C came out crooked. I marked that down too.',
  ],
  error: [
    'A stack trace. Read it aloud, please. From the top.',
    'Task 1: read the first line. Task 2: all of it.',
    "Unexpected token on page 1. I've expected it since page 0.",
    '2 out of 10. One for the line number, one for the nerve.',
  ],
  pet: [
    'Left wing: 7 strokes. Right wing: 4. Explain the gap.',
    'Pressure: good. Structure: weak. Resubmit in a minute.',
    "Note 3: I'm purring. Note 4: owls don't. Strike note 3.",
    'Did I say stop? Hand back where I can feel it.',
  ],
  hungry: [
    'Where is the pie? Show your working. /sidelings feed.',
    "I've proofread the menu. It's short. /sidelings feed.",
    'Moths: 3 sighted, 0 reached. Mark: F. /sidelings feed.',
  ],
  sleep: [
    'Zzz... remark 900... sheep 12 jumped before sheep 11...',
    "Lights out at 9:00. It was 9:02. I've written to the lamp.",
    'Dream 1: derivative. Dream 2: the sequel. Zzz...',
    'Inside of my eyelids: 6 out of 10. The light is poor.',
  ],
  kind: [
    "Half a point for getting up today. Don't frame it.",
    'I looked for a flaw in your laugh. Page 2 is still blank.',
    'You: 6.5. I gave the sunset a 6. It was repetitive.',
    "Pen down. Ten minutes' break. That was not a suggestion.",
    "I've marked worse days. This one gets a small tick.",
  ],
  poke: [
    "Time's up. Please turn your blank page over.",
    'I am waiting. I can wait all day. It is your own time.',
    '4 minutes above one key. Neat hovering. Wrong bird.',
    'Question 1 is still waiting. It has taken up knitting.',
    'I marked your blinking. Even tempo, not much plot.',
    'No whispering at the back. Yes, the potted plant, row 3.',
  ],
  roast: [
    'Your desk: 31 objects, no thesis.',
    "Nine tabs, all 'Untitled'. I took a point off each.",
    'That hair: 3 out of 10. The parting wanders off the topic.',
    '3 out of 10 on your own code. You asked who wrote it.',
    'Posture: a comma. And a badly placed one.',
    'Your plan has 9 steps. Eight of them are coffee.',
    'Your jumper gets a 4. The moths had remarks as well.',
  ],
  topics: {
    tests: ['Tests! At last, somebody else is marking papers.', "A test. Books away. Eyes off your neighbour's branch."],
    bug: ['Who put that bug there? Nobody goes home until I know.', 'A fine bug. Clear hand, neat margins. Wrong from line 1.'],
    login: ['Username: 5 out of 10. Password: hidden. Full marks.', 'No password, no entry. A note from home will not do.'],
    database: ["Column 3 is out of line. I've spoken to 2 and 4.", 'NULL in row 8. At least somebody admits it.'],
    design: ['1 pixel too far left. I felt it from the branch.', 'This blue gets a 6. The other blue gets a letter home.'],
    refactor: ['Same essay, new paragraphs. I was not born yesterday.', '14 things renamed. One of them twice. I do read these.'],
    release: ['Version 2.0? I still have 88 remarks on the 1.', "Changelog, line 4: a comma. Nobody leaves until it's in."],
    docs: ["Documentation! I've brought a ruler and 3 pens.", "Footnote 1 sends me to footnote 2. That one's on holiday."],
    rush: ['The more haste, the more red ink. I have a full bottle.', 'Haste: minus 2. Exclamation marks: minus 1 each.'],
    thanks: ["Filed under 'Praise'. Document 1. I had to buy the folder.", "You're welcome. Half a point. It stings less each time."],
    commit: ['Signed before I corrected it. We shall be having words.', 'Commit message: 4 words, 5 mistakes. I counted the dot.'],
    push: ['Handed in before I had finished marking. Bold of you.', 'That comma is on a server now. Strangers will see. Minus 3.'],
    install: ["Parts list: 812 items. I've read as far as the B's.", "Licence, clause 14. No footprints. Nobody's ever been here."],
    testsFailed: ['Somebody got here first with the red ink. Good hand.', 'Retake permitted. Bring a pencil and a reason.'],
    errorStreak: ["{count} errors. I've had to order a wider margin.", "Volume {count} of the series. The plot isn't moving on."],
    sameFile: ['{file}, reading no. {count}. No index yet.', '{file} again. See notes 1 to {count}.'],
    longTurn: ["{minutes} minutes. I've corrected the wallpaper. Twice.", "{minutes} minutes so far. I'm deducting them one by one."],
    lateNight: ['My office hours: now. Yours ended at sunset. Go home.', 'Night shift. Owl: 10 out of 10. Human: see me after sleep.'],
  },
}

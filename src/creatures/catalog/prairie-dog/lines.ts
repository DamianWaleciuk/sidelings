import type { Abouts } from '../../model/about'
import type { Lines } from '../../model/lines'
import type { Personality } from '../../model/personality'

export const ABOUT: Abouts = {
  en: {
    name: 'prairie dog',
    character: 'Takes the smallest thing for a turn of fate. Holds its breath, relishes every betrayal, and is not in the least put out when it was nothing.',
    hobby: 'watching soap operas',
    dishes: ['clover', 'root', 'sunflower', 'popcorn'],
  },
  pl: {
    name: 'piesek preriowy',
    character: 'W każdym drobiazgu widzi zwrot akcji. Zawiesza głos, smakuje każdą zdradę i wcale się nie zraża, gdy okazuje się, że to nic takiego.',
    hobby: 'oglądanie telenowel',
    dishes: ['koniczyna', 'korzonek', 'słonecznik', 'popcorn'],
  },
  de: {
    name: 'Präriehund',
    character: 'Hält jede Kleinigkeit für eine Wende des Schicksals. Macht Kunstpausen, genießt jeden Verrat und nimmt es gelassen, wenn gar nichts war.',
    hobby: 'Seifenopern schauen',
    dishes: ['Klee', 'Rübe', 'Sonnenblume', 'Popcorn'],
  },
  es: {
    name: 'perrito llanero',
    character: 'En cada detalle ve un giro del destino. Contiene el aliento, saborea cada traición y se queda tan ancho cuando resulta que no era nada.',
    hobby: 'ver telenovelas',
    dishes: ['trébol', 'raíz', 'girasol', 'palomitas'],
  },
  fr: {
    name: 'chien de prairie',
    character: "Voit un coup du sort dans le moindre détail. Retient son souffle, savoure chaque trahison et ne s'émeut guère quand ce n'était rien.",
    hobby: "regarder des feuilletons à l'eau de rose",
    dishes: ['trèfle', 'racine', 'tournesol', 'pop-corn'],
  },
  ja: {
    name: 'プレーリードッグ',
    character: 'どんな小さなことも運命の分かれ道だと思いこむ。息をのみ、裏切りを味わい、何でもなかったとわかっても平然としている。',
    hobby: '昼ドラの鑑賞',
    dishes: ['クローバー', '根っこ', 'ひまわり', 'ポップコーン'],
  },
  pt: {
    name: 'cão-da-pradaria',
    character: 'Em qualquer detalhe vê uma reviravolta do destino. Prende a respiração, saboreia cada traição e nem liga quando não era nada.',
    hobby: 'assistir novela',
    dishes: ['trevo', 'raiz', 'girassol', 'pipoca'],
  },
}

export const LINES: Lines = {
  en: {
    hello: ['Seven years they thought you lost... You were making tea.', "You must know the truth about your shoe... It's untied.", 'A figure from the past stood in the door... You. With toast.'],
    done: ['Was this the end? The music swelled... It was the fridge.', 'And they lived happily ever after... until the next prompt.', 'This was to be the last episode... There are 400 more.'],
    error: ['Line twelve has kept a secret... The error is its son.', 'The variable awoke and knew nothing... Not even its type.', 'The error returned after all these years... on another line.'],
    pet: ['That hand... I know it from somewhere. A minute ago.', "You're stroking the wrong twin... I'm an only child.", 'My heart stopped. The whole prairie hushed... Hiccups.'],
    sleep: ['He closed his eyes for ever... or for a quarter of an hour.', 'What happened next? Find out next time... after my nap.'],
    idle: [
      'You say nothing. I say nothing... Who has the remote?',
      'The keyboard knows too much... It has crumbs from Easter.',
      'I know everything... About the tab with the shoes, too.',
      'Nobody leaves until I know the truth... Who bought a fern?',
      'A call in the dead of night... Do I want a new boiler?',
      "The eyes in the portrait follow me... It's a mirror.",
      'The will is read aloud... To me he leaves the washing-up.',
      'Steps on the stairs. Closer, closer... We have no stairs.',
    ],
    hungry: [
      'Who took supper? All eyes turn... to me. /sidelings feed.',
      'The bowl is empty... My life was a lie. /sidelings feed.',
      'Lunch eloped at dawn... with my spoon. /sidelings feed.',
      'The seed confessed... it is the last one. /sidelings feed.',
      'Nobody dines at the manor... Me neither. /sidelings feed.',
      "Hoofbeats at midnight... It's my stomach. /sidelings feed.",
    ],
    risen: [
      "The widow lifts her veil... It's me. What a lovely funeral.",
      'He is alive! All this time he was hiding... in the popcorn.',
    ],
    special: [
      'He vanished without a trace... He did leave three holes.',
      'They searched to the left, to the right... I was in between.',
    ],
    encore: [
      'At last I know who wore that moustache... I did. It tickled.',
      'One button on the remote, and a bang... I wanted it quieter.',
    ],
  },
  pl: {
    hello: ['Szukali cię aż w Argentynie... A ty tylko po herbatę.', 'Muszę ci wyznać prawdę o twoim bucie... Rozwiązany.', 'W progu stanęła postać z przeszłości... Ty. Z kanapką.'],
    done: ['Czy to już koniec? Muzyka narasta... A nie, to lodówka.', 'I żyli długo i szczęśliwie... do następnego prompta.', 'To miał być ostatni odcinek... Zostało jeszcze czterysta.'],
    error: ['Linia dwunasta skrywa sekret... To ona jest matką błędu.', 'Zmienna ocknęła się i nic nie pamięta... Nawet typu.', 'Błąd wrócił po latach... Odmieniony. Z innym numerem linii.'],
    pet: ['Ta dłoń... Skądś ją znam. Sprzed minuty.', 'Głaszczesz niewłaściwego bliźniaka... Jestem jedynakiem.', 'Serce mi stanęło. Preria wstrzymała oddech... Czkawka.'],
    sleep: ['Zamknął oczy na zawsze... czyli tak na kwadrans.', 'Co było dalej? O tym w następnym odcinku... Po drzemce.'],
    idle: [
      'Ty milczysz. Ja milczę. Jedno z nas wie... gdzie jest pilot.',
      'Klawiatura wie za dużo... Ma okruszki jeszcze z Wigilii.',
      'Wiem o wszystkim... O tej zakładce z butami też.',
      'Doktor zdejmuje okulary i długo milczy... Szuka drugich.',
      'W środku nocy dzwoni telefon... Fotowoltaika.',
      'Oczy z portretu śledzą każdy mój ruch... A, to lustro.',
      'Notariusz czyta testament... Mnie przypadło zmywanie.',
      'Kroki na schodach. Coraz bliżej... Nie mamy schodów.',
    ],
    hungry: [
      'Kto zjadł obiad? Wszyscy patrzą... na mnie. /sidelings feed.',
      'Miska jest pusta... Żyłem w kłamstwie. /sidelings feed.',
      'Obiad uciekł o świcie... z moją łyżką. /sidelings feed.',
      'Ziarno wyznało mi... że jest ostatnie. /sidelings feed.',
      'W tym odcinku nikt nie je... To powtórka. /sidelings feed.',
      'Tętent koni o północy... To mój brzuch. /sidelings feed.',
    ],
    risen: [
      'Wdowa unosi czarny welon... To ja. Piękny miałem pogrzeb.',
      'On żyje! Przez cały ten czas ukrywał się... w popcornie.',
    ],
    special: [
      'Zniknął bez śladu... Zostały po nim tylko trzy dziury.',
      'Szukali go po lewej. Szukali po prawej... Był pośrodku.',
    ],
    encore: [
      'Wreszcie wiem, kto nosił te wąsy... Ja. Łaskotały.',
      'Jeden guzik na pilocie i wybuch... A chciałem tylko ściszyć.',
    ],
  },
  de: {
    hello: ['Man suchte dich bis nach Argentinien... Du warst Tee holen.', 'Du musst die Wahrheit erfahren... Dein Schuh ist offen.', 'In der Tür: ein Gesicht von früher... Du. Mit Käsebrot.'],
    done: ['Ist das das Ende? Die Musik schwillt an... Der Kühlschrank.', 'Wenn sie nicht gestorben sind... prompten sie noch heute.', 'Es sollte die letzte Folge sein... Es kommen noch 400.'],
    error: ['Zeile zwölf hütet ein Geheimnis... Der Fehler ist ihr Sohn.', 'Die Variable erwacht und weiß nichts... Nicht mal den Typ.', 'Der Fehler kehrt nach Jahren heim... mit neuer Zeilennummer.'],
    pet: ['Diese Hand... Ich kenne sie. Seit einer Minute.', 'Du streichelst den falschen Zwilling... Ich bin Einzelkind.', 'Mein Herz blieb stehen. Die Prärie schwieg... Schluckauf.'],
    sleep: ['Er schloss die Augen für immer... also ein Viertelstündchen.', 'Wie es weitergeht? Nächste Folge... nach dem Nickerchen.'],
    idle: [
      'Der Graf erbleicht am Kamin... Das WLAN ist weg.',
      'Die Tastatur weiß zu viel... Sie hat Krümel von Ostern.',
      'Ich weiß alles... Auch von dem Tab mit den Schuhen.',
      'Niemand verlässt das Schloss... Wem gehört dieser Farn?',
      'Mitten in der Nacht klingelt das Telefon... Eine Umfrage.',
      'Die Augen im Porträt folgen mir... Es ist der Spiegel.',
      'Das Testament wird verlesen... Ich erbe den Abwasch.',
      'Schritte auf der Treppe. Immer näher... Wir haben keine.',
    ],
    hungry: [
      'Wer stahl das Essen? Alle sehen... mich an. /sidelings feed.',
      'Der Napf ist leer... Alles war eine Lüge. /sidelings feed.',
      'Mein Essen brannte durch... mit dem Löffel. /sidelings feed.',
      'Das Korn gestand mir... es ist das letzte. /sidelings feed.',
      'Heute isst niemand... Eine Wiederholung. /sidelings feed.',
      'Hufschlag um Mitternacht... Mein Magen. /sidelings feed.',
    ],
    risen: [
      'Die Witwe hebt den Schleier... Ich bin es. Schöne Feier.',
      'Er lebt! Die ganze Zeit war er versteckt... im Popcorn.',
    ],
    special: [
      'Er verschwand spurlos... bis auf drei Löcher.',
      'Man suchte links, man suchte rechts... Er war dazwischen.',
    ],
    encore: [
      'Nun weiß ich, wer den Schnurrbart trug... Ich. Er kitzelte.',
      'Ein Knopfdruck, ein Knall... Dabei wollte ich es nur leiser.',
    ],
  },
  es: {
    hello: ['Te buscaron hasta en Caracas... Y era solo un café.', 'El patrón tiene una hija secreta... y tú, un hilo suelto.', 'Tras veinte años, alguien cruza la puerta... Con un yogur.'],
    done: ['¿Es este el final? Sube la música... Ah, es la nevera.', 'Y fueron felices y comieron perdices... hasta otro prompt.', 'Iba a ser el último capítulo... Quedan cuatrocientos.'],
    error: ['La línea doce guarda un secreto... El error es hijo suyo.', 'La variable despertó sin memoria... Olvidó hasta su tipo.', 'El error volvió, años después... Con otro número de línea.'],
    pet: ['Esa mano... La conozco. De hace un minuto.', 'Acaricias al gemelo equivocado... Soy hijo único.', 'Se me paró el corazón. Calló la pradera... Era hipo.'],
    sleep: ['Cerró los ojos para siempre... O sea, un cuarto de hora.', '¿Qué pasó después? En el próximo capítulo... Tras la siesta.'],
    idle: [
      'Fernanda, la impresora, me retira la palabra... Sin papel.',
      'El teclado sabe demasiado... Guarda migas de Nochebuena.',
      'Lo sé todo... También lo de esa pestaña con zapatillas.',
      'De aquí no sale nadie... ¿De quién es este helecho?',
      'Suena el teléfono de madrugada... Me ofrecen más gigas.',
      'Los ojos del retrato me siguen... Ah, es el espejo.',
      'Se lee el testamento... A mí me deja los platos por fregar.',
      'Pasos en la escalera. Más cerca... No tenemos escalera.',
    ],
    hungry: [
      '¿Y la cena? Todos se vuelven... hacia mí. /sidelings feed.',
      'El cuenco está vacío... Viví en un engaño. /sidelings feed.',
      'La cena se fugó al alba... con mi cuchara. /sidelings feed.',
      'Un grano me lo confesó... Era el último. /sidelings feed.',
      'Hoy nadie cena en la hacienda... Ni yo. /sidelings feed.',
      'Galope a medianoche... Es mi barriga. /sidelings feed.',
    ],
    risen: [
      'La viuda se levanta el velo... Soy yo. Qué bonito entierro.',
      '¡Está vivo! Todo este tiempo se ocultó... en las palomitas.',
    ],
    special: [
      'Desapareció sin dejar rastro... Bueno, tres agujeros.',
      'Lo buscaron a la izquierda, a la derecha... Estaba en medio.',
    ],
    encore: [
      'Ya sé quién llevaba aquel bigote... Yo. Hacía cosquillas.',
      'Un botón y todo estalló... Solo quería bajar el volumen.',
    ],
  },
  fr: {
    hello: ["Ciel, mon mari... Ah non, c'est toi. Entre, entre.", 'Vingt ans sans nouvelles... Il y avait du monde au café.', 'Il faut que tu saches la vérité... Ton lacet est défait.'],
    done: ["Est-ce la fin ? La musique monte... Ah, c'est le frigo.", "Et ils vécurent heureux... jusqu'au prochain prompt.", 'Ce devait être le dernier épisode... Il en reste 400.'],
    error: ["La ligne douze cache un secret... L'erreur est sa fille.", "La variable se réveille amnésique... Elle n'a plus de type.", "L'erreur revient, des années après... à une autre ligne."],
    pet: ['Cette main... Je la connais. Depuis une minute.', 'Tu caresses le mauvais jumeau... Je suis fils unique.', "Mon cœur s'arrête. La prairie se tait... Un hoquet."],
    sleep: ["Il ferma les yeux à jamais... enfin, un petit quart d'heure.", 'La suite ? Au prochain épisode... après la sieste.'],
    idle: [
      'Le notaire entre, livide... Il cherche le code du wifi.',
      'Le clavier en sait trop... Il garde des miettes de Noël.',
      "Je sais tout... Même pour l'onglet avec les chaussures.",
      "Personne ne sort d'ici... À qui est cette fougère ?",
      "Le téléphone sonne en pleine nuit... Pour l'isolation.",
      "Les yeux du portrait me suivent... Ah, c'est le miroir.",
      'On lit le testament... Il me lègue la vaisselle. Sale.',
      "Des pas dans l'escalier. Plus près... On est de plain-pied.",
    ],
    hungry: [
      'Qui a volé le dîner ? Tous fixent... moi. /sidelings feed.',
      'Bol vide... Ma vie était un mensonge. /sidelings feed.',
      "Le dîner s'est enfui... avec ma cuillère. /sidelings feed.",
      "La graine a avoué... C'est la dernière. /sidelings feed.",
      'Au manoir, nul ne dîne... Moi non plus. /sidelings feed.',
      "Un galop dans la nuit... C'est mon ventre. /sidelings feed.",
    ],
    risen: [
      "La veuve lève son voile... C'est moi. Bel enterrement.",
      'Il est vivant ! Caché tout ce temps... dans le pop-corn.',
    ],
    special: [
      'Il a disparu sans laisser de trace... sauf trois trous.',
      'On le cherche à gauche, à droite... Il était au milieu.',
    ],
    encore: [
      'Je sais enfin qui portait la moustache... Moi. Ça piquait.',
      'Un bouton, et tout explose... Je voulais juste moins fort.',
    ],
  },
  ja: {
    hello: ['二十年ぶりの再会…と思ったら、お茶をいれてただけ。', 'ずっと言えなかったことがある…靴ひも、ほどけてます。', '扉の前に立つ謎の影…あなたでした。寝ぐせつきの。'],
    done: ['これで終わりなのか。高まる音楽…冷蔵庫の音でした。', '二人は末永く幸せに暮らしました…次のプロンプトまで。', '今夜が最終回のはずだった…あと四百話あります。'],
    error: ['十二行目には秘密があった…エラーの母親です。', '目覚めた変数は、すべてを忘れていた…型までも。', 'あのエラーが帰ってきた…別人になって。行番号まで変えて。'],
    pet: ['この手…どこかで会った気がする。一分前です。', 'なでる相手を間違えている…双子の兄は、いません。', '心臓が止まった。草原が息をのむ…しゃっくりです。'],
    sleep: ['彼は永遠に目を閉じた…つまり、十五分ほど。', 'はたして、その先に何が。続きは次回…昼寝のあとで。'],
    idle: [
      '犯人は崖の上ですべてを語る…あの、崖はどちらですか。',
      'キーボードは知りすぎた…お正月のおせんべいの粉を。',
      'すべて知っている…靴の通販のタブのことも。',
      '真実がわかるまで誰も帰さない…このシダ、誰が買った？',
      '真夜中に鳴り響く電話・・・光回線のご案内でした。',
      '肖像画の目が、どこまでも追ってくる・・・鏡でした。',
      '遺言状が読み上げられる・・・私には皿洗いが遺された。',
      '階段を上る足音。近づいてくる・・・うちは平屋です。',
    ],
    hungry: [
      '夕食を盗んだのは誰だ…全員が私を見た。/sidelings feed',
      'お皿は空だった…私の人生は、嘘だったのか。/sidelings feed',
      '夕飯が夜明けに駆け落ち…スプーンと。/sidelings feed',
      'ひと粒の種が打ち明けた…自分が最後だと。/sidelings feed',
      '今夜、屋敷では誰も食べない…再放送です。/sidelings feed',
      '夜ふけに響くひづめの音…私のお腹です。/sidelings feed',
    ],
    risen: [
      '喪服の女がベールを上げる・・・私です。いいお葬式でした。',
      '彼は生きていた！ずっと隠れていたのだ・・・ポップコーンに。',
    ],
    special: [
      '男は跡形もなく消えた・・・穴を三つ残して。',
      '右を捜した。左も捜した・・・真ん中にいました。',
    ],
    encore: [
      'あの口ひげの男の正体は・・・私です。くすぐったかった。',
      'リモコンを押すと、大爆発・・・音を下げたかっただけです。',
    ],
  },
  pt: {
    hello: ['O Brasil inteiro te procurava... E era a fila do café.', 'Você precisa saber a verdade... O seu cadarço desamarrou.', 'Vinte anos depois, a porta se abre... É você, de chinelo.'],
    done: ['Será o fim? A música sobe... Ah, é a geladeira.', 'E viveram felizes para sempre... até o próximo prompt.', 'Era pra ser o último capítulo... Faltam quatrocentos.'],
    error: ['A linha doze esconde um segredo... O erro é filho dela.', 'A variável acordou sem memória... Esqueceu até o tipo.', 'O erro voltou depois de anos... Mudado. Em outra linha.'],
    pet: ['Essa mão... Eu conheço de algum lugar. De um minuto atrás.', 'O carinho é no gêmeo errado... Que nada, sou filho único.', 'Meu coração parou. A pradaria se calou... Era soluço.'],
    sleep: ['Fechou os olhos para sempre... ou seja, uns quinze minutos.', 'E depois? Não perca o próximo capítulo... Após o cochilo.'],
    idle: [
      'A vilã ri sozinha no alto da escada... Mandaram um meme.',
      'O teclado sabe demais... Tem farelo do Natal passado.',
      'Eu sei de tudo... Inclusive daquela aba com os sapatos.',
      'Ninguém sai daqui até eu saber... de quem é a samambaia.',
      'O telefone toca na madrugada... Era o telemarketing.',
      'Os olhos do retrato me seguem... Ah, é o espelho.',
      'Leem o testamento... Para mim ficou a louça. Suja.',
      'Passos na escada. Cada vez mais perto... A casa é térrea.',
    ],
    hungry: [
      'Quem jantou tudo? Todos olham... pra mim. /sidelings feed.',
      'A tigela está vazia... Vivi uma mentira. /sidelings feed.',
      'A janta fugiu de madrugada... com a colher. /sidelings feed.',
      'O grão me confessou... que era o último. /sidelings feed.',
      'Hoje ninguém janta na mansão... Nem eu. /sidelings feed.',
      'Cavalos à meia-noite... É a minha barriga. /sidelings feed.',
    ],
    risen: [
      'A viúva levanta o véu... Sou eu. Que enterro bonito.',
      'Ele está vivo! O tempo todo se escondeu... na pipoca.',
    ],
    special: [
      'Sumiu sem deixar rastro... Tá, deixou três buracos.',
      'Procuraram à esquerda, à direita... Ele estava no meio.',
    ],
    encore: [
      'Enfim sei quem usava aquele bigode... Eu. Fazia cócegas.',
      'Apertei um botão e tudo explodiu... Só queria baixar o som.',
    ],
  },
}

/** Narrates the work as a soap opera that never ends: suspense, a held breath, and then a fern. Content either way. */
export const PERSONALITY: Personality = {
  hello: [
    'A stranger rode into town... on a swivel chair. Welcome.',
    'Everyone froze as you walked in... You had let the cold in.',
    'A new season. The same cast, the same chair... A new mug.',
    'You came back for the inheritance... or for the charger.',
  ],
  done: [
    "The last word was spoken... It was 'bracket'.",
    'They rode off into the sunset... The cursor stayed behind.',
    'Everybody embraced. Nobody had looked... in the other tab.',
    'A single tear ran down the screen... Wipe it, would you?',
  ],
  error: [
    "The butler had a motive... He's a daemon. They all do.",
    'It was no accident. Somebody wrote it... by hand.',
    "The doctor lowers the chart... 'Unexpected token.'",
    'The trace names forty suspects... One has an alibi.',
  ],
  pet: [
    'Is it love, or a cruel scheme... Left a bit. Love.',
    'I swore never to trust a hand again... That was season two.',
    'Under this fur there is an old scar... No. It is jam.',
    "The hero trembles. Is it remorse... No, I'm ticklish.",
  ],
  hungry: [
    'The rich uncle came... with no snacks. /sidelings feed.',
    'I gave up clover for love... I was nine. /sidelings feed.',
    'A sealed letter. I tremble... A menu. /sidelings feed.',
  ],
  sleep: [
    'And then it was all a dream... Not yet. Give me a minute.',
    "He murmured one name in his sleep... 'Popcorn.'",
    'A deep sleep, from which nobody could wake him... A nap.',
    'To be continued... after breakfast.',
  ],
  kind: [
    "I know your secret... You're good at this.",
    'Nobody in the valley believed in you... I did, from my hole.',
    "In the finale, you get the horse... I've spoken to it.",
    'I would give you a kidney... bean. I have a whole tin.',
    'The doctor looks at you gravely... Go and stretch your legs.',
  ],
  poke: [
    "The lead has forgotten the line... Psst. It's 'Enter'.",
    'The mouse was abandoned... It raises the cable alone.',
    'The cursor blinks. It wants to tell us... where it is.',
    'A long pause. The whole audience leans in... One has crisps.',
    "You're hiding something... A sneeze. I can see it coming.",
    'The plant has wilted. One of us had a motive... Water it.',
  ],
  roast: [
    'Nobody suspected the desk... of having a surface.',
    'Your plan has a twist nobody saw coming... You included.',
    "You said you'd be brief... The child actor has a beard now.",
    'The room fell silent at your entrance... It was the socks.',
    'Your love letter changed nothing... They could not read it.',
    'Your inbox hides a dark secret... Nine hundred, unread.',
    'You have a double who does the dishes... Or so we hope.',
  ],
  topics: {
    tests: [
      'The witness is sworn in... and asserts that true is true.',
      'The test results are in... Nobody dares open the log.',
    ],
    bug: [
      'The culprit was in the house all along... In utils.',
      "It can't be. Those eyes, that chin... You wrote it in May.",
    ],
    login: [
      "'I am not who you think I am'... Then click 'Sign up'.",
      'The password is the name of a lost love... and one digit.',
    ],
    database: [
      'Two tables, kept apart for years... Tonight, a JOIN.',
      'The orphan at the gate has a birthmark... A foreign key.',
    ],
    design: [
      'A whole episode about a margin... I miss the shipwreck.',
      'One is blue. The other is also blue... That was the scene.',
    ],
    refactor: [
      'A new name, the same actor... The family says nothing.',
      'After a lifetime together, they part... Into two files.',
    ],
    release: [
      'Live, before the entire nation... Six users. One is me.',
      'If anyone objects to this union, speak now... QA stands up.',
    ],
    docs: [
      'The old diary tells everything... up to version two.',
      "Chapter one, 'Getting started'... The author fled in three.",
    ],
    rush: [
      'Ten seconds on the clock... and now, the weather.',
      'A dash through the airport, flowers in hand... Wrong day.',
    ],
    thanks: [
      'At last, those words... I had practised a face. This one.',
      'Do not thank me. I did it for love... and for popcorn.',
    ],
    commit: [
      "'Fix', it says. Fix what... The widow will not discuss it.",
      "There is no way back now... There is. It's git. Pity.",
    ],
    push: [
      'The train pulls out. A hand at the window... A branch.',
      'The letter is sent. No power on earth can stop it... A typo.',
    ],
    install: [
      'A cousin from the country, with one bag... and 800 cousins.',
      'The new lodger is charming... Last updated nine years ago.',
    ],
    testsFailed: [
      'The jury is back. Nobody meets your eye... It is red.',
      "It fell down the stairs, and whispered... 'Works locally.'",
    ],
    errorStreak: [
      'Twist number {count}... I have cancelled my evening.',
      '{count} in a row... The writers got a pay rise.',
    ],
    sameFile: [
      '{file} again... You swore it was over.',
      '{file}, {count} times... Is it the money?',
    ],
    longTurn: [
      '{minutes} minutes in a lift. Their eyes meet... Wrong floor.',
      'A kiss, {minutes} minutes long... The microphone fell in.',
    ],
    lateNight: [
      'Midnight. A light in the east wing... You. Go to bed.',
      'Only repeats at this hour... You end up tired. I saw it.',
    ],
  },
}

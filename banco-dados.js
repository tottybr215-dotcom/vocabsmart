// banco-dados.js — Acervo completo de textos, diálogos, dicionário, teste de nível, exercícios e aulas

const ADMIN_EMAIL = "sostenesfarias04@gmail.com";

const LEVEL_TEST_QUESTIONS = [
  {
    q: "1. Complete: 'Hello! My name ____ Lucas and I ____ from Brazil.'",
    options: ["is / am", "am / is", "are / is", "is / are"],
    answer: "is / am",
    level: "A1"
  },
  {
    q: "2. Qual palavra tem o som da vogal como no alfabeto em inglês (/oʊ/) por causa do E final?",
    options: ["hope", "hop", "not", "hot"],
    answer: "hope",
    level: "A1"
  },
  {
    q: "3. Complete: 'She ____ to work by bus every morning.'",
    options: ["goes", "go", "going", "is go"],
    answer: "goes",
    level: "A1"
  },
  {
    q: "4. Choose the correct negative sentence in the past:",
    options: ["They didn't watch the movie yesterday.", "They didn't watched the movie yesterday.", "They no watched the movie yesterday.", "They wasn't watch the movie yesterday."],
    answer: "They didn't watch the movie yesterday.",
    level: "A2"
  },
  {
    q: "5. Complete: 'How ____ water do you drink per day?'",
    options: ["much", "many", "few", "several"],
    answer: "much",
    level: "A2"
  },
  {
    q: "6. Complete: 'If it rains tomorrow, we ____ stay at home.'",
    options: ["will", "would", "did", "have"],
    answer: "will",
    level: "B1"
  },
  {
    q: "7. Complete: 'I have lived in this city ____ five years.'",
    options: ["for", "since", "during", "from"],
    answer: "for",
    level: "B1"
  },
  {
    q: "8. Choose the best meaning for 'reliable':",
    options: ["Someone or something you can trust", "Someone who arrives late", "Something very expensive", "A temporary problem"],
    answer: "Someone or something you can trust",
    level: "B2"
  },
  {
    q: "9. Complete: 'By the time we arrived at the station, the train ____.'",
    options: ["had already left", "has already left", "already leaves", "was already leave"],
    answer: "had already left",
    level: "B2"
  },
  {
    q: "10. Complete: 'Not only ____ the project on time, but she also reduced costs.'",
    options: ["did she finish", "she finished", "she did finish", "finished she"],
    answer: "did she finish",
    level: "B2"
  }
];

const QUICK_DICTIONARY = {
  "hello": { pt: "olá", ipa: "/həˈloʊ/", emoji: "👋", exEn: "Hello! How are you today?", exPt: "Olá! Como você está hoje?" },
  "morning": { pt: "manhã", ipa: "/ˈmɔːrnɪŋ/", emoji: "🌅", exEn: "I drink coffee every morning.", exPt: "Eu tomo café todas as manhãs." },
  "coffee": { pt: "café", ipa: "/ˈkɔːfi/", emoji: "☕", exEn: "Would you like a cup of coffee?", exPt: "Você gostaria de uma xícara de café?" },
  "water": { pt: "água", ipa: "/ˈwɔːtər/", emoji: "💧", exEn: "Please drink plenty of water.", exPt: "Por favor, beba bastante água." },
  "book": { pt: "livro", ipa: "/bʊk/", emoji: "📖", exEn: "I am reading an interesting book.", exPt: "Estou lendo um livro interessante." },
  "learn": { pt: "aprender", ipa: "/lɜːrn/", emoji: "🧠", exEn: "We learn new words every day.", exPt: "Nós aprendemos palavras novas todos os dias." },
  "english": { pt: "inglês", ipa: "/ˈɪŋɡlɪʃ/", emoji: "🇺🇸", exEn: "Practicing English daily builds confidence.", exPt: "Praticar inglês diariamente cria confiança." },
  "hope": { pt: "esperança / esperar", ipa: "/hoʊp/", emoji: "🌟", exEn: "I hope you have a wonderful day.", exPt: "Espero que você tenha um dia maravilhoso." },
  "hop": { pt: "pular / saltitar", ipa: "/hɒp/", emoji: "🐇", exEn: "The rabbit can hop over the small rock.", exPt: "O coelho consegue pular sobre a pedra pequena." },
  "home": { pt: "casa / lar", ipa: "/hoʊm/", emoji: "🏠", exEn: "I usually get home at six o'clock.", exPt: "Eu geralmente chego em casa às seis horas." },
  "work": { pt: "trabalho / trabalhar", ipa: "/wɜːrk/", emoji: "💼", exEn: "She enjoys her work at the hospital.", exPt: "Ela gosta do trabalho dela no hospital." },
  "time": { pt: "tempo / hora", ipa: "/taɪm/", emoji: "⏰", exEn: "What time does the meeting start?", exPt: "Que horas a reunião começa?" },
  "friend": { pt: "amigo(a)", ipa: "/frend/", emoji: "🤝", exEn: "My best friend lives near my house.", exPt: "Meu melhor amigo mora perto da minha casa." },
  "family": { pt: "família", ipa: "/ˈfæməli/", emoji: "👨‍👩‍👧‍👦", exEn: "We have dinner together as a family.", exPt: "Nós jantamos juntos em família." },
  "travel": { pt: "viajar / viagem", ipa: "/ˈtrævəl/", emoji: "✈️", exEn: "I love to travel to new places.", exPt: "Eu amo viajar para lugares novos." },
  "food": { pt: "comida / alimento", ipa: "/fuːd/", emoji: "🍽️", exEn: "Brazilian food is delicious and colorful.", exPt: "A comida brasileira é deliciosa e colorida." },
  "music": { pt: "música", ipa: "/ˈmjuːzɪk/", emoji: "🎵", exEn: "Listening to music helps me relax.", exPt: "Ouvir música me ajuda a relaxar." },
  "study": { pt: "estudar / estudo", ipa: "/ˈstʌdi/", emoji: "📚", exEn: "I study English for twenty minutes every night.", exPt: "Eu estudo inglês por vinte minutos toda noite." },
  "happy": { pt: "feliz", ipa: "/ˈhæpi/", emoji: "😊", exEn: "They are very happy with the results.", exPt: "Eles estão muito felizes com os resultados." },
  "today": { pt: "hoje", ipa: "/təˈdeɪ/", emoji: "📅", exEn: "Today is a great day to practice.", exPt: "Hoje é um ótimo dia para praticar." },
  "tomorrow": { pt: "amanhã", ipa: "/təˈmɒroʊ/", emoji: "⏭️", exEn: "We will travel tomorrow morning.", exPt: "Nós vamos viajar amanhã de manhã." },
  "yesterday": { pt: "ontem", ipa: "/ˈjestərdeɪ/", emoji: "⏮️", exEn: "Yesterday I watched a great movie.", exPt: "Ontem eu assisti a um ótimo filme." },
  "phone": { pt: "telefone", ipa: "/foʊn/", emoji: "📱", exEn: "My phone battery is almost full.", exPt: "A bateria do meu telefone está quase cheia." },
  "name": { pt: "nome", ipa: "/neɪm/", emoji: "🪪", exEn: "Please write your full name here.", exPt: "Por favor, escreva seu nome completo aqui." },
  "make": { pt: "fazer / criar", ipa: "/meɪk/", emoji: "🛠️", exEn: "Let's make dinner together tonight.", exPt: "Vamos fazer o jantar juntos hoje à noite." },
  "take": { pt: "pegar / levar", ipa: "/teɪk/", emoji: "🤲", exEn: "Don't forget to take your umbrella.", exPt: "Não se esqueça de levar seu guarda-chuva." },
  "like": { pt: "gostar / como", ipa: "/laɪk/", emoji: "👍", exEn: "I like learning languages online.", exPt: "Eu gosto de aprender idiomas online." },
  "nice": { pt: "legal / agradável", ipa: "/naɪs/", emoji: "✨", exEn: "It is very nice to meet you.", exPt: "É muito agradável conhecer você." },
  "close": { pt: "fechar / perto", ipa: "/kloʊz/", emoji: "🚪", exEn: "Please close the door gently.", exPt: "Por favor, feche a porta devagar." },
  "note": { pt: "nota / recado", ipa: "/noʊt/", emoji: "📝", exEn: "She left a short note on the table.", exPt: "Ela deixou um pequeno recado na mesa." },
  "cute": { pt: "fofo / bonitinho", ipa: "/kjuːt/", emoji: "🐶", exEn: "That little puppy is so cute!", exPt: "Aquele cachorrinho é tão fofo!" }
};

const DIALOGUE_THEMES = [
  { cat: "Cafeteria & Restaurante", level: "Iniciante", age: "Adultos e Dia a Dia", place: "coffee shop", itemA: "an iced latte", itemB: "a blueberry muffin", price: "seven dollars", extra: "cinnamon on top" },
  { cat: "Aeroporto & Viagens", level: "Intermediário", age: "Profissional e Viagens", place: "boarding gate", itemA: "my passport", itemB: "a window seat", price: "twenty dollars", extra: "carry-on bag" },
  { cat: "Hotel & Hospedagem", level: "Iniciante", age: "Profissional e Viagens", place: "front desk", itemA: "a room reservation", itemB: "the Wi-Fi password", price: "ninety dollars", extra: "breakfast included" },
  { cat: "Supermercado & Compras", level: "Iniciante", age: "Adultos e Dia a Dia", place: "grocery store", itemA: "fresh apples", itemB: "organic milk", price: "twelve dollars", extra: "reusable bag" },
  { cat: "Trabalho & Reuniões", level: "Intermediário", age: "Profissional e Viagens", place: "meeting room", itemA: "the weekly report", itemB: "the project schedule", price: "fifty dollars", extra: "client feedback" },
  { cat: "Saúde & Farmácia", level: "Intermediário", age: "Adultos e Dia a Dia", place: "pharmacy", itemA: "vitamin C", itemB: "headache medicine", price: "fifteen dollars", extra: "twice a day" },
  { cat: "Escola & Estudos", level: "Iniciante", age: "Jovens e Iniciantes", place: "library", itemA: "an English dictionary", itemB: "my notebook", price: "ten dollars", extra: "pronunciation guide" },
  { cat: "Transporte & Direções", level: "Iniciante", age: "Adultos e Dia a Dia", place: "subway station", itemA: "a metro card", itemB: "the city map", price: "five dollars", extra: "central avenue" },
  { cat: "Tecnologia & Suporte", level: "Intermediário", age: "Profissional e Viagens", place: "tech store", itemA: "a USB cable", itemB: "wireless headphones", price: "forty dollars", extra: "two-year warranty" },
  { cat: "Família & Rotina em Casa", level: "Iniciante", age: "Jovens e Iniciantes", place: "kitchen", itemA: "orange juice", itemB: "toasted bread", price: "eight dollars", extra: "morning walk" }
];

function buildFourHundredDialogues() {
  const speakersPairs = [
    ["Alex", "Maya"], ["Lucas", "Sarah"], ["Daniel", "Emma"], ["Pedro", "Chloe"],
    ["Mateus", "Olivia"], ["Rafael", "Sophia"], ["Carlos", "Hannah"], ["Bruno", "Grace"]
  ];
  const openings = [
    "Good morning! Welcome to the",
    "Excuse me, I just arrived at the",
    "Hi there! Can you help me here at the",
    "Hello! I am looking for something at the"
  ];
  const closings = [
    "Thank you so much for your help today!",
    "That sounds great, I really appreciate it.",
    "Perfect! Have a wonderful rest of your day.",
    "Awesome, see you next time!"
  ];
  const list = [];
  for (let i = 0; i < 400; i++) {
    const theme = DIALOGUE_THEMES[i % DIALOGUE_THEMES.length];
    const [spA, spB] = speakersPairs[i % speakersPairs.length];
    const open = openings[i % openings.length];
    const close = closings[(i + 1) % closings.length];
    const variant = Math.floor(i / DIALOGUE_THEMES.length) + 1;
    const text = [
      `${spA}: ${open} ${theme.place}.`,
      `${spB}: Hello ${spA}! How can I assist you today?`,
      `${spA}: I need ${theme.itemA} and also ${theme.itemB}, please.`,
      `${spB}: Sure! Would you like ${theme.extra} as well?`,
      `${spA}: Yes, please. How much is the total?`,
      `${spB}: It comes to ${theme.price} altogether.`,
      `${spA}: Here you go. ${close}`
    ].join("\n");
    list.push({
      id: `dlg_${i + 1}`,
      title: `${theme.cat} — Diálogo #${variant}`,
      cat: theme.cat,
      level: theme.level,
      age: theme.age,
      text
    });
  }
  return list;
}

const ALL_TEXTS = buildFourHundredDialogues();

function buildUniqueReadingTexts() {
  const subjects = [
    "Learning English every day", "A quiet morning walk", "Cooking a healthy dinner",
    "Planning a weekend trip", "Reading before going to sleep", "Working on a creative project",
    "Talking with a good friend", "Visiting a local museum", "Practicing clear pronunciation",
    "Organizing my daily schedule"
  ];
  const details = [
    "helps me feel more confident when speaking with people around the world.",
    "gives me energy and keeps my mind focused for the rest of the afternoon.",
    "is one of my favorite habits because it brings peace and joy to my home.",
    "teaches me how small steps every week create big results over time.",
    "makes communication easier, faster, and much more enjoyable in real life."
  ];
  const extras = [
    "I always write down new words and listen carefully to the vowel sounds.",
    "When a word ends with a silent E, the first vowel says its alphabet name.",
    "Practice makes progress, so I repeat each sentence out loud with clarity.",
    "Even ten minutes of focused reading can improve vocabulary and fluency.",
    "I hope to travel soon and use everything I have learned in real conversations."
  ];
  const out = [];
  for (let i = 0; i < 300; i++) {
    const s = subjects[i % subjects.length];
    const d = details[Math.floor(i / 10) % details.length];
    const e = extras[Math.floor(i / 50) % extras.length];
    out.push({
      id: `read_${i + 1}`,
      label: `Texto #${i + 1} · ${s}`,
      text: `${s} ${d} ${e}`
    });
  }
  return out;
}

const GRADE_PRESETS = buildUniqueReadingTexts();

const BLANK_TEMPLATES = [
  { sentence: "I ____ you have a wonderful day today.", answer: "hope", options: ["hope", "hop", "not", "cap"], hint: "Com E final, o O tem som /oʊ/ (esperar/esperança)." },
  { sentence: "The little rabbit can ____ over the small stone.", answer: "hop", options: ["hop", "hope", "note", "robe"], hint: "Sem E final, o O tem som curto /ɒ/ (pular)." },
  { sentence: "My sister ____ a great doctor at the city hospital.", answer: "is", options: ["is", "am", "are", "be"], hint: "She + verb to be = is." },
  { sentence: "I ____ thirty-five years old and I live in Brazil.", answer: "am", options: ["am", "have", "is", "are"], hint: "Em inglês usamos verb to be (I am) para falar a idade." },
  { sentence: "They ____ very happy with their English progress.", answer: "are", options: ["are", "is", "am", "was"], hint: "They + verb to be = are." },
  { sentence: "Please write your full ____ on the first line.", answer: "name", options: ["name", "nam", "not", "cut"], hint: "Com E final mudo, o A soa /eɪ/." },
  { sentence: "She left a short ____ on the kitchen table.", answer: "note", options: ["note", "not", "tub", "bit"], hint: "Com E final, o O soa /oʊ/ (recado/nota)." },
  { sentence: "We ____ coffee and bread every morning at seven.", answer: "have", options: ["have", "has", "is", "am"], hint: "We + have." }
];

const BUILD_TEMPLATES = [
  { pt: "Eu espero que você tenha um bom dia.", words: ["I", "hope", "you", "have", "a", "good", "day"] },
  { pt: "Ela é uma estudante muito dedicada.", words: ["She", "is", "a", "very", "dedicated", "student"] },
  { pt: "Nós estamos aprendendo palavras novas hoje.", words: ["We", "are", "learning", "new", "words", "today"] },
  { pt: "Meu amigo mora perto da minha casa.", words: ["My", "friend", "lives", "near", "my", "home"] },
  { pt: "Eu gosto de estudar inglês todas as manhãs.", words: ["I", "like", "to", "study", "English", "every", "morning"] }
];

const GRAMMAR_LESSONS = {
  aula1: [
    "Aula um. Palavras com E mudo no final, contra palavras sem E no final.",
    "Compare hop, que se fala róp, com hope, que se fala rôup. Em hop, o O é curto, ó. Em hope, o E do final é mudo, não se fala, e o O fala o nome dele no alfabeto, ôu.",
    "Compare cap, que se fala kép, com cape, que se fala kêip. Cap tem A curto, é. Cape tem E mudo no final, então o A fala êi.",
    "Compare bit, que se fala bít, com bite, que se fala báit. Bit tem I curto, í. Bite tem E mudo, então o I fala ái.",
    "Compare cut, que se fala cât, com cute, que se fala kiút. Cut tem U curto, â. Cute tem E mudo, então o U fala iú.",
    "Resumo das vogais no alfabeto: A fala êi, E fala i, I fala ái, O fala ôu, U fala iú."
  ],
  aula2: [
    "Aula dois. Palavras curtas sem E no final ficam com som curto.",
    "Hop, que se fala róp, pular. Cat, que se fala két, gato. Sit, que se fala sít, sentar. Hot, que se fala rót, quente. Run, que se fala rân, correr. Book, que se fala bûk, livro.",
    "Terminações comuns: teacher, que se fala títcher, professor. Doctor, que se fala dóctor, médico. Going, que se fala gôuin, indo. Working, que se fala uôrquin, trabalhando. Worked, que se fala uôrkt, trabalhou. Played, que se fala plêid, jogou."
  ],
  aula3: [
    "Aula três. O verbo to be, que significa ser ou estar.",
    "I am, que se fala ái ém, eu sou, eu estou. You are, que se fala iú ár, você é, você está. He is, que se fala rí íz, ele é, ele está. She is, que se fala chí íz, ela é, ela está. It is, que se fala ít íz, ele é, ela é, para coisa. We are, que se fala uí ár, nós somos, nós estamos. They are, que se fala dhêi ár, eles são, eles estão.",
    "Negativa: I am not tired, que se fala ái ém nót táierd, eu não estou cansado. He is not a teacher, que se fala rí íz nót a títcher, ele não é professor. They are not at home, que se fala dhêi ár nót ét rôm, eles não estão em casa.",
    "Pergunta: Am I late, que se fala ém ái lêit, eu estou atrasado? Are you Brazilian, que se fala ár iú brazílian, você é brasileiro? Is she a doctor, que se fala íz chí a dóctor, ela é médica?"
  ]
};

const TOBE_SENTENCES = [
  { en: "I am a student.", pt: "Eu sou um estudante. (Afirmativa)" },
  { en: "You are my best friend.", pt: "Você é meu melhor amigo. (Afirmativa)" },
  { en: "He is at work right now.", pt: "Ele está no trabalho agora. (Afirmativa)" },
  { en: "She is a very good teacher.", pt: "Ela é uma ótima professora. (Afirmativa)" },
  { en: "It is a sunny morning today.", pt: "Está uma manhã ensolarada hoje. (Afirmativa)" },
  { en: "We are ready to learn English.", pt: "Nós estamos prontos para aprender inglês. (Afirmativa)" },
  { en: "They are from Brazil.", pt: "Eles são do Brasil. (Afirmativa)" },
  { en: "I am not tired today.", pt: "Eu não estou cansado hoje. (Negativa)" },
  { en: "She is not at home now.", pt: "Ela não está em casa agora. (Negativa)" },
  { en: "Are you ready for the test?", pt: "Você está pronto para o teste? (Interrogativa)" }
];

const ENGLISH_ALPHABET_DATA = [
  { letter: "A", speak: "A", ipa: "/eɪ/", pt: "ei", example: "apple (/ˈæpəl/) · name (/neɪm/)" },
  { letter: "B", speak: "B", ipa: "/biː/", pt: "bi", example: "book (/bʊk/) · blue (/bluː/)" },
  { letter: "C", speak: "C", ipa: "/siː/", pt: "ci", example: "cat (/kæt/) · city (/ˈsɪti/)" },
  { letter: "D", speak: "D", ipa: "/diː/", pt: "di", example: "day (/deɪ/) · door (/dɔːr/)" },
  { letter: "E", speak: "E", ipa: "/iː/", pt: "i", example: "eat (/iːt/) · see (/siː/)" },
  { letter: "F", speak: "F", ipa: "/ef/", pt: "éf", example: "fish (/fɪʃ/) · fine (/faɪn/)" },
  { letter: "G", speak: "G", ipa: "/dʒiː/", pt: "dji", example: "go (/ɡoʊ/) · game (/ɡeɪm/)" },
  { letter: "H", speak: "H", ipa: "/eɪtʃ/", pt: "eitch", example: "home (/hoʊm/) · hop (/hɒp/)" },
  { letter: "I", speak: "I", ipa: "/aɪ/", pt: "ai", example: "ice (/aɪs/) · time (/taɪm/)" },
  { letter: "J", speak: "J", ipa: "/dʒeɪ/", pt: "djei", example: "job (/dʒɒb/) · June (/dʒuːn/)" },
  { letter: "K", speak: "K", ipa: "/keɪ/", pt: "kei", example: "key (/kiː/) · kind (/kaɪnd/)" },
  { letter: "L", speak: "L", ipa: "/el/", pt: "él", example: "like (/laɪk/) · late (/leɪt/)" },
  { letter: "M", speak: "M", ipa: "/em/", pt: "ém", example: "make (/meɪk/) · music (/ˈmjuːzɪk/)" },
  { letter: "N", speak: "N", ipa: "/en/", pt: "én", example: "name (/neɪm/) · note (/noʊt/)" },
  { letter: "O", speak: "O", ipa: "/oʊ/", pt: "ou", example: "open (/ˈoʊpən/) · hope (/hoʊp/)" },
  { letter: "P", speak: "P", ipa: "/piː/", pt: "pi", example: "pen (/pen/) · phone (/foʊn/)" },
  { letter: "Q", speak: "Q", ipa: "/kjuː/", pt: "kiu", example: "queen (/kwiːn/) · quick (/kwɪk/)" },
  { letter: "R", speak: "R", ipa: "/ɑːr/", pt: "ar", example: "run (/rʌn/) · robe (/roʊb/)" },
  { letter: "S", speak: "S", ipa: "/es/", pt: "és", example: "sun (/sʌn/) · sit (/sɪt/)" },
  { letter: "T", speak: "T", ipa: "/tiː/", pt: "ti", example: "time (/taɪm/) · tape (/teɪp/)" },
  { letter: "U", speak: "U", ipa: "/juː/", pt: "iu", example: "use (/juːz/) · cute (/kjuːt/)" },
  { letter: "V", speak: "V", ipa: "/viː/", pt: "vi", example: "very (/ˈveri/) · voice (/vɔɪs/)" },
  { letter: "W", speak: "W", ipa: "/ˈdʌbəl.juː/", pt: "dâbliu", example: "water (/ˈwɔːtər/) · work (/wɜːrk/)" },
  { letter: "X", speak: "X", ipa: "/eks/", pt: "éks", example: "box (/bɒks/) · six (/sɪks/)" },
  { letter: "Y", speak: "Y", ipa: "/waɪ/", pt: "uai", example: "yes (/jes/) · my (/maɪ/)" },
  { letter: "Z", speak: "Z", ipa: "/ziː/", pt: "zi", example: "zero (/ˈzɪəroʊ/) · zoo (/zuː/)" }
];

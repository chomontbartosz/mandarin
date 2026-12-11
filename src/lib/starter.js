// Starter content (plan §13): 3 lessons × 10 HSK 1 words + 3 hand-segmented texts.
// Text segments: [hanzi, pinyin, gloss] or [punctuation]. Textbook pinyin (不/一 sandhi marked).

export const STARTER_LESSONS = [
  { id: 's1', title: 'Hello', zh: '你好', text: 't1',
    words: ['你|nǐ', '我|wǒ', '他|tā', '她|tā', '好|hǎo', '是|shì', '叫|jiào', '什么|shén me', '名字|míng zi', '谢谢|xiè xie'] },
  { id: 's2', title: 'Family', zh: '家', text: 't2',
    words: ['爸爸|bà ba', '妈妈|mā ma', '女儿|nǚ ér', '儿子|ér zi', '家|jiā', '有|yǒu', '几|jǐ', '个|gè', '岁|suì', '和|hé'] },
  { id: 's3', title: 'Food & drink', zh: '吃喝', text: 't3',
    words: ['吃|chī', '喝|hē', '水|shuǐ', '茶|chá', '米饭|mǐ fàn', '菜|cài', '想|xiǎng', '喜欢|xǐ huan', '很|hěn', '不|bù'] },
];

const W = ['王明', 'Wáng Míng', 'Wang Ming (name)'];
const A = ['安娜', 'Ān nà', 'Anna (name)'];
const L = ['李老师', 'Lǐ lǎo shī', 'Teacher Li'];
const s = {
  ni: ['你', 'nǐ', 'you'], wo: ['我', 'wǒ', 'I; me'], ta: ['他', 'tā', 'he; him'], taF: ['她', 'tā', 'she; her'],
  shi: ['是', 'shì', 'to be'], jiao: ['叫', 'jiào', 'to be called'], de: ['的', 'de', "('s) possessive particle"],
  ne: ['呢', 'ne', 'particle: "and …?"'], ma: ['吗', 'ma', 'question particle'], hen: ['很', 'hěn', 'very'],
  he: ['和', 'hé', 'and'], sui: ['岁', 'suì', 'years old'], xiang: ['想', 'xiǎng', 'would like; to want'],
  chi: ['吃', 'chī', 'to eat'], he1: ['喝', 'hē', 'to drink'], cai: ['菜', 'cài', 'dishes; food'],
};
const P = (x) => [x];

export const TEXTS = {
  t1: {
    lesson: 's1', title: 'Meeting a friend', zh: '认识朋友',
    lines: [
      { who: W, seg: [['你好', 'nǐ hǎo', 'hello'], P('！'), s.wo, s.jiao, W, P('。'), s.ni, s.jiao, ['什么', 'shén me', 'what'], ['名字', 'míng zi', 'name'], P('？')], en: "Hello! I'm Wang Ming. What's your name?" },
      { who: A, seg: [['你好', 'nǐ hǎo', 'hello'], P('！'), s.wo, s.jiao, A, P('。')], en: "Hello! I'm Anna." },
      { who: W, seg: [s.taF, s.shi, ['谁', 'shéi', 'who'], P('？')], en: 'Who is she?' },
      { who: A, seg: [s.taF, s.shi, s.wo, s.de, ['老师', 'lǎo shī', 'teacher'], P('。'), s.taF, s.hen, ['好', 'hǎo', 'good; nice'], P('。')], en: 'She is my teacher. She is very nice.' },
      { who: W, seg: [s.ta, s.ne, P('？')], en: 'And him?' },
      { who: A, seg: [s.ta, s.shi, s.wo, s.de, ['朋友', 'péng you', 'friend'], P('，'), s.ta, s.jiao, ['大卫', 'Dà wèi', 'David (name)'], P('。')], en: 'He is my friend, his name is David.' },
      { who: W, seg: [['谢谢', 'xiè xie', 'thank you'], P('！')], en: 'Thank you!' },
      { who: A, seg: [['不客气', 'bú kè qi', "you're welcome"], P('。')], en: "You're welcome." },
    ],
    quiz: [
      { q: "What is the boy's name?", options: ['Wang Ming', 'David', 'Anna'], a: 0, line: 1 },
      { q: 'Who is she?', options: ["Anna's teacher", "Anna's friend", "Anna's mother"], a: 0, line: 4 },
      { q: "What is the friend's name?", options: ['David', 'Wang Ming', 'Li Yue'], a: 0, line: 6 },
    ],
  },
  t2: {
    lesson: 's2', title: "Teacher Li's family", zh: '李老师的家',
    lines: [
      { who: W, seg: [['李', 'Lǐ', 'Li (surname)'], ['老师', 'lǎo shī', 'teacher'], P('，'), ['这', 'zhè', 'this'], s.shi, s.ni, s.de, ['家', 'jiā', 'home; family'], s.ma, P('？')], en: 'Teacher Li, is this your home?' },
      { who: L, seg: [s.shi, P('。'), s.wo, ['有', 'yǒu', 'to have'], ['一', 'yí', 'one'], ['个', 'gè', '(measure word)'], ['儿子', 'ér zi', 'son'], s.he, ['一', 'yí', 'one'], ['个', 'gè', '(measure word)'], ['女儿', 'nǚ ér', 'daughter'], P('。')], en: 'Yes. I have a son and a daughter.' },
      { who: W, seg: [['儿子', 'ér zi', 'son'], ['几', 'jǐ', 'how many'], s.sui, P('？')], en: 'How old is your son?' },
      { who: L, seg: [s.ta, ['八', 'bā', 'eight'], s.sui, P('，'), ['女儿', 'nǚ ér', 'daughter'], ['五', 'wǔ', 'five'], s.sui, P('。')], en: 'He is eight, my daughter is five.' },
      { who: W, seg: [s.ni, ['爸爸', 'bà ba', 'dad'], ['妈妈', 'mā ma', 'mom'], s.ne, P('？')], en: 'And your mom and dad?' },
      { who: L, seg: [['他们', 'tā men', 'they'], ['在', 'zài', 'to be (in/at)'], ['北京', 'Běi jīng', 'Beijing'], P('。')], en: 'They are in Beijing.' },
    ],
    quiz: [
      { q: 'How many children does Teacher Li have?', options: ['Two', 'One', 'Three'], a: 0, line: 2 },
      { q: 'How old is the daughter?', options: ['5', '8', '10'], a: 0, line: 4 },
      { q: "Where are Teacher Li's parents?", options: ['Beijing', 'At home', 'In school'], a: 0, line: 6 },
    ],
  },
  t3: {
    lesson: 's3', title: 'What do you want to eat?', zh: '你想吃什么？',
    lines: [
      { who: W, seg: [A, P('，'), s.ni, s.xiang, s.chi, ['什么', 'shén me', 'what'], P('？')], en: 'Anna, what would you like to eat?' },
      { who: A, seg: [s.wo, s.xiang, s.chi, ['米饭', 'mǐ fàn', '(cooked) rice'], s.he, s.cai, P('。')], en: "I'd like rice and some dishes." },
      { who: W, seg: [s.ni, s.he1, ['茶', 'chá', 'tea'], s.ma, P('？')], en: 'Do you drink tea?' },
      { who: A, seg: [s.wo, ['不', 'bù', 'not'], s.he1, ['茶', 'chá', 'tea'], P('，'), s.wo, s.he1, ['水', 'shuǐ', 'water'], P('。')], en: "I don't drink tea, I drink water." },
      { who: W, seg: [s.wo, s.hen, ['喜欢', 'xǐ huan', 'to like'], ['中国', 'Zhōng guó', 'China'], s.cai, P('！')], en: 'I really like Chinese food!' },
    ],
    quiz: [
      { q: 'What does Anna want to eat?', options: ['Rice and dishes', 'Only rice', 'Noodles'], a: 0, line: 2 },
      { q: 'What does Anna drink?', options: ['Water', 'Tea', 'Coffee'], a: 0, line: 4 },
      { q: 'What does Wang Ming like?', options: ['Chinese food', 'Tea', 'Rice'], a: 0, line: 5 },
    ],
  },
};

/** Plain text of a line, e.g. for speech synthesis. */
export const lineText = (line) => line.seg.map((x) => x[0]).join('');

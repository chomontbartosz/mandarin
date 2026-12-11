// READ texts (koncepcja §6.7, §13): short stories with a twist, one per starter lesson.
// Lines are written as words separated by spaces; pinyin and glosses come from V below (textbook pinyin,
// 不/一 sandhi written as read). A word missing from V throws at load time (tests/texts.test.js catches it).
// After editing: npm run tts -- --force (regenerates the recordings of the lines).

const V = {
  // people
  王明: ['Wáng Míng', 'Wang Ming (name)'], 安娜: ['Ān nà', 'Anna (name)'], 大卫: ['Dà wèi', 'David (name)'],
  李老师: ['Lǐ lǎo shī', 'Teacher Li'], 服务员: ['fú wù yuán', 'waiter'],
  // lesson 1
  你: ['nǐ', 'you'], 我: ['wǒ', 'I; me'], 他: ['tā', 'he; him'], 她: ['tā', 'she; her'], 好: ['hǎo', 'good; well'],
  是: ['shì', 'to be'], 叫: ['jiào', 'to be called'], 什么: ['shén me', 'what'], 名字: ['míng zi', 'name'], 谢谢: ['xiè xie', 'thank you'],
  你好: ['nǐ hǎo', 'hello'], 你们: ['nǐ men', 'you (plural)'], 我们: ['wǒ men', 'we; us'], 你们好: ['nǐ men hǎo', 'hello (to several people)'],
  新: ['xīn', 'new'], 同学: ['tóng xué', 'classmate'], 吗: ['ma', 'question particle'], 不是: ['bú shì', 'is not'],
  学生: ['xué sheng', 'student'], 那: ['nà', 'then; in that case'], 呢: ['ne', 'particle: "and …?"'], 的: ['de', "('s) possessive particle"],
  朋友: ['péng you', 'friend'], 谁: ['shéi', 'who'], 老师: ['lǎo shī', 'teacher'], 老师好: ['lǎo shī hǎo', 'hello, teacher'],
  啊: ['à', 'oh! (surprise)'], 对不起: ['duì bu qǐ', 'sorry'], 没关系: ['méi guān xi', "it's OK; never mind"],
  认识: ['rèn shi', 'to meet; to know'], 很: ['hěn', 'very'], 高兴: ['gāo xìng', 'glad; happy'], 也: ['yě', 'also; too'],
  // lesson 2
  这: ['zhè', 'this'], 照片: ['zhào piàn', 'photo'], 家: ['jiā', 'home; family'], 这个: ['zhè ge', 'this (one)'],
  小: ['xiǎo', 'little; small'], 孩子: ['hái zi', 'child'], 儿子: ['ér zi', 'son'], 几: ['jǐ', 'how many'], 岁: ['suì', 'years old'],
  八: ['bā', 'eight'], 五: ['wǔ', 'five'], 可是: ['kě shì', 'but'], 爸爸: ['bà ba', 'dad'], 妈妈: ['mā ma', 'mom'],
  老: ['lǎo', 'old'], 哈哈: ['hā hā', 'haha'], 有: ['yǒu', 'to have'], 和: ['hé', 'and; with'], 女儿: ['nǚ ér', 'daughter'],
  一个: ['yí ge', 'one; a (measure word 个)'], 在: ['zài', 'to be (in/at)'], 北京: ['Běi jīng', 'Beijing'], 现在: ['xiàn zài', 'now'],
  // lesson 3
  饿: ['è', 'hungry'], 去: ['qù', 'to go'], 吃饭: ['chī fàn', 'to have a meal'], 吧: ['ba', "let's …; I suppose"],
  想: ['xiǎng', 'would like; to want'], 吃: ['chī', 'to eat'], 中国菜: ['Zhōng guó cài', 'Chinese food'], 米饭: ['mǐ fàn', '(cooked) rice'],
  两个: ['liǎng ge', 'two (measure word 个)'], 菜: ['cài', 'dishes; food'], 喝: ['hē', 'to drink'], 茶: ['chá', 'tea'],
  没有: ['méi yǒu', "don't have; there is no"], 水: ['shuǐ', 'water'], 好吃: ['hǎo chī', 'tasty'], 喜欢: ['xǐ huan', 'to like'],
  更: ['gèng', 'even more'], 真的: ['zhēn de', 'really'], 不: ['bù', 'not'],
};
const PUNCT = /^[，。！？、：…—]+$/;

/** '我 叫 安娜 。' → [['我','wǒ','I; me'], ['叫',…], ['安娜',…], ['。']] */
function seg(line) {
  return line.trim().split(/\s+/).map((t) => {
    if (PUNCT.test(t)) return [t];
    if (!V[t]) throw new Error(`texts.js: "${t}" is missing from V`);
    return [t, ...V[t]];
  });
}
const who = (h) => [h, ...V[h]];
const L = (speaker, zh, en) => ({ who: who(speaker), seg: seg(zh), en });

export const TEXTS = {
  t1: {
    lesson: 's1', title: 'The new classmate', zh: '新同学',
    lines: [
      L('王明', '你好 ！ 你 是 新 同学 吗 ？', 'Hi! Are you a new classmate?'),
      L('安娜', '你好 ！ 我 不是 学生 。', "Hi! I'm not a student."),
      L('王明', '那 你 叫 什么 名字 ？', "Then what's your name?"),
      L('安娜', '我 叫 安娜 。 你 呢 ？', "I'm Anna. And you?"),
      L('王明', '我 叫 王明 。 他 是 我 的 朋友 大卫 。 他 也 是 学生 。', "I'm Wang Ming. This is my friend David. He's a student too."),
      L('大卫', '王明 ， 她 是 谁 ？', 'Wang Ming, who is she?'),
      L('安娜', '我 是 你们 的 新 老师 。', "I'm your new teacher."),
      L('王明', '啊 ！ 老师好 ！ 对不起 ！', 'Oh! Hello, teacher! Sorry!'),
      L('安娜', '没关系 。 认识 你们 很 高兴 ！', "It's OK. Nice to meet you both!"),
    ],
    quiz: [
      { q: 'Is Anna a student?', options: ['No, she isn’t', 'Yes, a new one', 'We don’t know'], a: 0, line: 2 },
      { q: 'Who is David?', options: ['Wang Ming’s friend', 'The new teacher', 'Anna’s son'], a: 0, line: 5 },
      { q: 'Who is Anna?', options: ['The new teacher', 'A new classmate', 'David’s friend'], a: 0, line: 7 },
    ],
  },
  t2: {
    lesson: 's2', title: 'An old photo', zh: '老照片',
    lines: [
      L('王明', '李老师 ， 这 是 你 家 的 照片 吗 ？', 'Teacher Li, is this a photo of your family?'),
      L('李老师', '是 。 这 是 我 爸爸 和 妈妈 。', 'Yes. These are my dad and mom.'),
      L('王明', '这个 小 孩子 是 你 儿子 吗 ？ 他 几 岁 ？', 'Is this little child your son? How old is he?'),
      L('李老师', '他 八 岁 。 可是 他 不是 我 儿子 ！', "He's eight. But he's not my son!"),
      L('王明', '那 他 是 谁 ？', 'Then who is he?'),
      L('李老师', '他 是 我 爸爸 ！ 这 是 很 老 的 照片 。', "He's my dad! It's a very old photo."),
      L('王明', '哈哈 ！ 你 有 儿子 吗 ？', 'Haha! Do you have a son?'),
      L('李老师', '我 没有 儿子 ， 我 有 一个 女儿 。 她 五 岁 。', "I don't have a son, I have a daughter. She's five."),
      L('李老师', '现在 她 和 我 妈妈 在 北京 。', "Right now she's in Beijing with my mom."),
    ],
    quiz: [
      { q: 'How old is the child in the photo?', options: ['8', '5', '80'], a: 0, line: 4 },
      { q: 'Who is the child in the photo?', options: ['Teacher Li’s dad', 'Teacher Li’s son', 'Wang Ming'], a: 0, line: 6 },
      { q: 'Where is the daughter now?', options: ['In Beijing', 'At school', 'At home with Teacher Li'], a: 0, line: 9 },
    ],
  },
  t3: {
    lesson: 's3', title: 'No tea today', zh: '没有茶',
    lines: [
      L('王明', '安娜 ， 你 饿 吗 ？ 我们 去 吃饭 吧 ！', "Anna, are you hungry? Let's go and eat!"),
      L('安娜', '好 ！ 我 很 想 吃 中国菜 。', "Great! I'd really like Chinese food."),
      L('服务员', '你们好 ！ 你们 想 吃 什么 ？', 'Hello! What would you like to eat?'),
      L('王明', '我们 想 吃 米饭 和 两个 菜 。', "We'd like rice and two dishes."),
      L('服务员', '你们 喝 什么 ？', 'What would you like to drink?'),
      L('安娜', '我 想 喝 茶 。', "I'd like some tea."),
      L('服务员', '对不起 ， 我们 没有 茶 。', "Sorry, we don't have tea."),
      L('安娜', '没有 茶 ？ 那 我 喝 水 吧 。', "No tea? Then I'll have water."),
      L('安娜', '这个 菜 很 好吃 ！ 我 很 喜欢 。', 'This dish is delicious! I really like it.'),
      L('王明', '我 妈妈 的 菜 更 好吃 ！', "My mom's cooking is even better!"),
      L('安娜', '真的 吗 ？ 那 我 想 去 你 家 吃饭 ！', 'Really? Then I want to eat at your place!'),
    ],
    quiz: [
      { q: 'What do they order?', options: ['Rice and two dishes', 'Noodles', 'Only tea'], a: 0, line: 4 },
      { q: 'Why does Anna drink water?', options: ['There is no tea', 'She doesn’t like tea', 'Tea is too hot'], a: 0, line: 7 },
      { q: 'What does Anna want at the end?', options: ['To eat at Wang Ming’s home', 'More tea', 'To go home'], a: 0, line: 11 },
    ],
  },
};

/** Plain text of a line, e.g. for speech synthesis. */
export const lineText = (line) => line.seg.map((x) => x[0]).join('');

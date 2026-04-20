// 语文词库 Mock 数据
// 一年级上册

export interface ChineseWord {
  word: string          // 词语
  pinyin: string       // 拼音
  type: 'type1' | 'type2'  // 字词类型：type1(一类字/写字表/免费) type2(二类字/识字表/会员)
  grade: number        // 年级
  semester: 'up' | 'down'  // 学期
  unit: number         // 单元
}

// 一年级上册第1单元 - 一类字（写字表）免费
export const chineseWordsGrade1UpUnit1Type1: ChineseWord[] = [
  { word: '一二三四', pinyin: 'yī èr sān sì', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '五六七八', pinyin: 'wǔ liù qī bā', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '九十', pinyin: 'jiǔ shí', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '上下左右', pinyin: 'shàng xià zuǒ yòu', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '东南西北', pinyin: 'dōng nán xī běi', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '大小', pinyin: 'dà xiǎo', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '多少', pinyin: 'duō shǎo', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '人口', pinyin: 'rén kǒu', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '日月', pinyin: 'rì yuè', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '水火', pinyin: 'shuǐ huǒ', type: 'type1', grade: 1, semester: 'up', unit: 1 }
]

// 一年级上册第1单元 - 二类字（识字表）会员
export const chineseWordsGrade1UpUnit1Type2: ChineseWord[] = [
  { word: '天地', pinyin: 'tiān dì', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '上下', pinyin: 'shàng xià', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '大小', pinyin: 'dà xiǎo', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '多少', pinyin: 'duō shǎo', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '日月', pinyin: 'rì yuè', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '水火', pinyin: 'shuǐ huǒ', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '山石', pinyin: 'shān shí', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '田土', pinyin: 'tián tǔ', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '人口', pinyin: 'rén kǒu', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '手目', pinyin: 'shǒu mù', type: 'type2', grade: 1, semester: 'up', unit: 1 }
]

// 一年级上册第2单元 - 二类字（识字表）会员
export const chineseWordsGrade1UpUnit2Type2: ChineseWord[] = [
  { word: '春天', pinyin: 'chūn tiān', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '风声', pinyin: 'fēng shēng', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '雪花', pinyin: 'xuě huā', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '飞鸟', pinyin: 'fēi niǎo', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '虫子', pinyin: 'chóng zi', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '鱼儿', pinyin: 'yú er', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '花儿', pinyin: 'huā er', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '草儿', pinyin: 'cǎo er', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '树林', pinyin: 'shù lín', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '河边', pinyin: 'hé biān', type: 'type2', grade: 1, semester: 'up', unit: 2 }
]

// 一年级上册第3单元 - 二类字（识字表）会员
export const chineseWordsGrade1UpUnit3Type2: ChineseWord[] = [
  { word: '家人', pinyin: 'jiā rén', type: 'type2', grade: 1, semester: 'up', unit: 3 },
  { word: '父母', pinyin: 'fù mǔ', type: 'type2', grade: 1, semester: 'up', unit: 3 },
  { word: '儿女', pinyin: 'ér nǚ', type: 'type2', grade: 1, semester: 'up', unit: 3 },
  { word: '爷爷', pinyin: 'yé ye', type: 'type2', grade: 1, semester: 'up', unit: 3 },
  { word: '奶奶', pinyin: 'nǎi nai', type: 'type2', grade: 1, semester: 'up', unit: 3 },
  { word: '姑姑', pinyin: 'gū gu', type: 'type2', grade: 1, semester: 'up', unit: 3 },
  { word: '叔叔', pinyin: 'shū shu', type: 'type2', grade: 1, semester: 'up', unit: 3 },
  { word: '兄弟', pinyin: 'xiōng dì', type: 'type2', grade: 1, semester: 'up', unit: 3 },
  { word: '姐妹', pinyin: 'jiě mèi', type: 'type2', grade: 1, semester: 'up', unit: 3 },
  { word: '朋友', pinyin: 'péng you', type: 'type2', grade: 1, semester: 'up', unit: 3 }
]

// 一年级上册第4单元 - 二类字（识字表）会员
export const chineseWordsGrade1UpUnit4Type2: ChineseWord[] = [
  { word: '老师', pinyin: 'lǎo shī', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '同学', pinyin: 'tóng xué', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '教室', pinyin: 'jiào shì', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '书本', pinyin: 'shū běn', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '学习', pinyin: 'xué xí', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '认真', pinyin: 'rèn zhēn', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '仔细', pinyin: 'zǐ xì', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '积极', pinyin: 'jī jí', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '举手', pinyin: 'jǔ shǒu', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '回答', pinyin: 'huí dá', type: 'type2', grade: 1, semester: 'up', unit: 4 }
]

// 获取语文词语
export function getChineseWords(grade: number, semester: 'up' | 'down', unit: number, type: 'type1' | 'type2'): ChineseWord[] {
  if (grade === 1 && semester === 'up') {
    if (unit === 1 && type === 'type1') return chineseWordsGrade1UpUnit1Type1
    if (unit === 1 && type === 'type2') return chineseWordsGrade1UpUnit1Type2
    if (unit === 2 && type === 'type2') return chineseWordsGrade1UpUnit2Type2
    if (unit === 3 && type === 'type2') return chineseWordsGrade1UpUnit3Type2
    if (unit === 4 && type === 'type2') return chineseWordsGrade1UpUnit4Type2
  }

  // 其他年级和单元的词语可以在这里继续添加
  return []
}

// 语文词库 Mock 数据
// 人教版一年级上册 - 真实教材内容

export interface ChineseWord {
  word: string          // 词语
  pinyin: string       // 拼音
  type: 'type1' | 'type2'  // 字词类型：type1(一类字/写字表/免费) type2(二类字/识字表/会员)
  grade: number        // 年级
  semester: 'up' | 'down'  // 学期
  unit: number         // 单元
}

// ========================================
// 一年级上册 - 写字表（一类字）免费
// ========================================

// 第1单元写字表（10个字）
export const chineseWordsGrade1UpUnit1Type1: ChineseWord[] = [
  { word: '一', pinyin: 'yī', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '二', pinyin: 'èr', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '三', pinyin: 'sān', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '上', pinyin: 'shàng', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '口', pinyin: 'kǒu', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '目', pinyin: 'mù', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '耳', pinyin: 'ěr', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '手', pinyin: 'shǒu', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '日', pinyin: 'rì', type: 'type1', grade: 1, semester: 'up', unit: 1 },
  { word: '田', pinyin: 'tián', type: 'type1', grade: 1, semester: 'up', unit: 1 }
]

// 第2单元写字表（10个字）
export const chineseWordsGrade1UpUnit2Type1: ChineseWord[] = [
  { word: '十', pinyin: 'shí', type: 'type1', grade: 1, semester: 'up', unit: 2 },
  { word: '了', pinyin: 'le', type: 'type1', grade: 1, semester: 'up', unit: 2 },
  { word: '子', pinyin: 'zǐ', type: 'type1', grade: 1, semester: 'up', unit: 2 },
  { word: '人', pinyin: 'rén', type: 'type1', grade: 1, semester: 'up', unit: 2 },
  { word: '大', pinyin: 'dà', type: 'type1', grade: 1, semester: 'up', unit: 2 },
  { word: '月', pinyin: 'yuè', type: 'type1', grade: 1, semester: 'up', unit: 2 },
  { word: '水', pinyin: 'shuǐ', type: 'type1', grade: 1, semester: 'up', unit: 2 },
  { word: '火', pinyin: 'huǒ', type: 'type1', grade: 1, semester: 'up', unit: 2 },
  { word: '山', pinyin: 'shān', type: 'type1', grade: 1, semester: 'up', unit: 2 },
  { word: '石', pinyin: 'shí', type: 'type1', grade: 1, semester: 'up', unit: 2 }
]

// 第3单元写字表（2个字）
export const chineseWordsGrade1UpUnit3Type1: ChineseWord[] = [
  { word: '八', pinyin: 'bā', type: 'type1', grade: 1, semester: 'up', unit: 3 },
  { word: '刀', pinyin: 'dāo', type: 'type1', grade: 1, semester: 'up', unit: 3 }
]

// 第4单元写字表（2个字）
export const chineseWordsGrade1UpUnit4Type1: ChineseWord[] = [
  { word: '儿', pinyin: 'ér', type: 'type1', grade: 1, semester: 'up', unit: 4 },
  { word: '林', pinyin: 'lín', type: 'type1', grade: 1, semester: 'up', unit: 4 }
]

// ========================================
// 一年级上册 - 识字表（二类字）会员
// ========================================

// 第1单元识字表（20个字）
export const chineseWordsGrade1UpUnit1Type2: ChineseWord[] = [
  { word: '天', pinyin: 'tiān', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '地', pinyin: 'dì', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '人', pinyin: 'rén', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '你', pinyin: 'nǐ', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '我', pinyin: 'wǒ', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '他', pinyin: 'tā', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '一', pinyin: 'yī', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '二', pinyin: 'èr', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '三', pinyin: 'sān', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '四', pinyin: 'sì', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '五', pinyin: 'wǔ', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '上', pinyin: 'shàng', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '下', pinyin: 'xià', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '口', pinyin: 'kǒu', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '目', pinyin: 'mù', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '耳', pinyin: 'ěr', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '手', pinyin: 'shǒu', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '足', pinyin: 'zú', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '站', pinyin: 'zhàn', type: 'type2', grade: 1, semester: 'up', unit: 1 },
  { word: '坐', pinyin: 'zuò', type: 'type2', grade: 1, semester: 'up', unit: 1 }
]

// 第2单元识字表（17个字）
export const chineseWordsGrade1UpUnit2Type2: ChineseWord[] = [
  { word: '金', pinyin: 'jīn', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '木', pinyin: 'mù', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '水', pinyin: 'shuǐ', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '火', pinyin: 'huǒ', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '山', pinyin: 'shān', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '石', pinyin: 'shí', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '田', pinyin: 'tián', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '禾', pinyin: 'hé', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '对', pinyin: 'duì', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '云', pinyin: 'yún', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '雨', pinyin: 'yǔ', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '风', pinyin: 'fēng', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '花', pinyin: 'huā', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '鸟', pinyin: 'niǎo', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '虫', pinyin: 'chóng', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '六', pinyin: 'liù', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '七', pinyin: 'qī', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '八', pinyin: 'bā', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '九', pinyin: 'jiǔ', type: 'type2', grade: 1, semester: 'up', unit: 2 },
  { word: '十', pinyin: 'shí', type: 'type2', grade: 1, semester: 'up', unit: 2 }
]

// 第3单元识字表（2个字）
export const chineseWordsGrade1UpUnit3Type2: ChineseWord[] = [
  { word: '爸', pinyin: 'bà', type: 'type2', grade: 1, semester: 'up', unit: 3 },
  { word: '妈', pinyin: 'mā', type: 'type2', grade: 1, semester: 'up', unit: 3 }
]

// 第4单元识字表（8个字）
export const chineseWordsGrade1UpUnit4Type2: ChineseWord[] = [
  { word: '春', pinyin: 'chūn', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '夏', pinyin: 'xià', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '秋', pinyin: 'qiū', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '冬', pinyin: 'dōng', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '东', pinyin: 'dōng', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '南', pinyin: 'nán', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '西', pinyin: 'xī', type: 'type2', grade: 1, semester: 'up', unit: 4 },
  { word: '北', pinyin: 'běi', type: 'type2', grade: 1, semester: 'up', unit: 4 }
]

// 获取语文词语
export function getChineseWords(grade: number, semester: 'up' | 'down', unit: number, type: 'type1' | 'type2'): ChineseWord[] {
  if (grade === 1 && semester === 'up') {
    // 写字表（一类字）免费
    if (unit === 1 && type === 'type1') return chineseWordsGrade1UpUnit1Type1
    if (unit === 2 && type === 'type1') return chineseWordsGrade1UpUnit2Type1
    if (unit === 3 && type === 'type1') return chineseWordsGrade1UpUnit3Type1
    if (unit === 4 && type === 'type1') return chineseWordsGrade1UpUnit4Type1
    
    // 识字表（二类字）会员
    if (unit === 1 && type === 'type2') return chineseWordsGrade1UpUnit1Type2
    if (unit === 2 && type === 'type2') return chineseWordsGrade1UpUnit2Type2
    if (unit === 3 && type === 'type2') return chineseWordsGrade1UpUnit3Type2
    if (unit === 4 && type === 'type2') return chineseWordsGrade1UpUnit4Type2
  }

  // 其他年级和单元的词语可以在这里继续添加
  return []
}

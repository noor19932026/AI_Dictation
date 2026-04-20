// 英语词库 Mock 数据
// 三年级上册 - 人教PEP版

export interface EnglishWord {
  word: string          // 单词
  translation: string   // 中文翻译
  grade: number        // 年级
  version: 'pep' | 'waiyan' | 'bnu' | 'yilin'  // 教材版本
  unit: number         // 单元
  accent: 'us' | 'uk'  // 发音：us(美式) uk(英式)
}

// 三年级上册 Unit 1 - 人教PEP版
export const englishWordsGrade3Unit1: EnglishWord[] = [
  { word: 'hello', translation: '你好', grade: 3, version: 'pep', unit: 1, accent: 'us' },
  { word: 'hi', translation: '嗨', grade: 3, version: 'pep', unit: 1, accent: 'us' },
  { word: 'goodbye', translation: '再见', grade: 3, version: 'pep', unit: 1, accent: 'us' },
  { word: 'bye', translation: '拜拜', grade: 3, version: 'pep', unit: 1, accent: 'us' },
  { word: 'morning', translation: '早晨', grade: 3, version: 'pep', unit: 1, accent: 'us' },
  { word: 'afternoon', translation: '下午', grade: 3, version: 'pep', unit: 1, accent: 'us' },
  { word: 'evening', translation: '晚上', grade: 3, version: 'pep', unit: 1, accent: 'us' },
  { word: 'nice', translation: '好的', grade: 3, version: 'pep', unit: 1, accent: 'us' },
  { word: 'to', translation: '去，到', grade: 3, version: 'pep', unit: 1, accent: 'us' },
  { word: 'meet', translation: '遇见', grade: 3, version: 'pep', unit: 1, accent: 'us' }
]

// 三年级上册 Unit 2 - 人教PEP版
export const englishWordsGrade3Unit2: EnglishWord[] = [
  { word: 'red', translation: '红色', grade: 3, version: 'pep', unit: 2, accent: 'us' },
  { word: 'yellow', translation: '黄色', grade: 3, version: 'pep', unit: 2, accent: 'us' },
  { word: 'green', translation: '绿色', grade: 3, version: 'pep', unit: 2, accent: 'us' },
  { word: 'blue', translation: '蓝色', grade: 3, version: 'pep', unit: 2, accent: 'us' },
  { word: 'orange', translation: '橙色', grade: 3, version: 'pep', unit: 2, accent: 'us' },
  { word: 'white', translation: '白色', grade: 3, version: 'pep', unit: 2, accent: 'us' },
  { word: 'black', translation: '黑色', grade: 3, version: 'pep', unit: 2, accent: 'us' },
  { word: 'brown', translation: '棕色', grade: 3, version: 'pep', unit: 2, accent: 'us' },
  { word: 'color', translation: '颜色', grade: 3, version: 'pep', unit: 2, accent: 'us' },
  { word: 'OK', translation: '好的', grade: 3, version: 'pep', unit: 2, accent: 'us' }
]

// 三年级上册 Unit 3 - 人教PEP版
export const englishWordsGrade3Unit3: EnglishWord[] = [
  { word: 'eye', translation: '眼睛', grade: 3, version: 'pep', unit: 3, accent: 'us' },
  { word: 'ear', translation: '耳朵', grade: 3, version: 'pep', unit: 3, accent: 'us' },
  { word: 'nose', translation: '鼻子', grade: 3, version: 'pep', unit: 3, accent: 'us' },
  { word: 'mouth', translation: '嘴巴', grade: 3, version: 'pep', unit: 3, accent: 'us' },
  { word: 'hand', translation: '手', grade: 3, version: 'pep', unit: 3, accent: 'us' },
  { word: 'arm', translation: '手臂', grade: 3, version: 'pep', unit: 3, accent: 'us' },
  { word: 'leg', translation: '腿', grade: 3, version: 'pep', unit: 3, accent: 'us' },
  { word: 'foot', translation: '脚', grade: 3, version: 'pep', unit: 3, accent: 'us' },
  { word: 'head', translation: '头', grade: 3, version: 'pep', unit: 3, accent: 'us' },
  { word: 'body', translation: '身体', grade: 3, version: 'pep', unit: 3, accent: 'us' }
]

// 三年级上册 Unit 4 - 人教PEP版
export const englishWordsGrade3Unit4: EnglishWord[] = [
  { word: 'cat', translation: '猫', grade: 3, version: 'pep', unit: 4, accent: 'us' },
  { word: 'dog', translation: '狗', grade: 3, version: 'pep', unit: 4, accent: 'us' },
  { word: 'bird', translation: '鸟', grade: 3, version: 'pep', unit: 4, accent: 'us' },
  { word: 'pig', translation: '猪', grade: 3, version: 'pep', unit: 4, accent: 'us' },
  { word: 'duck', translation: '鸭子', grade: 3, version: 'pep', unit: 4, accent: 'us' },
  { word: 'rabbit', translation: '兔子', grade: 3, version: 'pep', unit: 4, accent: 'us' },
  { word: 'elephant', translation: '大象', grade: 3, version: 'pep', unit: 4, accent: 'us' },
  { word: 'monkey', translation: '猴子', grade: 3, version: 'pep', unit: 4, accent: 'us' },
  { word: 'panda', translation: '熊猫', grade: 3, version: 'pep', unit: 4, accent: 'us' },
  { word: 'tiger', translation: '老虎', grade: 3, version: 'pep', unit: 4, accent: 'us' }
]

// 获取英语单词
export function getEnglishWords(grade: number, version: string, unit: number): EnglishWord[] {
  if (grade === 3 && version === 'pep') {
    if (unit === 1) return englishWordsGrade3Unit1
    if (unit === 2) return englishWordsGrade3Unit2
    if (unit === 3) return englishWordsGrade3Unit3
    if (unit === 4) return englishWordsGrade3Unit4
  }

  // 其他年级和单元的单词可以在这里继续添加
  return []
}

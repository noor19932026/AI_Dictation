import { Injectable } from '@nestjs/common';

interface GetWordsParams {
  subject: string;
  grade: number;
  semester?: string;
  unit: number;
  version?: string;
  type?: string;
}

@Injectable()
export class DictationService {
  /**
   * 获取听写词单
   */
  getWords(params: GetWordsParams) {
    const { subject, grade, semester, unit, version, type } = params;

    if (subject === 'chinese') {
      return this.getChineseWords(grade, semester || 'up', unit, type || 'type2');
    } else if (subject === 'english') {
      return this.getEnglishWords(grade, version || 'pep', unit);
    }

    return [];
  }

  /**
   * 获取语文词单
   */
  private getChineseWords(
    grade: number,
    semester: string,
    unit: number,
    type: string,
  ) {
    // Mock 数据：一年级上册
    // type1 = 一类字（写字表）免费
    // type2 = 二类字（识字表）会员
    if (grade === 1 && semester === 'up') {
      // 一类字（写字表）免费
      if (unit === 1 && type === 'type1') {
        return [
          { word: '一二三四', pinyin: 'yī èr sān sì', type: 'type1' },
          { word: '五六七八', pinyin: 'wǔ liù qī bā', type: 'type1' },
          { word: '九十', pinyin: 'jiǔ shí', type: 'type1' },
          { word: '上下左右', pinyin: 'shàng xià zuǒ yòu', type: 'type1' },
          { word: '东南西北', pinyin: 'dōng nán xī běi', type: 'type1' },
          { word: '大小', pinyin: 'dà xiǎo', type: 'type1' },
          { word: '多少', pinyin: 'duō shǎo', type: 'type1' },
          { word: '人口', pinyin: 'rén kǒu', type: 'type1' },
          { word: '日月', pinyin: 'rì yuè', type: 'type1' },
          { word: '水火', pinyin: 'shuǐ huǒ', type: 'type1' },
        ];
      }
      // 二类字（识字表）会员
      if (unit === 1 && type === 'type2') {
        return [
          { word: '天地', pinyin: 'tiān dì', type: 'type2' },
          { word: '上下', pinyin: 'shàng xià', type: 'type2' },
          { word: '大小', pinyin: 'dà xiǎo', type: 'type2' },
          { word: '多少', pinyin: 'duō shǎo', type: 'type2' },
          { word: '日月', pinyin: 'rì yuè', type: 'type2' },
          { word: '水火', pinyin: 'shuǐ huǒ', type: 'type2' },
          { word: '山石', pinyin: 'shān shí', type: 'type2' },
          { word: '田土', pinyin: 'tián tǔ', type: 'type2' },
          { word: '人口', pinyin: 'rén kǒu', type: 'type2' },
          { word: '手目', pinyin: 'shǒu mù', type: 'type2' },
        ];
      }
      if (unit === 2 && type === 'type2') {
        return [
          { word: '春天', pinyin: 'chūn tiān', type: 'type2' },
          { word: '风声', pinyin: 'fēng shēng', type: 'type2' },
          { word: '雪花', pinyin: 'xuě huā', type: 'type2' },
          { word: '飞鸟', pinyin: 'fēi niǎo', type: 'type2' },
          { word: '虫子', pinyin: 'chóng zi', type: 'type2' },
          { word: '鱼儿', pinyin: 'yú er', type: 'type2' },
          { word: '花儿', pinyin: 'huā er', type: 'type2' },
          { word: '草儿', pinyin: 'cǎo er', type: 'type2' },
          { word: '树林', pinyin: 'shù lín', type: 'type2' },
          { word: '河边', pinyin: 'hé biān', type: 'type2' },
        ];
      }
      if (unit === 3 && type === 'type2') {
        return [
          { word: '家人', pinyin: 'jiā rén', type: 'type2' },
          { word: '父母', pinyin: 'fù mǔ', type: 'type2' },
          { word: '儿女', pinyin: 'ér nǚ', type: 'type2' },
          { word: '爷爷', pinyin: 'yé ye', type: 'type2' },
          { word: '奶奶', pinyin: 'nǎi nai', type: 'type2' },
          { word: '姑姑', pinyin: 'gū gu', type: 'type2' },
          { word: '叔叔', pinyin: 'shū shu', type: 'type2' },
          { word: '兄弟', pinyin: 'xiōng dì', type: 'type2' },
          { word: '姐妹', pinyin: 'jiě mèi', type: 'type2' },
          { word: '朋友', pinyin: 'péng you', type: 'type2' },
        ];
      }
      if (unit === 4 && type === 'type2') {
        return [
          { word: '老师', pinyin: 'lǎo shī', type: 'type2' },
          { word: '同学', pinyin: 'tóng xué', type: 'type2' },
          { word: '教室', pinyin: 'jiào shì', type: 'type2' },
          { word: '书本', pinyin: 'shū běn', type: 'type2' },
          { word: '学习', pinyin: 'xué xí', type: 'type2' },
          { word: '认真', pinyin: 'rèn zhēn', type: 'type2' },
          { word: '仔细', pinyin: 'zǐ xì', type: 'type2' },
          { word: '积极', pinyin: 'jī jí', type: 'type2' },
          { word: '举手', pinyin: 'jǔ shǒu', type: 'type2' },
          { word: '回答', pinyin: 'huí dá', type: 'type2' },
        ];
      }
    }

    // 其他年级返回空数组
    return [];
  }

  /**
   * 获取英语词单
   */
  private getEnglishWords(grade: number, version: string, unit: number) {
    // Mock 数据：三年级上册 - 人教PEP版
    if (grade === 3 && version === 'pep') {
      if (unit === 1) {
        return [
          { word: 'hello', translation: '你好', accent: 'us' },
          { word: 'hi', translation: '嗨', accent: 'us' },
          { word: 'goodbye', translation: '再见', accent: 'us' },
          { word: 'bye', translation: '拜拜', accent: 'us' },
          { word: 'morning', translation: '早晨', accent: 'us' },
          { word: 'afternoon', translation: '下午', accent: 'us' },
          { word: 'evening', translation: '晚上', accent: 'us' },
          { word: 'nice', translation: '好的', accent: 'us' },
          { word: 'to', translation: '去，到', accent: 'us' },
          { word: 'meet', translation: '遇见', accent: 'us' },
        ];
      }
      if (unit === 2) {
        return [
          { word: 'red', translation: '红色', accent: 'us' },
          { word: 'yellow', translation: '黄色', accent: 'us' },
          { word: 'green', translation: '绿色', accent: 'us' },
          { word: 'blue', translation: '蓝色', accent: 'us' },
          { word: 'orange', translation: '橙色', accent: 'us' },
          { word: 'white', translation: '白色', accent: 'us' },
          { word: 'black', translation: '黑色', accent: 'us' },
          { word: 'brown', translation: '棕色', accent: 'us' },
          { word: 'color', translation: '颜色', accent: 'us' },
          { word: 'OK', translation: '好的', accent: 'us' },
        ];
      }
      if (unit === 3) {
        return [
          { word: 'eye', translation: '眼睛', accent: 'us' },
          { word: 'ear', translation: '耳朵', accent: 'us' },
          { word: 'nose', translation: '鼻子', accent: 'us' },
          { word: 'mouth', translation: '嘴巴', accent: 'us' },
          { word: 'hand', translation: '手', accent: 'us' },
          { word: 'arm', translation: '手臂', accent: 'us' },
          { word: 'leg', translation: '腿', accent: 'us' },
          { word: 'foot', translation: '脚', accent: 'us' },
          { word: 'head', translation: '头', accent: 'us' },
          { word: 'body', translation: '身体', accent: 'us' },
        ];
      }
      if (unit === 4) {
        return [
          { word: 'cat', translation: '猫', accent: 'us' },
          { word: 'dog', translation: '狗', accent: 'us' },
          { word: 'bird', translation: '鸟', accent: 'us' },
          { word: 'pig', translation: '猪', accent: 'us' },
          { word: 'duck', translation: '鸭子', accent: 'us' },
          { word: 'rabbit', translation: '兔子', accent: 'us' },
          { word: 'elephant', translation: '大象', accent: 'us' },
          { word: 'monkey', translation: '猴子', accent: 'us' },
          { word: 'panda', translation: '熊猫', accent: 'us' },
          { word: 'tiger', translation: '老虎', accent: 'us' },
        ];
      }
    }

    // 其他年级返回空数组
    return [];
  }
}

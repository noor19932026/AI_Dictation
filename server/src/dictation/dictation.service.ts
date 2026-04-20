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
   * 人教版一年级上册 - 真实教材内容
   */
  private getChineseWords(
    grade: number,
    semester: string,
    unit: number,
    type: string,
  ) {
    // Mock 数据：一年级上册 - 人教版
    // type1 = 一类字（写字表）免费
    // type2 = 二类字（识字表）会员
    if (grade === 1 && semester === 'up') {
      
      // ========================================
      // 写字表（一类字）免费
      // ========================================
      
      // 第1单元写字表（10个字）
      if (unit === 1 && type === 'type1') {
        return [
          { word: '一', pinyin: 'yī', type: 'type1' },
          { word: '二', pinyin: 'èr', type: 'type1' },
          { word: '三', pinyin: 'sān', type: 'type1' },
          { word: '上', pinyin: 'shàng', type: 'type1' },
          { word: '口', pinyin: 'kǒu', type: 'type1' },
          { word: '目', pinyin: 'mù', type: 'type1' },
          { word: '耳', pinyin: 'ěr', type: 'type1' },
          { word: '手', pinyin: 'shǒu', type: 'type1' },
          { word: '日', pinyin: 'rì', type: 'type1' },
          { word: '田', pinyin: 'tián', type: 'type1' },
        ];
      }
      
      // 第2单元写字表（10个字）
      if (unit === 2 && type === 'type1') {
        return [
          { word: '十', pinyin: 'shí', type: 'type1' },
          { word: '了', pinyin: 'le', type: 'type1' },
          { word: '子', pinyin: 'zǐ', type: 'type1' },
          { word: '人', pinyin: 'rén', type: 'type1' },
          { word: '大', pinyin: 'dà', type: 'type1' },
          { word: '月', pinyin: 'yuè', type: 'type1' },
          { word: '水', pinyin: 'shuǐ', type: 'type1' },
          { word: '火', pinyin: 'huǒ', type: 'type1' },
          { word: '山', pinyin: 'shān', type: 'type1' },
          { word: '石', pinyin: 'shí', type: 'type1' },
        ];
      }
      
      // 第3单元写字表（2个字）
      if (unit === 3 && type === 'type1') {
        return [
          { word: '八', pinyin: 'bā', type: 'type1' },
          { word: '刀', pinyin: 'dāo', type: 'type1' },
        ];
      }
      
      // 第4单元写字表（2个字）
      if (unit === 4 && type === 'type1') {
        return [
          { word: '儿', pinyin: 'ér', type: 'type1' },
          { word: '林', pinyin: 'lín', type: 'type1' },
        ];
      }

      // ========================================
      // 识字表（二类字）会员
      // ========================================
      
      // 第1单元识字表（20个字）
      if (unit === 1 && type === 'type2') {
        return [
          { word: '天', pinyin: 'tiān', type: 'type2' },
          { word: '地', pinyin: 'dì', type: 'type2' },
          { word: '人', pinyin: 'rén', type: 'type2' },
          { word: '你', pinyin: 'nǐ', type: 'type2' },
          { word: '我', pinyin: 'wǒ', type: 'type2' },
          { word: '他', pinyin: 'tā', type: 'type2' },
          { word: '一', pinyin: 'yī', type: 'type2' },
          { word: '二', pinyin: 'èr', type: 'type2' },
          { word: '三', pinyin: 'sān', type: 'type2' },
          { word: '四', pinyin: 'sì', type: 'type2' },
          { word: '五', pinyin: 'wǔ', type: 'type2' },
          { word: '上', pinyin: 'shàng', type: 'type2' },
          { word: '下', pinyin: 'xià', type: 'type2' },
          { word: '口', pinyin: 'kǒu', type: 'type2' },
          { word: '目', pinyin: 'mù', type: 'type2' },
          { word: '耳', pinyin: 'ěr', type: 'type2' },
          { word: '手', pinyin: 'shǒu', type: 'type2' },
          { word: '足', pinyin: 'zú', type: 'type2' },
          { word: '站', pinyin: 'zhàn', type: 'type2' },
          { word: '坐', pinyin: 'zuò', type: 'type2' },
        ];
      }
      
      // 第2单元识字表（20个字）
      if (unit === 2 && type === 'type2') {
        return [
          { word: '金', pinyin: 'jīn', type: 'type2' },
          { word: '木', pinyin: 'mù', type: 'type2' },
          { word: '水', pinyin: 'shuǐ', type: 'type2' },
          { word: '火', pinyin: 'huǒ', type: 'type2' },
          { word: '山', pinyin: 'shān', type: 'type2' },
          { word: '石', pinyin: 'shí', type: 'type2' },
          { word: '田', pinyin: 'tián', type: 'type2' },
          { word: '禾', pinyin: 'hé', type: 'type2' },
          { word: '对', pinyin: 'duì', type: 'type2' },
          { word: '云', pinyin: 'yún', type: 'type2' },
          { word: '雨', pinyin: 'yǔ', type: 'type2' },
          { word: '风', pinyin: 'fēng', type: 'type2' },
          { word: '花', pinyin: 'huā', type: 'type2' },
          { word: '鸟', pinyin: 'niǎo', type: 'type2' },
          { word: '虫', pinyin: 'chóng', type: 'type2' },
          { word: '六', pinyin: 'liù', type: 'type2' },
          { word: '七', pinyin: 'qī', type: 'type2' },
          { word: '八', pinyin: 'bā', type: 'type2' },
          { word: '九', pinyin: 'jiǔ', type: 'type2' },
          { word: '十', pinyin: 'shí', type: 'type2' },
        ];
      }
      
      // 第3单元识字表（2个字）
      if (unit === 3 && type === 'type2') {
        return [
          { word: '爸', pinyin: 'bà', type: 'type2' },
          { word: '妈', pinyin: 'mā', type: 'type2' },
        ];
      }
      
      // 第4单元识字表（8个字）
      if (unit === 4 && type === 'type2') {
        return [
          { word: '春', pinyin: 'chūn', type: 'type2' },
          { word: '夏', pinyin: 'xià', type: 'type2' },
          { word: '秋', pinyin: 'qiū', type: 'type2' },
          { word: '冬', pinyin: 'dōng', type: 'type2' },
          { word: '东', pinyin: 'dōng', type: 'type2' },
          { word: '南', pinyin: 'nán', type: 'type2' },
          { word: '西', pinyin: 'xī', type: 'type2' },
          { word: '北', pinyin: 'běi', type: 'type2' },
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

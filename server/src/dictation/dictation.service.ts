import { Injectable } from '@nestjs/common';

interface GetWordsParams {
  subject: string;
  grade: number;
  semester?: string;
  unit?: number;
  units?: number[];
  version?: string;
  type?: string;
  count?: number;
}

@Injectable()
export class DictationService {
  /**
   * 获取听写词单
   */
  getWords(params: GetWordsParams) {
    const { subject, grade, semester, unit, units, version, type, count } = params;

    // 兼容旧版：如果有 unit 参数，转换为 units 数组
    const unitNumbers = units || (unit ? [unit] : [1]);

    if (subject === 'chinese') {
      return this.getChineseWords(grade, semester || 'up', unitNumbers, type || 'type2', count);
    } else if (subject === 'english') {
      return this.getEnglishWords(grade, version || 'pep', unitNumbers, count);
    }

    return [];
  }

  /**
   * 随机抽取指定数量的词语
   */
  private randomPick<T>(array: T[], count?: number): T[] {
    if (!count || count >= array.length) {
      return array;
    }

    // Fisher-Yates 洗牌算法
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled.slice(0, count);
  }

  /**
   * 获取语文词单
   * 人教版一年级上册 - 真实教材内容
   */
  private getChineseWords(
    grade: number,
    semester: string,
    units: number[],
    type: string,
    count?: number,
  ) {
    // Mock 数据：一年级上册 - 人教版
    // type1 = 一类字（写字表）免费
    // type2 = 二类字（识字表）会员
    if (grade === 1 && semester === 'up') {
      // 收集所有单元的词语
      let allWords: Array<{ word: string; pinyin: string; type: string }> = [];

      // ========================================
      // 写字表（一类字）免费
      // ========================================

      // 第1单元写字表（10个字 → 组词）
      if (units.includes(1) && type === 'type1') {
        allWords.push(
          { word: '一个', pinyin: 'yī gè', type: 'type1' },
          { word: '两个', pinyin: 'liǎng gè', type: 'type1' },
          { word: '三个', pinyin: 'sān gè', type: 'type1' },
          { word: '山上', pinyin: 'shān shàng', type: 'type1' },
          { word: '人口', pinyin: 'rén kǒu', type: 'type1' },
          { word: '目光', pinyin: 'mù guāng', type: 'type1' },
          { word: '耳朵', pinyin: 'ěr duo', type: 'type1' },
          { word: '双手', pinyin: 'shuāng shǒu', type: 'type1' },
          { word: '日月', pinyin: 'rì yuè', type: 'type1' },
          { word: '田地', pinyin: 'tián dì', type: 'type1' },
        );
      }

      // 第2单元写字表（10个字 → 组词）
      if (units.includes(2) && type === 'type1') {
        allWords.push(
          { word: '十个', pinyin: 'shí gè', type: 'type1' },
          { word: '来了', pinyin: 'lái le', type: 'type1' },
          { word: '儿子', pinyin: 'ér zi', type: 'type1' },
          { word: '大人', pinyin: 'dà rén', type: 'type1' },
          { word: '大小', pinyin: 'dà xiǎo', type: 'type1' },
          { word: '月亮', pinyin: 'yuè liang', type: 'type1' },
          { word: '水火', pinyin: 'shuǐ huǒ', type: 'type1' },
          { word: '山水', pinyin: 'shān shuǐ', type: 'type1' },
          { word: '石头', pinyin: 'shí tou', type: 'type1' },
          { word: '日子', pinyin: 'rì zi', type: 'type1' },
        );
      }

      // 第3单元写字表（2个字 → 组词）
      if (units.includes(3) && type === 'type1') {
        allWords.push(
          { word: '八个', pinyin: 'bā gè', type: 'type1' },
          { word: '刀子', pinyin: 'dāo zi', type: 'type1' },
          { word: '刀口', pinyin: 'dāo kǒu', type: 'type1' },
          { word: '八万', pinyin: 'bā wàn', type: 'type1' },
        );
      }

      // 第4单元写字表（2个字 → 组词）
      if (units.includes(4) && type === 'type1') {
        allWords.push(
          { word: '儿子', pinyin: 'ér zi', type: 'type1' },
          { word: '女儿', pinyin: 'nǚ ér', type: 'type1' },
          { word: '树林', pinyin: 'shù lín', type: 'type1' },
          { word: '林子', pinyin: 'lín zi', type: 'type1' },
          { word: '森林', pinyin: 'sēn lín', type: 'type1' },
        );
      }

      // ========================================
      // 识字表（二类字）会员
      // ========================================

      // 第1单元识字表（20个字 → 组词）
      if (units.includes(1) && type === 'type2') {
        allWords.push(
          { word: '天空', pinyin: 'tiān kōng', type: 'type2' },
          { word: '天地', pinyin: 'tiān dì', type: 'type2' },
          { word: '人们', pinyin: 'rén men', type: 'type2' },
          { word: '你们', pinyin: 'nǐ men', type: 'type2' },
          { word: '我们', pinyin: 'wǒ men', type: 'type2' },
          { word: '他们', pinyin: 'tā men', type: 'type2' },
          { word: '一个', pinyin: 'yī gè', type: 'type2' },
          { word: '两个', pinyin: 'liǎng gè', type: 'type2' },
          { word: '三个', pinyin: 'sān gè', type: 'type2' },
          { word: '四个', pinyin: 'sì gè', type: 'type2' },
          { word: '五个', pinyin: 'wǔ gè', type: 'type2' },
          { word: '上下', pinyin: 'shàng xià', type: 'type2' },
          { word: '下方', pinyin: 'xià fāng', type: 'type2' },
          { word: '人口', pinyin: 'rén kǒu', type: 'type2' },
          { word: '目光', pinyin: 'mù guāng', type: 'type2' },
          { word: '耳朵', pinyin: 'ěr duo', type: 'type2' },
          { word: '手足', pinyin: 'shǒu zú', type: 'type2' },
          { word: '站立', pinyin: 'zhàn lì', type: 'type2' },
          { word: '坐下', pinyin: 'zuò xià', type: 'type2' },
          { word: '山头', pinyin: 'shān tóu', type: 'type2' },
        );
      }

      // 第2单元识字表（20个字 → 组词）
      if (units.includes(2) && type === 'type2') {
        allWords.push(
          { word: '金子', pinyin: 'jīn zi', type: 'type2' },
          { word: '木头', pinyin: 'mù tou', type: 'type2' },
          { word: '水果', pinyin: 'shuǐ guǒ', type: 'type2' },
          { word: '火车', pinyin: 'huǒ chē', type: 'type2' },
          { word: '大山', pinyin: 'dà shān', type: 'type2' },
          { word: '石头', pinyin: 'shí tou', type: 'type2' },
          { word: '田野', pinyin: 'tián yě', type: 'type2' },
          { word: '禾苗', pinyin: 'hé miáo', type: 'type2' },
          { word: '对面', pinyin: 'duì miàn', type: 'type2' },
          { word: '云朵', pinyin: 'yún duǒ', type: 'type2' },
          { word: '雨水', pinyin: 'yǔ shuǐ', type: 'type2' },
          { word: '大风', pinyin: 'dà fēng', type: 'type2' },
          { word: '花朵', pinyin: 'huā duǒ', type: 'type2' },
          { word: '小鸟', pinyin: 'xiǎo niǎo', type: 'type2' },
          { word: '虫子', pinyin: 'chóng zi', type: 'type2' },
          { word: '六个', pinyin: 'liù gè', type: 'type2' },
          { word: '七个', pinyin: 'qī gè', type: 'type2' },
          { word: '八个', pinyin: 'bā gè', type: 'type2' },
          { word: '九个', pinyin: 'jiǔ gè', type: 'type2' },
          { word: '十个', pinyin: 'shí gè', type: 'type2' },
        );
      }

      // 第3单元识字表（2个字 → 组词）
      if (units.includes(3) && type === 'type2') {
        allWords.push(
          { word: '爸爸', pinyin: 'bà ba', type: 'type2' },
          { word: '妈妈', pinyin: 'mā ma', type: 'type2' },
          { word: '爸妈', pinyin: 'bà mā', type: 'type2' },
          { word: '父子', pinyin: 'fù zǐ', type: 'type2' },
          { word: '母女', pinyin: 'mǔ nǚ', type: 'type2' },
        );
      }

      // 第4单元识字表（8个字 → 组词）
      if (units.includes(4) && type === 'type2') {
        allWords.push(
          { word: '春天', pinyin: 'chūn tiān', type: 'type2' },
          { word: '夏天', pinyin: 'xià tiān', type: 'type2' },
          { word: '秋天', pinyin: 'qiū tiān', type: 'type2' },
          { word: '冬天', pinyin: 'dōng tiān', type: 'type2' },
          { word: '东方', pinyin: 'dōng fāng', type: 'type2' },
          { word: '南方', pinyin: 'nán fāng', type: 'type2' },
          { word: '西方', pinyin: 'xī fāng', type: 'type2' },
          { word: '北方', pinyin: 'běi fāng', type: 'type2' },
          { word: '东南', pinyin: 'dōng nán', type: 'type2' },
          { word: '西南', pinyin: 'xī nán', type: 'type2' },
        );
      }

      // 随机抽取指定数量的词语
      return this.randomPick(allWords, count);
    }

    // 其他年级返回空数组
    return [];
  }

  /**
   * 获取英语词单
   */
  private getEnglishWords(grade: number, version: string, units: number[], count?: number) {
    // Mock 数据：三年级上册 - 人教PEP版
    if (grade === 3 && version === 'pep') {
      let allWords: Array<{ word: string; translation: string; accent: string }> = [];

      // 第1单元
      if (units.includes(1)) {
        allWords.push(
          { word: 'hello', translation: '你好', accent: 'us' },
          { word: 'hi', translation: '嗨', accent: 'us' },
          { word: 'goodbye', translation: '再见', accent: 'us' },
          { word: 'bye', translation: '拜拜', accent: 'us' },
          { word: 'name', translation: '名字', accent: 'us' },
          { word: 'pen', translation: '钢笔', accent: 'us' },
          { word: 'pencil', translation: '铅笔', accent: 'us' },
          { word: 'book', translation: '书本', accent: 'us' },
          { word: 'ruler', translation: '尺子', accent: 'us' },
          { word: 'eraser', translation: '橡皮', accent: 'us' },
        );
      }

      // 第2单元
      if (units.includes(2)) {
        allWords.push(
          { word: 'red', translation: '红色', accent: 'us' },
          { word: 'green', translation: '绿色', accent: 'us' },
          { word: 'yellow', translation: '黄色', accent: 'us' },
          { word: 'blue', translation: '蓝色', accent: 'us' },
          { word: 'black', translation: '黑色', accent: 'us' },
          { word: 'white', translation: '白色', accent: 'us' },
          { word: 'orange', translation: '橙色', accent: 'us' },
          { word: 'brown', translation: '棕色', accent: 'us' },
          { word: 'color', translation: '颜色', accent: 'us' },
          { word: 'OK', translation: '好的', accent: 'us' },
        );
      }

      // 第3单元
      if (units.includes(3)) {
        allWords.push(
          { word: 'face', translation: '脸', accent: 'us' },
          { word: 'ear', translation: '耳朵', accent: 'us' },
          { word: 'eye', translation: '眼睛', accent: 'us' },
          { word: 'nose', translation: '鼻子', accent: 'us' },
          { word: 'mouth', translation: '嘴巴', accent: 'us' },
          { word: 'hand', translation: '手', accent: 'us' },
          { word: 'arm', translation: '手臂', accent: 'us' },
          { word: 'head', translation: '头', accent: 'us' },
          { word: 'body', translation: '身体', accent: 'us' },
          { word: 'leg', translation: '腿', accent: 'us' },
        );
      }

      // 随机抽取指定数量的词语
      return this.randomPick(allWords, count);
    }

    // 其他年级返回空数组
    return [];
  }
}

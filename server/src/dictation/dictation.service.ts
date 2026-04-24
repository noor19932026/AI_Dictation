import { Injectable } from '@nestjs/common';

interface GetWordsParams {
  subject: string;
  grades: number[];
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
    const { subject, grades, semester, unit, units, version, type, count } = params;

    // 兼容旧版：如果有 unit 参数，转换为 units 数组
    const unitNumbers = units || (unit ? [unit] : [1]);

    // 支持多个年级：收集所有年级的词语
    let allWords: any[] = [];

    if (subject === 'chinese') {
      grades.forEach(grade => {
        const words = this.getChineseWords(grade, semester || 'up', unitNumbers, type || 'type2', count);
        allWords = allWords.concat(words);
      });
    } else if (subject === 'english') {
      grades.forEach(grade => {
        const words = this.getEnglishWords(grade, version || 'pep', unitNumbers, count);
        allWords = allWords.concat(words);
      });
    }

    // 如果指定了 count，从所有词语中随机抽取指定数量
    if (count && count > 0 && count < allWords.length) {
      return this.randomPick(allWords, count);
    }

    return allWords;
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
          { word: '女儿', pinyin: 'nǚ er', type: 'type1' },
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
    // Mock 数据：各年级 - 人教PEP版
    let allWords: Array<{ word: string; translation: string; phonetic?: string; accent: string }> = [];

    // ========================================
    // 三年级
    // ========================================
    if (grade === 3 && version === 'pep') {
      // 三年级上册
      if (units.includes(1)) {
        allWords.push(
          { word: 'hello', translation: '你好', phonetic: '/həˈləʊ/', accent: 'us' },
          { word: 'hi', translation: '嗨', phonetic: '/haɪ/', accent: 'us' },
          { word: 'goodbye', translation: '再见', phonetic: '/ˌɡʊdˈbaɪ/', accent: 'us' },
          { word: 'bye', translation: '拜拜', phonetic: '/baɪ/', accent: 'us' },
          { word: 'name', translation: '名字', phonetic: '/neɪm/', accent: 'us' },
          { word: 'pen', translation: '钢笔', phonetic: '/pen/', accent: 'us' },
          { word: 'pencil', translation: '铅笔', phonetic: '/ˈpensl/', accent: 'us' },
          { word: 'book', translation: '书本', phonetic: '/bʊk/', accent: 'us' },
          { word: 'ruler', translation: '尺子', phonetic: '/ˈruːlər/', accent: 'us' },
          { word: 'eraser', translation: '橡皮', phonetic: '/ɪˈreɪzər/', accent: 'us' },
        );
      }
      if (units.includes(2)) {
        allWords.push(
          { word: 'red', translation: '红色', phonetic: '/red/', accent: 'us' },
          { word: 'green', translation: '绿色', phonetic: '/ɡriːn/', accent: 'us' },
          { word: 'yellow', translation: '黄色', phonetic: '/ˈjeləʊ/', accent: 'us' },
          { word: 'blue', translation: '蓝色', phonetic: '/bluː/', accent: 'us' },
          { word: 'black', translation: '黑色', phonetic: '/blæk/', accent: 'us' },
          { word: 'white', translation: '白色', phonetic: '/waɪt/', accent: 'us' },
          { word: 'orange', translation: '橙色', phonetic: '/ˈɔːrɪndʒ/', accent: 'us' },
          { word: 'brown', translation: '棕色', phonetic: '/braʊn/', accent: 'us' },
          { word: 'color', translation: '颜色', phonetic: '/ˈkʌlər/', accent: 'us' },
          { word: 'OK', translation: '好的', phonetic: '/ˌəʊˈkeɪ/', accent: 'us' },
        );
      }
      if (units.includes(3)) {
        allWords.push(
          { word: 'face', translation: '脸', phonetic: '/feɪs/', accent: 'us' },
          { word: 'ear', translation: '耳朵', phonetic: '/ɪr/', accent: 'us' },
          { word: 'eye', translation: '眼睛', phonetic: '/aɪ/', accent: 'us' },
          { word: 'nose', translation: '鼻子', phonetic: '/nəʊz/', accent: 'us' },
          { word: 'mouth', translation: '嘴巴', phonetic: '/maʊθ/', accent: 'us' },
          { word: 'hand', translation: '手', phonetic: '/hænd/', accent: 'us' },
          { word: 'arm', translation: '手臂', phonetic: '/ɑːrm/', accent: 'us' },
          { word: 'head', translation: '头', phonetic: '/hed/', accent: 'us' },
          { word: 'body', translation: '身体', phonetic: '/ˈbɑːdi/', accent: 'us' },
          { word: 'leg', translation: '腿', phonetic: '/leɡ/', accent: 'us' },
        );
      }
    }

    // 四年级
    // ========================================
    if (grade === 4 && version === 'pep') {
      if (units.includes(1)) {
        allWords.push(
          { word: 'classroom', translation: '教室', phonetic: '/ˈklæsruːm/', accent: 'us' },
          { word: 'window', translation: '窗户', phonetic: '/ˈwɪndəʊ/', accent: 'us' },
          { word: 'door', translation: '门', phonetic: '/dɔːr/', accent: 'us' },
          { word: 'blackboard', translation: '黑板', phonetic: '/ˈblækbɔːrd/', accent: 'us' },
          { word: 'light', translation: '灯', phonetic: '/laɪt/', accent: 'us' },
          { word: 'picture', translation: '图画', phonetic: '/ˈpɪktʃər/', accent: 'us' },
          { word: 'floor', translation: '地板', phonetic: '/flɔːr/', accent: 'us' },
          { word: 'computer', translation: '电脑', phonetic: '/kəmˈpjuːtər/', accent: 'us' },
          { word: 'teacher', translation: '老师', phonetic: '/ˈtiːtʃər/', accent: 'us' },
          { word: 'student', translation: '学生', phonetic: '/ˈstuːdnt/', accent: 'us' },
        );
      }
      if (units.includes(2)) {
        allWords.push(
          { word: 'schoolbag', translation: '书包', phonetic: '/ˈskuːlbæɡ/', accent: 'us' },
          { word: 'math', translation: '数学', phonetic: '/mæθ/', accent: 'us' },
          { word: 'English', translation: '英语', phonetic: '/ˈɪŋɡlɪʃ/', accent: 'us' },
          { word: 'Chinese', translation: '语文', phonetic: '/ˌtʃaɪˈniːz/', accent: 'us' },
          { word: 'storybook', translation: '故事书', phonetic: '/ˈstɔːribʊk/', accent: 'us' },
          { word: 'notebook', translation: '笔记本', phonetic: '/ˈnoʊtbʊk/', accent: 'us' },
          { word: 'candy', translation: '糖果', phonetic: '/ˈkændi/', accent: 'us' },
          { word: 'key', translation: '钥匙', phonetic: '/kiː/', accent: 'us' },
          { word: 'toy', translation: '玩具', phonetic: '/tɔɪ/', accent: 'us' },
          { word: 'kite', translation: '风筝', phonetic: '/kaɪt/', accent: 'us' },
        );
      }
    }

    // ========================================
    // 五年级
    // ========================================
    if (grade === 5 && version === 'pep') {
      if (units.includes(1)) {
        allWords.push(
          { word: 'young', translation: '年轻的', accent: 'us' },
          { word: 'funny', translation: '滑稽的', accent: 'us' },
          { word: 'kind', translation: '体贴的', accent: 'us' },
          { word: 'strict', translation: '严厉的', accent: 'us' },
          { word: 'polite', translation: '有礼貌的', accent: 'us' },
          { word: 'helpful', translation: '有帮助的', accent: 'us' },
          { word: 'clever', translation: '聪明的', accent: 'us' },
          { word: 'hard-working', translation: '努力的', accent: 'us' },
          { word: 'shy', translation: '害羞的', accent: 'us' },
          { word: 'friendly', translation: '友好的', accent: 'us' },
        );
      }
      if (units.includes(2)) {
        allWords.push(
          { word: 'Monday', translation: '星期一', accent: 'us' },
          { word: 'Tuesday', translation: '星期二', accent: 'us' },
          { word: 'Wednesday', translation: '星期三', accent: 'us' },
          { word: 'Thursday', translation: '星期四', accent: 'us' },
          { word: 'Friday', translation: '星期五', accent: 'us' },
          { word: 'Saturday', translation: '星期六', accent: 'us' },
          { word: 'Sunday', translation: '星期日', accent: 'us' },
          { word: 'weekend', translation: '周末', accent: 'us' },
          { word: 'wash', translation: '洗', accent: 'us' },
          { word: 'clean', translation: '打扫', accent: 'us' },
        );
      }
    }

    // ========================================
    // 六年级
    // ========================================
    if (grade === 6 && version === 'pep') {
      if (units.includes(1)) {
        allWords.push(
          { word: 'science', translation: '科学', accent: 'us' },
          { word: 'museum', translation: '博物馆', accent: 'us' },
          { word: 'post office', translation: '邮局', accent: 'us' },
          { word: 'bookstore', translation: '书店', accent: 'us' },
          { word: 'cinema', translation: '电影院', accent: 'us' },
          { word: 'hospital', translation: '医院', accent: 'us' },
          { word: 'turn left', translation: '左转', accent: 'us' },
          { word: 'turn right', translation: '右转', accent: 'us' },
          { word: 'go straight', translation: '直走', accent: 'us' },
          { word: 'crossing', translation: '十字路口', accent: 'us' },
        );
      }
      if (units.includes(2)) {
        allWords.push(
          { word: 'foot', translation: '脚', accent: 'us' },
          { word: 'bike', translation: '自行车', accent: 'us' },
          { word: 'bus', translation: '公共汽车', accent: 'us' },
          { word: 'train', translation: '火车', accent: 'us' },
          { word: 'subway', translation: '地铁', accent: 'us' },
          { word: 'plane', translation: '飞机', accent: 'us' },
          { word: 'ship', translation: '轮船', accent: 'us' },
          { word: 'traffic', translation: '交通', accent: 'us' },
          { word: 'stop', translation: '停', accent: 'us' },
          { word: 'wait', translation: '等待', accent: 'us' },
        );
      }
    }

    // ========================================
    // 初一（七年级）
    // ========================================
    if (grade === 7 && version === 'pep') {
      if (units.includes(1)) {
        allWords.push(
          { word: 'name', translation: '姓名', accent: 'us' },
          { word: 'nice', translation: '令人愉快的', accent: 'us' },
          { word: 'meet', translation: '遇见', accent: 'us' },
          { word: 'phone', translation: '电话', accent: 'us' },
          { word: 'number', translation: '号码', accent: 'us' },
          { word: 'first', translation: '第一', accent: 'us' },
          { word: 'last', translation: '最后的', accent: 'us' },
          { word: 'friend', translation: '朋友', accent: 'us' },
          { word: 'China', translation: '中国', accent: 'us' },
          { word: 'America', translation: '美国', accent: 'us' },
        );
      }
      if (units.includes(2)) {
        allWords.push(
          { word: 'sister', translation: '姐妹', accent: 'us' },
          { word: 'brother', translation: '兄弟', accent: 'us' },
          { word: 'father', translation: '父亲', accent: 'us' },
          { word: 'mother', translation: '母亲', accent: 'us' },
          { word: 'grandparent', translation: '祖父母', accent: 'us' },
          { word: 'family', translation: '家庭', accent: 'us' },
          { word: 'parent', translation: '父母', accent: 'us' },
          { word: 'uncle', translation: '叔叔', accent: 'us' },
          { word: 'aunt', translation: '阿姨', accent: 'us' },
          { word: 'cousin', translation: '堂兄弟', accent: 'us' },
        );
      }
    }

    // ========================================
    // 初二（八年级）
    // ========================================
    if (grade === 8 && version === 'pep') {
      if (units.includes(1)) {
        allWords.push(
          { word: 'anyone', translation: '任何人', accent: 'us' },
          { word: 'anywhere', translation: '任何地方', accent: 'us' },
          { word: 'wonderful', translation: '精彩的', accent: 'us' },
          { word: 'few', translation: '很少', accent: 'us' },
          { word: 'most', translation: '大多数', accent: 'us' },
          { word: 'something', translation: '某事', accent: 'us' },
          { word: 'nothing', translation: '没什么', accent: 'us' },
          { word: 'everyone', translation: '每个人', accent: 'us' },
          { word: 'of course', translation: '当然', accent: 'us' },
          { word: 'myself', translation: '我自己', accent: 'us' },
        );
      }
      if (units.includes(2)) {
        allWords.push(
          { word: 'difference', translation: '不同', accent: 'us' },
          { word: 'information', translation: '信息', accent: 'us' },
          { word: 'tradition', translation: '传统', accent: 'us' },
          { word: 'experience', translation: '经验', accent: 'us' },
          { word: 'environment', translation: '环境', accent: 'us' },
          { word: 'pollution', translation: '污染', accent: 'us' },
          { word: 'recycle', translation: '回收', accent: 'us' },
          { word: 'protect', translation: '保护', accent: 'us' },
          { word: 'save', translation: '节约', accent: 'us' },
          { word: 'future', translation: '未来', accent: 'us' },
        );
      }
    }

    // ========================================
    // 初三（九年级）
    // ========================================
    if (grade === 9 && version === 'pep') {
      if (units.includes(1)) {
        allWords.push(
          { word: 'textbook', translation: '课本', accent: 'us' },
          { word: 'conversation', translation: '对话', accent: 'us' },
          { word: 'pronunciation', translation: '发音', accent: 'us' },
          { word: 'sentence', translation: '句子', accent: 'us' },
          { word: 'grammar', translation: '语法', accent: 'us' },
          { word: 'vocabulary', translation: '词汇', accent: 'us' },
          { word: 'dictionary', translation: '字典', accent: 'us' },
          { word: 'notebook', translation: '笔记本', accent: 'us' },
          { word: 'homework', translation: '作业', accent: 'us' },
          { word: 'exam', translation: '考试', accent: 'us' },
        );
      }
      if (units.includes(2)) {
        allWords.push(
          { word: 'improve', translation: '提高', accent: 'us' },
          { word: 'practice', translation: '练习', accent: 'us' },
          { word: 'remember', translation: '记住', accent: 'us' },
          { word: 'understand', translation: '理解', accent: 'us' },
          { word: 'believe', translation: '相信', accent: 'us' },
          { word: 'achieve', translation: '实现', accent: 'us' },
          { word: 'succeed', translation: '成功', accent: 'us' },
          { word: 'challenge', translation: '挑战', accent: 'us' },
          { word: 'opportunity', translation: '机会', accent: 'us' },
          { word: 'goal', translation: '目标', accent: 'us' },
        );
      }
    }

    // ========================================
    // 高一（十年级）
    // ========================================
    if (grade === 10 && version === 'pep') {
      if (units.includes(1)) {
        allWords.push(
          { word: 'literature', translation: '文学', accent: 'us' },
          { word: 'philosophy', translation: '哲学', accent: 'us' },
          { word: 'psychology', translation: '心理学', accent: 'us' },
          { word: 'sociology', translation: '社会学', accent: 'us' },
          { word: 'economics', translation: '经济学', accent: 'us' },
          { word: 'politics', translation: '政治学', accent: 'us' },
          { word: 'history', translation: '历史', accent: 'us' },
          { word: 'geography', translation: '地理', accent: 'us' },
          { word: 'chemistry', translation: '化学', accent: 'us' },
          { word: 'physics', translation: '物理', accent: 'us' },
        );
      }
      if (units.includes(2)) {
        allWords.push(
          { word: 'develop', translation: '发展', accent: 'us' },
          { word: 'influence', translation: '影响', accent: 'us' },
          { word: 'relationship', translation: '关系', accent: 'us' },
          { word: 'communication', translation: '交流', accent: 'us' },
          { word: 'technology', translation: '技术', accent: 'us' },
          { word: 'innovation', translation: '创新', accent: 'us' },
          { word: 'civilization', translation: '文明', accent: 'us' },
          { word: 'society', translation: '社会', accent: 'us' },
          { word: 'culture', translation: '文化', accent: 'us' },
          { word: 'religion', translation: '宗教', accent: 'us' },
        );
      }
    }

    // ========================================
    // 高二（十一年级）
    // ========================================
    if (grade === 11 && version === 'pep') {
      if (units.includes(1)) {
        allWords.push(
          { word: 'analysis', translation: '分析', accent: 'us' },
          { word: 'evaluation', translation: '评估', accent: 'us' },
          { word: 'investigation', translation: '调查', accent: 'us' },
          { word: 'experiment', translation: '实验', accent: 'us' },
          { word: 'observation', translation: '观察', accent: 'us' },
          { word: 'hypothesis', translation: '假设', accent: 'us' },
          { word: 'conclusion', translation: '结论', accent: 'us' },
          { word: 'evidence', translation: '证据', accent: 'us' },
          { word: 'theory', translation: '理论', accent: 'us' },
          { word: 'method', translation: '方法', accent: 'us' },
        );
      }
      if (units.includes(2)) {
        allWords.push(
          { word: 'essential', translation: '本质的', accent: 'us' },
          { word: 'significant', translation: '重要的', accent: 'us' },
          { word: 'complicated', translation: '复杂的', accent: 'us' },
          { word: 'fundamental', translation: '基本的', accent: 'us' },
          { word: 'controversial', translation: '有争议的', accent: 'us' },
          { word: 'influential', translation: '有影响力的', accent: 'us' },
          { word: 'remarkable', translation: '显著的', accent: 'us' },
          { word: 'extraordinary', translation: '非凡的', accent: 'us' },
          { word: 'unbelievable', translation: '难以置信的', accent: 'us' },
          { word: 'incredible', translation: '不可思议的', accent: 'us' },
        );
      }
    }

    // ========================================
    // 高三（十二年级）
    // ========================================
    if (grade === 12 && version === 'pep') {
      if (units.includes(1)) {
        allWords.push(
          { word: 'academic', translation: '学术的', accent: 'us' },
          { word: 'curriculum', translation: '课程', accent: 'us' },
          { word: 'diploma', translation: '文凭', accent: 'us' },
          { word: 'graduation', translation: '毕业', accent: 'us' },
          { word: 'university', translation: '大学', accent: 'us' },
          { word: 'scholarship', translation: '奖学金', accent: 'us' },
          { word: 'admission', translation: '录取', accent: 'us' },
          { word: 'application', translation: '申请', accent: 'us' },
          { word: 'interview', translation: '面试', accent: 'us' },
          { word: 'recommendation', translation: '推荐', accent: 'us' },
        );
      }
      if (units.includes(2)) {
        allWords.push(
          { word: 'perspective', translation: '视角', accent: 'us' },
          { word: 'philosophical', translation: '哲学的', accent: 'us' },
          { word: 'intellectual', translation: '智力的', accent: 'us' },
          { word: 'psychological', translation: '心理的', accent: 'us' },
          { word: 'emotional', translation: '情感的', accent: 'us' },
          { word: 'spiritual', translation: '精神的', accent: 'us' },
          { word: 'moral', translation: '道德的', accent: 'us' },
          { word: 'ethical', translation: '伦理的', accent: 'us' },
          { word: 'aesthetic', translation: '审美的', accent: 'us' },
          { word: 'pragmatic', translation: '实用的', accent: 'us' },
        );
      }
    }

    // 随机抽取指定数量的词语
    return this.randomPick(allWords, count);
  }
}

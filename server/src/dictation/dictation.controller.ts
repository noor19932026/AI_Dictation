import { Controller, Get, Query } from '@nestjs/common';
import { DictationService } from './dictation.service';

@Controller('dictation')
export class DictationController {
  constructor(private readonly dictationService: DictationService) {}

  /**
   * 获取听写词单
   * GET /api/dictation/words
   *
   * Query 参数:
   * - subject: 科目 (chinese | english)
   * - grade: 年级 (1-6, 支持多个年级逗号分隔，如 1,2,3)
   * - semester: 学期 (up | down) - 仅语文需要
   * - unit: 单元 (1-8) - 兼容旧版
   * - units: 多个单元，逗号分隔 (1,2,3) - 新版
   * - version: 教材版本 (pep | waiyan | bnu | yilin) - 仅英语需要
   * - type: 字词类型 (type1 | type2) - 仅语文需要
   * - count: 听写个数 - 随机抽取指定个数的词语
   */
  @Get('words')
  async getWords(
    @Query('subject') subject: string,
    @Query('grade') grade: string,
    @Query('semester') semester?: string,
    @Query('unit') unit?: string,
    @Query('units') units?: string,
    @Query('version') version?: string,
    @Query('type') type?: string,
    @Query('count') count?: string,
  ) {
    console.log('收到获取词单请求:', { subject, grade, semester, unit, units, version, type, count });

    // 处理年级参数（支持单个年级和多个年级）
    let gradeNumbers: number[] = [];
    if (grade.includes(',')) {
      // 多个年级
      gradeNumbers = grade.split(',').map(g => parseInt(g.trim(), 10));
    } else {
      // 单个年级
      gradeNumbers = [parseInt(grade, 10)];
    }

    // 处理单元参数（支持单个单元和多个单元）
    let unitNumbers: number[] = [];
    if (units) {
      // 新版：多个单元
      unitNumbers = units.split(',').map(u => parseInt(u.trim(), 10));
    } else if (unit) {
      // 旧版：单个单元
      unitNumbers = [parseInt(unit, 10)];
    } else {
      // 默认：第1单元
      unitNumbers = [1];
    }

    // 处理听写个数
    const wordCount = count ? parseInt(count, 10) : undefined;

    const result = this.dictationService.getWords({
      subject,
      grades: gradeNumbers,
      semester: semester || 'up',
      units: unitNumbers,
      version: version || 'pep',
      type: type || 'type2',
      count: wordCount,
    });

    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }
}

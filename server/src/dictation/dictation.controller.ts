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
   * - grade: 年级 (1-6)
   * - semester: 学期 (up | down) - 仅语文需要
   * - unit: 单元 (1-8)
   * - version: 教材版本 (pep | waiyan | bnu | yilin) - 仅英语需要
   * - type: 字词类型 (type1 | type2) - 仅语文需要
   */
  @Get('words')
  async getWords(
    @Query('subject') subject: string,
    @Query('grade') grade: string,
    @Query('semester') semester?: string,
    @Query('unit') unit?: string,
    @Query('version') version?: string,
    @Query('type') type?: string,
  ) {
    console.log('收到获取词单请求:', { subject, grade, semester, unit, version, type });

    const result = this.dictationService.getWords({
      subject,
      grade: parseInt(grade, 10),
      semester: semester || 'up',
      unit: unit ? parseInt(unit, 10) : 1,
      version: version || 'pep',
      type: type || 'type2',
    });

    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }
}

import { Controller, Post, Body, Headers } from '@nestjs/common';
import { TTSService } from './tts.service';

@Controller('tts')
export class TTSController {
  constructor(private readonly ttsService: TTSService) {}

  /**
   * 生成语音音频
   * POST /api/tts/generate
   */
  @Post('generate')
  async generateAudio(
    @Body('text') text: string,
    @Headers() headers: any,
  ) {
    if (!text || text.trim() === '') {
      return {
        code: 400,
        msg: 'text 参数不能为空',
        data: null,
      };
    }

    console.log('收到 TTS 请求:', { text: text.substring(0, 50) });

    const result = await this.ttsService.generateAudio(text, headers);

    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }
}

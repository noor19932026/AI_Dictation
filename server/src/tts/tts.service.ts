import { Injectable } from '@nestjs/common';
import { TTSClient, Config } from 'coze-coding-dev-sdk';
import { HeaderUtils } from 'coze-coding-dev-sdk';

@Injectable()
export class TTSService {
  private config: Config;

  constructor() {
    this.config = new Config();
  }

  /**
   * 生成语音音频
   */
  async generateAudio(text: string, requestHeaders?: any) {
    try {
      // 提取并转发请求头（用于请求追踪和认证）
      const customHeaders = requestHeaders
        ? HeaderUtils.extractForwardHeaders(requestHeaders)
        : undefined;

      // 创建 TTS 客户端
      const ttsClient = new TTSClient(this.config, customHeaders);

      // 调用 TTS 接口生成音频
      const response = await ttsClient.synthesize({
        uid: 'dictation_user',
        text: text,
        speaker: 'zh_female_xiaohe_uranus_bigtts', // 使用默认女声
        audioFormat: 'mp3',
        sampleRate: 24000,
        speechRate: 0, // 标准语速
        loudnessRate: 0, // 标准音量
      });

      console.log('TTS 生成成功:', {
        text: text.substring(0, 20),
        audioUri: response.audioUri,
        audioSize: response.audioSize,
      });

      return {
        audioUri: response.audioUri,
        audioSize: response.audioSize,
      };
    } catch (error) {
      console.error('TTS 生成失败:', error);
      throw new Error('语音生成失败，请稍后重试');
    }
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { TTSClient, Config } from 'coze-coding-dev-sdk';
import axios from 'axios';
import { CharacterType } from '@/lib/types';

// 角色对应的声音
const CHARACTER_VOICES: Record<CharacterType, string> = {
  mengmei: 'saturn_zh_female_keainvsheng_tob',     // 可爱女孩
  yujie: 'zh_female_meilinvyou_saturn_bigtts',     // 魅力女友
  aojiao: 'saturn_zh_female_tiaopigongzhu_tob',    // 调皮公主
  gaoling: 'zh_female_xiaohe_uranus_bigtts',       // 淡定冷静
  xiaozuojing: 'saturn_zh_female_keainvsheng_tob', // 可爱但情绪化
  lixingpai: 'zh_female_vv_uranus_bigtts',         // 清晰有条理
};

interface TTSRequestBody {
  character: CharacterType;
  text: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: TTSRequestBody = await request.json();
    const { character, text } = body;

    if (!character || !text) {
      return NextResponse.json(
        { error: 'Missing character or text' },
        { status: 400 }
      );
    }

    const config = new Config();
    const client = new TTSClient(config);

    // 根据角色选择声音
    const speaker = CHARACTER_VOICES[character] || CHARACTER_VOICES.mengmei;

    // 调用TTS API
    const response = await client.synthesize({
      uid: `tts_${Date.now()}`,
      text,
      speaker,
      audioFormat: 'mp3',
      sampleRate: 24000,
    });

    // 下载音频文件并转换为base64
    const audioResponse = await axios.get(response.audioUri, {
      responseType: 'arraybuffer',
    });

    const base64Audio = Buffer.from(audioResponse.data).toString('base64');
    const dataUrl = `data:audio/mp3;base64,${base64Audio}`;

    return NextResponse.json({
      audioData: dataUrl,
      audioSize: response.audioSize,
    });
  } catch (error) {
    console.error('TTS API error:', error);
    return NextResponse.json(
      { error: 'TTS synthesis failed' },
      { status: 500 }
    );
  }
}

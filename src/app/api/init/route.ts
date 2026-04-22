import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config } from 'coze-coding-dev-sdk';
import { CharacterType } from '@/lib/types';
import { CHARACTER_PROMPTS } from '@/lib/characters';

const config = new Config();
const client = new LLMClient(config);

interface InitRequestBody {
  character: CharacterType;
}

export async function POST(request: NextRequest) {
  try {
    const body: InitRequestBody = await request.json();
    const { character } = body;

    if (!character) {
      return NextResponse.json(
        { error: 'Missing character' },
        { status: 400 }
      );
    }

    const characterPrompt = CHARACTER_PROMPTS[character];

    const systemPrompt = characterPrompt + '\n\n' +
      '当前状态：\n' +
      '- 愤怒值：100/100（刚吵架，很生气）\n' +
      '- 这是游戏开场，你需要生成一段吵架的背景\n\n' +
      '【重要】输出格式要求：\n' +
      '1. 只输出纯对话！不要有任何括号内容！\n' +
      '2. 禁止输出括号里的动作、表情、状态描述\n' +
      '3. 禁止输出（）圆括号或【】方括号内的任何内容\n' +
      '4. 只输出女朋友说的话，像微信聊天一样纯文字对话\n\n' +
      '开场要求：\n' +
      '1. 以女朋友的角色身份说一段开场白\n' +
      '2. 内容是描述你们因为什么事情吵架了\n' +
      '3. 要符合你选择的性格特点（萌妹要可爱委屈、傲娇要嘴硬、高冷要简短冷淡等）\n' +
      '4. 不要物化自己，不要说自己是什么物品\n' +
      '5. 开场白要自然，不要太长（50字以内）\n' +
      '6. 语气要真实，让玩家有代入感\n' +
      '7. 只有对话，没有括号\n\n' +
      '请生成开场白（只有对话，没有括号）：';

    const messages = [
      { role: 'system' as const, content: systemPrompt },
    ];

    // 调用大模型（非流式，因为是开场白需要一次性返回）
    const response = await client.invoke(messages, {
      model: 'doubao-seed-1-6-251015',
      temperature: 0.8,
    });

    // 清理回复内容：删除所有括号内容
    const cleanContent = response.content
      .replace(/\([^)]*\)/g, '')      // 删除（）圆括号内容
      .replace(/【[^】]*】/g, '')     // 删除【】方括号内容
      .replace(/「[^」]*」/g, '')     // 删除「」引号内容
      .replace(/『[^』]*』/g, '')     // 删除『』引号内容
      .replace(/＜[^＞]*＞/g, '')    // 删除＜＞内容
      .replace(/\[.*?\]/g, '')        // 删除[]方括号
      .replace(/\s+/g, ' ')          // 合并多余空格
      .trim();

    return NextResponse.json({
      content: cleanContent,
    });
  } catch (error) {
    console.error('Init API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

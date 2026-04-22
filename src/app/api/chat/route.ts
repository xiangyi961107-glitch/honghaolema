import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config } from 'coze-coding-dev-sdk';
import { CharacterType, Message } from '@/lib/types';
import { CHARACTER_PROMPTS, CHARACTERS } from '@/lib/characters';

const config = new Config();
const client = new LLMClient(config);

interface ChatRequestBody {
  character: CharacterType;
  messages: Message[];
  userMessage: string;
  angryValue: number;
  round: number;
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequestBody = await request.json();
    const { character, messages, userMessage, angryValue, round } = body;

    if (!character || !userMessage) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const characterConfig = CHARACTERS[character];
    const characterPrompt = CHARACTER_PROMPTS[character];

    // 构建对话历史
    const historyMessages = messages.map((msg) => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    }));

    // 系统提示词
    const systemPrompt = characterPrompt + '\n\n' +
      '当前状态：\n' +
      '- 愤怒值：' + angryValue + '/100（数值越高表示越生气，越低表示快被哄好了，0表示完全哄好了）\n' +
      '- 当前回合：第 ' + round + ' 回合（共20回合上限）\n\n' +
      '【重要】输出格式要求：\n' +
      '1. 只输出纯对话！不要有任何括号内容！\n' +
      '2. 禁止输出括号里的动作、表情、状态描述\n' +
      '3. 禁止输出（）圆括号或【】方括号内的任何内容\n' +
      '4. 如果你的回复包含了括号，系统会自动删除，所以不要用括号描述\n' +
      '5. 只输出女朋友说的话，像微信聊天一样纯文字对话\n\n' +
      '回复要求：\n' +
      '1. 以女朋友的角色身份回复，只输出她说的话\n' +
      '2. 回复要自然、有感情，不要太长，5-30个字左右\n' +
      '3. 回复末尾必须包含愤怒值变化，格式：###ANGRY### [变化值] ###END###\n' +
      '   - 变化值是负数表示愤怒值下降，是正数表示愤怒值上升\n' +
      '   - 示例：###ANGRY### -15 ###END###\n\n' +
      '请开始回复（只有对话，没有括号）：';

    const allMessages = [
      { role: 'system' as const, content: systemPrompt },
      ...historyMessages,
      { role: 'user' as const, content: userMessage },
    ];

    // 调用大模型（流式）
    const stream = client.stream(allMessages, {
      model: 'doubao-seed-1-6-251015',
      temperature: 0.8,
    });

    let fullResponse = '';
    for await (const chunk of stream) {
      if (chunk.content) {
        fullResponse += chunk.content.toString();
      }
    }

    // 解析愤怒值变化
    const angryMatch = fullResponse.match(/###ANGRY###\s*([-+]?\d+)\s*###END###/);
    const angryChange = angryMatch ? parseInt(angryMatch[1], 10) : -5;

    // 清理回复内容：删除所有括号内容
    const cleanContent = fullResponse
      .replace(/###ANGRY###\s*[+-]?\d+\s*###END###/g, '')
      // 删除各种括号及其内容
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
      angryChange,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

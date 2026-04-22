import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { LLMClient, Config } from 'coze-coding-dev-sdk';

interface GenerateRequest {
  topic?: string;
}

// 生成随机阅读时间
function getRandomReadTime(): string {
  const minutes = Math.floor(Math.random() * 4) + 4; // 4-7分钟
  return `${minutes}分钟`;
}

// 生成随机标签
function getRandomTags(): string[] {
  const allTags = [
    '恋爱技巧', '情感沟通', '必修课', '道歉技巧', '情感修复', '进阶指南',
    '沟通技巧', '感情维护', '长期关系', '情感解密', '读心术', '高阶技巧',
    '恋爱心理学', '情绪管理', '约会攻略', '两性差异', '甜蜜相处'
  ];
  const shuffled = allTags.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, 2);
}

// AI 生成文章
export async function POST(request: NextRequest) {
  try {
    const body: GenerateRequest = await request.json();
    const { topic } = body;

    // 如果没有指定主题，生成一个恋爱沟通相关的随机主题
    const themes = [
      '如何在争吵后修复感情',
      '男朋友最讨厌听到的话',
      '如何给女朋友安全感',
      '约会时的小细节',
      '如何表达爱意',
      '处理冷战的有效方法',
      '让她感受到你的在乎',
      '节日纪念日的惊喜攻略',
    ];

    const selectedTopic = topic || themes[Math.floor(Math.random() * themes.length)];

    // 调用 LLM 生成文章
    const config = new Config();
    const client = new LLMClient(config);

    const prompt = `请为"哄好了没"这个哄人模拟器游戏生成一篇恋爱沟通技巧文章。

主题：${selectedTopic}

要求：
1. 标题要吸引人，15-25个字
2. 摘要要简洁，50-80字，概括文章核心观点
3. 内容要有实用价值，包含具体的方法和建议
4. 使用 Markdown 格式，h2 分隔各部分
5. 不要输出任何括号内的动作或状态描述
6. 语言风格要像微信文章一样亲切自然
7. 字数 600-1000 字

请按以下 JSON 格式输出（只输出 JSON，不要其他内容）：
{
  "title": "文章标题",
  "summary": "文章摘要",
  "content": "文章内容（Markdown 格式）"
}`;

    const response = await client.invoke(
      [{ role: 'user', content: prompt }],
      { temperature: 0.8 }
    );

    const content = response.content;

    // 尝试解析 JSON
    let articleData;
    try {
      // 提取 JSON（可能有 markdown 代码块）
      let jsonStr = content;
      const jsonMatch = content.match(/```json\n?([\s\S]*?)\n?```/) || content.match(/```\n?([\s\S]*?)\n?```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1];
      }

      articleData = JSON.parse(jsonStr.trim());
    } catch (parseError) {
      console.error('JSON 解析失败:', parseError, '原始内容:', content);
      return NextResponse.json(
        { error: 'AI 生成内容格式错误' },
        { status: 500 }
      );
    }

    // 保存到数据库
    const supabase = getSupabaseClient();

    const { data, error } = await supabase
      .from('blog_posts')
      .insert({
        title: articleData.title,
        summary: articleData.summary,
        content: articleData.content,
        tags: getRandomTags(),
        read_time: getRandomReadTime(),
      })
      .select()
      .single();

    if (error) throw new Error(`保存失败: ${error.message}`);

    return NextResponse.json({
      message: '文章生成成功',
      post: data,
    });
  } catch (error) {
    console.error('生成文章失败:', error);
    return NextResponse.json(
      { error: '生成文章失败' },
      { status: 500 }
    );
  }
}

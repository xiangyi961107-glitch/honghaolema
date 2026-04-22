import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// 获取所有文章
export async function GET(request: NextRequest) {
  try {
    const client = getSupabaseClient();

    const { data, error } = await client
      .from('blog_posts')
      .select('id, title, summary, tags, read_time, created_at')
      .order('created_at', { ascending: false });

    if (error) throw new Error(`查询失败: ${error.message}`);

    // 格式化日期
    const posts = data.map((post: Record<string, unknown>) => ({
      ...post,
      publishDate: post.created_at
        ? new Date(post.created_at as string).toISOString().split('T')[0]
        : '',
    }));

    return NextResponse.json({ posts });
  } catch (error) {
    console.error('获取文章列表失败:', error);
    return NextResponse.json({ error: '获取文章列表失败' }, { status: 500 });
  }
}

// 创建新文章（用于AI生成）
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, summary, content, tags, read_time } = body;

    if (!title || !summary || !content) {
      return NextResponse.json(
        { error: '缺少必要字段' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();

    const { data, error } = await client
      .from('blog_posts')
      .insert({
        title,
        summary,
        content,
        tags: tags || [],
        read_time: read_time || '5分钟',
      })
      .select()
      .single();

    if (error) throw new Error(`插入失败: ${error.message}`);

    return NextResponse.json({ post: data });
  } catch (error) {
    console.error('创建文章失败:', error);
    return NextResponse.json({ error: '创建文章失败' }, { status: 500 });
  }
}

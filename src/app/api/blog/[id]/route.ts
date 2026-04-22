import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// 获取单篇文章
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const client = getSupabaseClient();

    const { data, error } = await client
      .from('blog_posts')
      .select('*')
      .eq('id', parseInt(id, 10))
      .maybeSingle();

    if (error) throw new Error(`查询失败: ${error.message}`);

    if (!data) {
      return NextResponse.json({ error: '文章不存在' }, { status: 404 });
    }

    // 格式化日期
    const post = {
      ...data,
      publishDate: data.created_at
        ? new Date(data.created_at).toISOString().split('T')[0]
        : '',
    };

    return NextResponse.json({ post });
  } catch (error) {
    console.error('获取文章失败:', error);
    return NextResponse.json({ error: '获取文章失败' }, { status: 500 });
  }
}

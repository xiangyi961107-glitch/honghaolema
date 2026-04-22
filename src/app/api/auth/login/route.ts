import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    // 验证输入
    if (!username || !password) {
      return NextResponse.json(
        { error: '用户名和密码不能为空' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();

    // 查找用户
    const { data, error } = await client
      .from('users')
      .select('*')
      .eq('username', username)
      .maybeSingle();

    if (error) throw new Error(`查询用户失败: ${error.message}`);

    if (!data) {
      return NextResponse.json(
        { error: '用户名或密码错误' },
        { status: 401 }
      );
    }

    // 验证密码
    const passwordValid = await bcrypt.compare(password, data.password);

    if (!passwordValid) {
      return NextResponse.json(
        { error: '用户名或密码错误' },
        { status: 401 }
      );
    }

    // 返回成功响应（不包含密码）
    return NextResponse.json({
      message: '登录成功',
      user: {
        id: data.id,
        username: data.username,
        created_at: data.created_at,
      },
    });
  } catch (error) {
    console.error('登录失败:', error);
    return NextResponse.json(
      { error: '登录失败' },
      { status: 500 }
    );
  }
}

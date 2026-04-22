import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

interface SaveRecordRequest {
  userId: number;
  girlfriendType: string;
  angryScore: number;
  conversationCount: number;
  result: boolean;
  rating: string;
}

// 保存游戏记录
export async function POST(request: NextRequest) {
  try {
    const body: SaveRecordRequest = await request.json();
    const { userId, girlfriendType, angryScore, conversationCount, result, rating } = body;

    if (!userId || !girlfriendType) {
      return NextResponse.json(
        { error: '缺少必要参数' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();

    const { data, error } = await client
      .from('game_records')
      .insert({
        user_id: userId,
        girlfriend_type: girlfriendType,
        angry_score: angryScore,
        conversation_count: conversationCount,
        result,
        rating,
      })
      .select()
      .single();

    if (error) throw new Error(`保存失败: ${error.message}`);

    return NextResponse.json({
      message: '游戏记录已保存',
      record: data,
    });
  } catch (error) {
    console.error('保存游戏记录失败:', error);
    return NextResponse.json(
      { error: '保存游戏记录失败' },
      { status: 500 }
    );
  }
}

// 获取用户游戏记录
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: '缺少用户ID' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();

    const { data, error } = await client
      .from('game_records')
      .select('*')
      .eq('user_id', parseInt(userId, 10))
      .order('played_at', { ascending: false })
      .limit(50);

    if (error) throw new Error(`查询失败: ${error.message}`);

    // 格式化日期
    const records = (data || []).map((record: Record<string, unknown>) => ({
      ...record,
      playedAt: record.played_at
        ? new Date(record.played_at as string).toISOString().split('T')[0]
        : '',
    }));

    return NextResponse.json({ records });
  } catch (error) {
    console.error('获取游戏记录失败:', error);
    return NextResponse.json(
      { error: '获取游戏记录失败' },
      { status: 500 }
    );
  }
}

// 更新游戏记录
export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recordId = searchParams.get('id');
    const userId = searchParams.get('userId');

    let body: {
      angryScore?: number;
      conversationCount?: number;
      result?: boolean;
      rating?: string;
    };
    try {
      body = await request.json();
    } catch {
      // 如果是 sendBeacon 发送的请求，body 可能为空
      body = {};
    }

    const { angryScore, conversationCount, result, rating } = body;

    if (!recordId) {
      return NextResponse.json(
        { error: '缺少记录ID' },
        { status: 400 }
      );
    }

    const client = getSupabaseClient();

    const updateData: Record<string, unknown> = {};
    if (angryScore !== undefined) updateData.angry_score = angryScore;
    if (conversationCount !== undefined) updateData.conversation_count = conversationCount;
    if (result !== undefined) updateData.result = result;
    if (rating !== undefined) updateData.rating = rating;

    const { data, error } = await client
      .from('game_records')
      .update(updateData)
      .eq('id', parseInt(recordId, 10))
      .eq('user_id', userId ? parseInt(userId, 10) : undefined)
      .select()
      .single();

    if (error) throw new Error(`更新失败: ${error.message}`);

    return NextResponse.json({
      message: '游戏记录已更新',
      record: data,
    });
  } catch (error) {
    console.error('更新游戏记录失败:', error);
    return NextResponse.json(
      { error: '更新游戏记录失败' },
      { status: 500 }
    );
  }
}

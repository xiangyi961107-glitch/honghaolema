'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  username: string;
}

interface RankingItem {
  rank: number;
  username: string;
  bestScore: number;
  winCount: number;
}

export default function RankingPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [mounted, setMounted] = useState(false);
  const [ranking, setRanking] = useState<RankingItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const parsedUser = JSON.parse(userStr);
        setUser(parsedUser);
      } catch {
        router.push('/login');
      }
    } else {
      router.push('/login');
    }
    setMounted(true);
  }, [router]);

  useEffect(() => {
    if (mounted) {
      // TODO: 从数据库获取排行榜数据
      // 暂时使用模拟数据
      setRanking([
        { rank: 1, username: '小明的女朋友', bestScore: 0, winCount: 15 },
        { rank: 2, username: '哄神老王', bestScore: 5, winCount: 12 },
        { rank: 3, username: '恋爱达人', bestScore: 8, winCount: 10 },
        { rank: 4, username: '好男友001', bestScore: 12, winCount: 8 },
        { rank: 5, username: '甜言蜜语', bestScore: 15, winCount: 6 },
      ]);
      setLoading(false);
    }
  }, [mounted]);

  const getRankEmoji = (rank: number) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return '';
    }
  };

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1: return 'bg-yellow-100 border-yellow-300';
      case 2: return 'bg-gray-100 border-gray-300';
      case 3: return 'bg-orange-100 border-orange-300';
      default: return 'bg-white border-gray-200';
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white flex items-center justify-center">
        <div className="animate-pulse text-gray-400">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-50 via-white to-blue-50">
      {/* 顶部导航 */}
      <header className="bg-white/80 backdrop-blur-sm sticky top-0 z-50 border-b border-yellow-100">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 text-gray-600 hover:text-blue-500 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm">返回</span>
            </Link>
            <h1 className="text-lg font-bold text-gray-800">🏅 排行榜</h1>
            <div className="w-16" />
          </div>
        </div>
      </header>

      {/* 用户信息 */}
      {user && (
        <div className="max-w-md mx-auto px-4 pt-4">
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-yellow-100 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-lg">👤</span>
            </div>
            <div className="flex-1">
              <p className="text-gray-800 font-medium">{user.username}</p>
              <p className="text-gray-400 text-xs">你的最佳成绩将显示在这里</p>
            </div>
          </div>
        </div>
      )}

      {/* 排行榜内容 */}
      <main className="max-w-md mx-auto px-4 py-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">哄人排行榜</h2>
          <p className="text-gray-500 text-sm">看看谁是最强&quot;哄神&quot;！</p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-yellow-200 border-t-yellow-500" />
          </div>
        ) : (
          <>
            {/* 前三名特别展示 */}
            <div className="flex items-end justify-center gap-2 mb-6">
              {ranking.slice(0, 3).map((item, index) => (
                <div
                  key={item.rank}
                  className={`flex-1 rounded-2xl p-4 text-center border-2 ${getRankBg(item.rank)} ${
                    index === 0 ? 'order-2 -mt-4' : index === 1 ? 'order-1' : 'order-3'
                  }`}
                >
                  <div className="text-3xl mb-1">{getRankEmoji(item.rank)}</div>
                  <p className="text-sm font-bold text-gray-800 truncate">{item.username}</p>
                  <p className="text-xs text-gray-500 mt-1">{item.winCount}次毕业</p>
                </div>
              ))}
            </div>

            {/* 排行榜列表 */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {ranking.map((item, index) => (
                <div
                  key={item.rank}
                  className={`flex items-center gap-3 p-4 ${
                    index !== ranking.length - 1 ? 'border-b border-gray-100' : ''
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    item.rank <= 3 ? 'bg-yellow-100 text-yellow-600' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {item.rank <= 3 ? getRankEmoji(item.rank) : item.rank}
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-800 font-medium">{item.username}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-blue-500 font-bold">{item.winCount}次</p>
                    <p className="text-gray-400 text-xs">毕业</p>
                  </div>
                </div>
              ))}
            </div>

            {/* 提示 */}
            <div className="mt-6 text-center">
              <p className="text-gray-400 text-sm">
                完成游戏并将愤怒值降为0即可上榜 🎉
              </p>
            </div>
          </>
        )}
      </main>

      {/* 底部装饰 */}
      <div className="h-20" />
    </div>
  );
}

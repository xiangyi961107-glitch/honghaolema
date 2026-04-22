'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface GameRecord {
  id: number;
  userId: number;
  girlfriendType: string;
  angryScore: number;
  conversationCount: number;
  result: boolean;
  rating: string;
  playedAt: string;
}

interface User {
  id: number;
  username: string;
}

const ratingLabels: Record<string, { label: string; color: string; emoji: string }> = {
  graduate: { label: '毕业', color: 'bg-green-100 text-green-700', emoji: '🎓' },
  excellent: { label: '优秀', color: 'bg-blue-100 text-blue-700', emoji: '⭐' },
  good: { label: '良好', color: 'bg-yellow-100 text-yellow-700', emoji: '👍' },
  passed: { label: '及格', color: 'bg-orange-100 text-orange-700', emoji: '💪' },
  failed: { label: '不及格', color: 'bg-red-100 text-red-700', emoji: '😢' },
};

const characterNames: Record<string, string> = {
  'xiao-ling': '小玲',
  'xiao-mei': '小美',
  'xiao-qiu': '小秋',
  'xiao-xin': '小欣',
};

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 检查登录状态
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchRecords(parsedUser.id);
    } catch (e) {
      router.push('/login');
    }
  }, []);

  const fetchRecords = async (userId: number) => {
    try {
      const res = await fetch(`/api/game-record?userId=${userId}`);
      const data = await res.json();

      if (data.error) {
        console.error('获取记录失败:', data.error);
        setRecords([]);
      } else {
        setRecords(data.records || []);
      }
    } catch (error) {
      console.error('获取游戏记录失败:', error);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/');
  };

  // 计算统计数据
  const totalGames = records.length;
  const graduatedGames = records.filter((r) => r.result).length;
  const graduateRate = totalGames > 0 ? ((graduatedGames / totalGames) * 100).toFixed(1) : '0';
  const avgRounds = totalGames > 0
    ? (records.reduce((sum, r) => sum + r.conversationCount, 0) / totalGames).toFixed(1)
    : '0';

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50">
      {/* 头部 */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-lg font-bold text-gray-800">我的主页</h1>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-500 hover:text-red-500 transition-colors"
          >
            退出登录
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* 用户信息卡片 */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">{user?.username}</h2>
              <p className="text-gray-500 text-sm">哄人修炼中</p>
            </div>
          </div>
        </div>

        {/* 统计数据卡片 */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow p-4 text-center">
            <div className="text-3xl font-bold text-purple-600">{totalGames}</div>
            <div className="text-gray-500 text-sm">总游戏次数</div>
          </div>
          <div className="bg-white rounded-xl shadow p-4 text-center">
            <div className="text-3xl font-bold text-green-600">{graduateRate}%</div>
            <div className="text-gray-500 text-sm">毕业率</div>
          </div>
          <div className="bg-white rounded-xl shadow p-4 text-center">
            <div className="text-3xl font-bold text-blue-600">{avgRounds}</div>
            <div className="text-gray-500 text-sm">平均回合数</div>
          </div>
        </div>

        {/* 历史记录列表 */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-bold text-gray-800">游戏记录</h3>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500">加载中...</div>
          ) : records.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-5xl mb-4">🎮</div>
              <p className="text-gray-500 mb-4">还没有游戏记录</p>
              <button
                onClick={() => router.push('/select')}
                className="px-6 py-2 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors"
              >
                开始游戏
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {records.map((record) => {
                const rating = ratingLabels[record.rating] || ratingLabels.failed;
                const characterName = characterNames[record.girlfriendType] || record.girlfriendType;

                return (
                  <div key={record.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className="text-lg">{record.result ? '🎉' : '😢'}</span>
                        <span className="font-medium text-gray-800">{characterName}</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${rating.color}`}>
                          {rating.emoji} {rating.label}
                        </span>
                      </div>
                      <span className="text-sm text-gray-400">
                        {new Date(record.playedAt).toLocaleDateString('zh-CN')}
                      </span>
                    </div>
                    <div className="flex gap-4 text-sm text-gray-500">
                      <span>回合数: {record.conversationCount}</span>
                      <span>最终愤怒值: {record.angryScore}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

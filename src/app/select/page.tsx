'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CHARACTER_LIST } from '@/lib/characters';
import { CharacterType } from '@/lib/types';
import { canPlay, getRemainingPlayCount, DAILY_LIMIT_MESSAGE } from '@/lib/storage';

export default function SelectPage() {
  const router = useRouter();
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterType | null>(null);
  const [remainingCount, setRemainingCount] = useState(10);
  const [isLimited, setIsLimited] = useState(false);

  useEffect(() => {
    const checkCanPlay = () => {
      if (!canPlay()) {
        setIsLimited(true);
      }
      setRemainingCount(getRemainingPlayCount());
    };
    checkCanPlay();
  }, []);

  const handleStart = () => {
    if (selectedCharacter) {
      router.push(`/game?character=${selectedCharacter}`);
    }
  };

  if (isLimited) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex flex-col items-center justify-center px-6">
        <div className="text-6xl mb-6">😢</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-4">今日次数已用完</h1>
        <p className="text-gray-500 text-center mb-8 max-w-xs">
          {DAILY_LIMIT_MESSAGE}
        </p>
        <Link href="/">
          <button className="px-6 py-3 bg-gray-200 text-gray-700 font-medium rounded-full hover:bg-gray-300 transition-colors">
            返回首页
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pb-8">
      {/* 顶部 */}
      <div className="sticky top-0 bg-white/80 backdrop-blur-md z-10 border-b border-blue-100">
        <div className="max-w-md mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-gray-500 hover:text-gray-700 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-lg font-bold text-gray-800">选择女朋友类型</h1>
          <div className="text-sm text-blue-500 font-medium">
            剩余 {remainingCount} 次
          </div>
        </div>
      </div>

      {/* 角色列表 */}
      <div className="max-w-md mx-auto px-6 py-6">
        <p className="text-gray-500 text-sm mb-4 text-center">
          选择你要哄的女朋友类型，开始你的修炼之路！
        </p>

        <div className="grid grid-cols-2 gap-4">
          {CHARACTER_LIST.map((character) => (
            <button
              key={character.id}
              onClick={() => setSelectedCharacter(character.id)}
              className={`p-4 rounded-2xl transition-all duration-200 ${
                selectedCharacter === character.id
                  ? 'bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-lg transform scale-105'
                  : 'bg-white shadow hover:shadow-md'
              }`}
            >
              <div className={`text-4xl mb-2 ${selectedCharacter === character.id ? 'animate-bounce' : ''}`}>
                {character.emoji}
              </div>
              <div className={`font-bold mb-1 ${selectedCharacter === character.id ? 'text-white' : 'text-gray-800'}`}>
                {character.name}
              </div>
              <div className={`text-xs ${selectedCharacter === character.id ? 'text-blue-100' : 'text-gray-400'}`}>
                {character.description}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 开始按钮 */}
      <div className="max-w-md mx-auto px-6 mt-6">
        <button
          onClick={handleStart}
          disabled={!selectedCharacter}
          className={`w-full py-4 font-bold text-lg rounded-full shadow-lg transition-all duration-200 ${
            selectedCharacter
              ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:shadow-xl transform hover:scale-105'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {selectedCharacter ? '开始哄她 💕' : '请先选择一个类型'}
        </button>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { getRatingByAngryValue, GAME_END_OPTIONS } from '@/lib/game-config';
import { CHARACTERS, CharacterType } from '@/lib/characters';

interface User {
  id: number;
  username: string;
}

interface ResultModalProps {
  angryValue: number;
  rounds: number;
  character: CharacterType;
  user: User | null;
  onReplay: () => void;
  onExit: () => void;
}

export default function ResultModal({
  angryValue,
  rounds,
  character,
  user,
  onReplay,
  onExit,
}: ResultModalProps) {
  const rating = getRatingByAngryValue(angryValue);
  const options = GAME_END_OPTIONS[rating.level];
  const [showCert, setShowCert] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [certImageUrl, setCertImageUrl] = useState<string | null>(null);

  const characterConfig = CHARACTERS[character];
  const showCertificate = angryValue === 0;

  // 使用 Canvas 绘制证书图片
  const generateCertImage = async () => {
    setIsGenerating(true);

    try {
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        throw new Error('Canvas 2D context not available');
      }

      // 背景渐变
      const gradient = ctx.createLinearGradient(0, 0, 600, 400);
      gradient.addColorStop(0, '#fef3c7');
      gradient.addColorStop(1, '#fde68a');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 600, 400);

      // 边框
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 8;
      ctx.strokeRect(20, 20, 560, 360);

      // 虚线边框
      ctx.setLineDash([10, 5]);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 4;
      ctx.strokeRect(35, 35, 530, 330);
      ctx.setLineDash([]);

      // 标题
      ctx.fillStyle = '#d97706';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('男朋友哄人大作战', 300, 70);

      // 主标题
      ctx.fillStyle = '#b45309';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('《满分男友修炼手册·毕业篇》', 300, 115);

      // 分隔线
      ctx.strokeStyle = '#fcd34d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(100, 135);
      ctx.lineTo(500, 135);
      ctx.stroke();

      // 内容
      ctx.fillStyle = '#4b5563';
      ctx.font = '18px sans-serif';
      ctx.fillText('恭喜你成功哄好了她！', 300, 180);

      ctx.font = '16px sans-serif';
      ctx.fillText('用时 ' + rounds + ' 回合', 300, 220);

      // 日期
      const today = new Date();
      const dateStr = today.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      ctx.fillStyle = '#9ca3af';
      ctx.font = '14px sans-serif';
      ctx.fillText('获得日期：' + dateStr, 300, 260);

      // 奖杯 emoji
      ctx.font = '48px serif';
      ctx.fillText('🏆', 300, 330);

      // 转换为图片
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      setCertImageUrl(dataUrl);
    } catch (error) {
      console.error('生成图片失败:', error);
      alert('生成图片失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateCert = () => {
    setShowCert(true);
    generateCertImage();
  };

  const handleSaveImage = () => {
    if (!certImageUrl) return;

    const link = document.createElement('a');
    link.download = `哄好了没-毕业证书-${Date.now()}.png`;
    link.href = certImageUrl;
    link.click();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
        {/* 标题 */}
        <div className="text-center mb-6">
          <div className="text-5xl mb-4">{rating.level === 'graduate' ? '🎉' : '💪'}</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{rating.title}</h2>
          <p className="text-gray-600">{rating.content}</p>
          <p className="text-sm text-gray-400 mt-2">
            {characterConfig.name} | 用了 {rounds} 回合 | 最终愤怒值 {angryValue}
          </p>
        </div>

        {/* 操作按钮 */}
        <div className="space-y-3">
          {/* 毕业证书按钮 - 只在毕业时显示 */}
          {showCertificate && !showCert && (
            <button
              onClick={handleGenerateCert}
              disabled={isGenerating}
              className="w-full py-3 bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-bold rounded-full hover:shadow-lg transition-all duration-200 disabled:opacity-50"
            >
              {isGenerating ? '生成中...' : '🎓 领取毕业证书'}
            </button>
          )}

          {/* 毕业证书预览区域 */}
          {showCert && (
            <div className="relative">
              {/* 证书预览 */}
              <div className="bg-gradient-to-br from-yellow-100 to-orange-50 rounded-xl p-6 text-center border-4 border-dashed border-yellow-300">
                <div className="text-xs text-orange-400 mb-2">男朋友哄人大作战</div>
                <h3 className="text-lg font-bold text-orange-600 mb-4">
                  《满分男友修炼手册·毕业篇》
                </h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>恭喜你成功哄好了她！</p>
                  <p>用时 {rounds} 回合</p>
                  <p className="text-xs text-gray-400">
                    获得日期：{new Date().toLocaleDateString('zh-CN')}
                  </p>
                </div>
                <div className="mt-4 text-4xl">🏆</div>
              </div>

              {/* 保存图片按钮 */}
              {certImageUrl ? (
                <button
                  onClick={handleSaveImage}
                  className="w-full mt-3 py-2 bg-green-500 text-white font-medium rounded-full hover:bg-green-600 transition-colors"
                >
                  📥 保存图片到本地
                </button>
              ) : (
                <button
                  onClick={generateCertImage}
                  disabled={isGenerating}
                  className="w-full mt-3 py-2 bg-blue-500 text-white font-medium rounded-full hover:bg-blue-600 transition-colors disabled:opacity-50"
                >
                  {isGenerating ? '生成中...' : '📥 保存图片'}
                </button>
              )}
            </div>
          )}

          {/* 再来一局和退出按钮 */}
          <div className="flex gap-3">
            {options.showReplay && (
              <button
                onClick={onReplay}
                className="flex-1 py-3 bg-pink-500 text-white font-bold rounded-full hover:bg-pink-600 transition-colors"
              >
                再来一局 🔄
              </button>
            )}
            <button
              onClick={onExit}
              className={`${
                options.showReplay ? 'flex-1' : 'w-full'
              } py-3 bg-gray-200 text-gray-700 font-medium rounded-full hover:bg-gray-300 transition-colors`}
            >
              返回首页
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

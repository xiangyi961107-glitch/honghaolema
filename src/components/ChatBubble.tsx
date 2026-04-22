'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { CharacterType } from '@/lib/types';
import { CHARACTERS } from '@/lib/characters';

interface ChatBubbleProps {
  id: string;
  content: string;
  isUser: boolean;
  character?: CharacterType;
  audioData?: string;
  audioLoading?: boolean;
  disabled?: boolean;
  // 全局播放控制
  playingId?: string | null;
  onPlayClick?: (id: string, audioData: string) => void;
}

export default function ChatBubble({
  id,
  content,
  isUser,
  character,
  audioData,
  audioLoading,
  disabled = false,
  playingId,
  onPlayClick,
}: ChatBubbleProps) {
  const isPlaying = playingId === id && !!audioData;
  const characterConfig = character ? CHARACTERS[character] : null;

  // 处理播放点击
  const handlePlayClick = useCallback(() => {
    if (!audioData || audioLoading || !onPlayClick) return;
    onPlayClick(id, audioData);
  }, [id, audioData, audioLoading, onPlayClick]);

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in`}>
      {/* AI 头像 */}
      {!isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full overflow-hidden bg-blue-100 flex items-center justify-center mr-2 shadow-sm">
          {characterConfig?.avatar ? (
            <Image
              src={characterConfig.avatar}
              alt={characterConfig.name}
              width={40}
              height={40}
              className="w-full h-full object-cover"
              unoptimized
            />
          ) : (
            <span className="text-2xl">{characterConfig?.emoji || '👧'}</span>
          )}
        </div>
      )}

      {/* 消息气泡 */}
      <div
        className={`max-w-[70%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-green-500 text-white rounded-br-md'
            : 'bg-white text-gray-800 rounded-bl-md shadow-sm'
        }`}
      >
        {/* 消息内容 */}
        <div className="flex items-end gap-2">
          <p className="whitespace-pre-wrap flex-1 leading-relaxed">{content}</p>

          {/* 音频按钮 - 仅AI消息显示 */}
          {!isUser && (
            <button
              onClick={handlePlayClick}
              disabled={audioLoading || disabled || !audioData}
              className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                audioLoading
                  ? 'bg-gray-100 cursor-wait'
                  : isPlaying
                  ? 'bg-blue-100 text-blue-600'
                  : audioData
                  ? 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                  : 'bg-gray-100 text-gray-300'
              }`}
              title={audioLoading ? '生成中...' : audioData ? '点击播放' : '等待生成'}
            >
              {audioLoading ? (
                <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : isPlaying ? (
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>

      {/* 用户头像 */}
      {isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full overflow-hidden bg-blue-100 flex items-center justify-center ml-2 shadow-sm">
          <Image
            src="/avatar-user.png"
            alt="我"
            width={40}
            height={40}
            className="w-full h-full object-cover"
            unoptimized
          />
        </div>
      )}
    </div>
  );
}

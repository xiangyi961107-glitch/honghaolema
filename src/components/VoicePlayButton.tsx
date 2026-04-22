'use client';

import { useState, useRef, useEffect } from 'react';

interface VoicePlayButtonProps {
  messageId: string;
  audioUrl?: string;
  audioLoading?: boolean;
  onGenerateAudio: (messageId: string) => void;
  disabled?: boolean;
}

export default function VoicePlayButton({
  messageId,
  audioUrl,
  audioLoading,
  onGenerateAudio,
  disabled = false,
}: VoicePlayButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.onended = () => {
        setIsPlaying(false);
      };
    }
  }, []);

  const handlePlay = async () => {
    // 如果还没有音频，先请求生成
    if (!audioUrl && !audioLoading) {
      onGenerateAudio(messageId);
      return;
    }

    // 如果音频正在加载，不操作
    if (audioLoading) {
      return;
    }

    // 播放音频
    if (audioRef.current && audioUrl) {
      if (isPlaying) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        setIsPlaying(false);
      } else {
        audioRef.current.src = audioUrl;
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  return (
    <div className="mt-2">
      <button
        onClick={handlePlay}
        disabled={disabled}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-all ${
          audioLoading
            ? 'bg-gray-100 text-gray-400 cursor-wait'
            : isPlaying
            ? 'bg-pink-100 text-pink-600'
            : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {audioLoading ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span>生成中...</span>
          </>
        ) : isPlaying ? (
          <>
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <rect x="6" y="4" width="4" height="16" />
              <rect x="14" y="4" width="4" height="16" />
            </svg>
            <span>暂停</span>
          </>
        ) : audioUrl ? (
          <>
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
            <span>播放语音</span>
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
            <span>点击听语音</span>
          </>
        )}
      </button>
      <audio ref={audioRef} />
    </div>
  );
}

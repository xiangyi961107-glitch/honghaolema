'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CharacterType, Message } from '@/lib/types';
import { CHARACTERS } from '@/lib/characters';
import { INITIAL_ANGRY_VALUE, MAX_ROUNDS, getRatingByAngryValue } from '@/lib/game-config';
import { consumePlayCount, saveGameHistory } from '@/lib/storage';
import ResultModal from '@/components/ResultModal';
import ChatBubble from '@/components/ChatBubble';

function GameContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const character = searchParams.get('character') as CharacterType;

  const [angryValue, setAngryValue] = useState(INITIAL_ANGRY_VALUE);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [round, setRound] = useState(0);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'failed'>('playing');
  const [showAngryChange, setShowAngryChange] = useState<{ value: number; visible: boolean }>({
    value: 0,
    visible: false,
  });
  const [showResult, setShowResult] = useState(false);
  const [user, setUser] = useState<{ id: number; username: string } | null>(null);
  const [currentRecordId, setCurrentRecordId] = useState<number | null>(null); // 当前游戏记录ID
  const [hasStartedGame, setHasStartedGame] = useState(false); // 是否已开始游戏

  // 全局音频播放器状态
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 初始化全局音频元素
  useEffect(() => {
    if (typeof window !== 'undefined' && !audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.onended = () => setPlayingId(null);
      audioRef.current.onerror = () => setPlayingId(null);
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // 全局播放控制 - 切换不同音频时自动停止上一个
  const handlePlayAudio = useCallback((id: string, audioData: string) => {
    if (!audioRef.current) return;

    // 如果点击的是正在播放的音频，则停止
    if (playingId === id) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setPlayingId(null);
    } else {
      // 停止当前播放
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      // 播放新音频
      audioRef.current.src = audioData;
      audioRef.current.play().catch((err) => {
        console.error('Play failed:', err);
        setPlayingId(null);
      });
      setPlayingId(id);
    }
  }, [playingId]);

  const characterConfig = CHARACTERS[character];

  // 获取用户信息
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user');
      if (userData) {
        try {
          setUser(JSON.parse(userData));
        } catch (e) {
          console.error('解析用户信息失败:', e);
        }
      }
    }
  }, []);

  // 创建游戏记录
  const createGameRecord = async (userId: number, currentAngryValue: number, currentRound: number) => {
    try {
      const rating = getRatingByAngryValue(currentAngryValue);
      const res = await fetch('/api/game-record', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          girlfriendType: character,
          angryScore: currentAngryValue,
          conversationCount: currentRound,
          result: currentAngryValue === 0,
          rating: rating.level,
        }),
      });
      const data = await res.json();
      if (data.record?.id) {
        setCurrentRecordId(data.record.id);
      }
    } catch (error) {
      console.error('创建游戏记录失败:', error);
    }
  };

  // 更新游戏记录
  const updateGameRecord = async (recordId: number, currentAngryValue: number, currentRound: number) => {
    try {
      const rating = getRatingByAngryValue(currentAngryValue);
      await fetch(`/api/game-record?id=${recordId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          angryScore: currentAngryValue,
          conversationCount: currentRound,
          result: currentAngryValue === 0,
          rating: rating.level,
        }),
      });
    } catch (error) {
      console.error('更新游戏记录失败:', error);
    }
  };

  // 保存游戏记录（用于 beforeunload）
  const saveGameRecordOnExit = useCallback(() => {
    if (currentRecordId && user) {
      // 使用 sendBeacon 确保页面关闭时也能发送
      const data = JSON.stringify({
        angryScore: angryValue,
        conversationCount: round - 1,
        result: angryValue === 0,
        rating: getRatingByAngryValue(angryValue).level,
      });
      navigator.sendBeacon(`/api/game-record?id=${currentRecordId}&userId=${user.id}`, data);
    }
  }, [currentRecordId, user, angryValue, round]);

  // 页面离开时保存记录
  useEffect(() => {
    const handleBeforeUnload = () => {
      saveGameRecordOnExit();
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      // 组件卸载时也保存
      saveGameRecordOnExit();
    };
  }, [saveGameRecordOnExit]);

  // 生成语音
  const generateAudio = useCallback(
    async (messageId: string, text: string) => {
      // 检查是否已经有音频
      const existingMessage = messages.find((m) => m.id === messageId);
      if (existingMessage?.audioData || existingMessage?.audioLoading) {
        return;
      }

      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, audioLoading: true } : m))
      );

      try {
        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            character,
            text,
          }),
        });

        if (!response.ok) throw new Error('TTS failed');

        const data = await response.json();

        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId ? { ...m, audioData: data.audioData, audioLoading: false } : m
          )
        );
      } catch (error) {
        console.error('生成语音失败:', error);
        setMessages((prev) =>
          prev.map((m) => (m.id === messageId ? { ...m, audioLoading: false } : m))
        );
      }
    },
    [character]
  );

  // 初始化游戏
  useEffect(() => {
    if (!character) {
      router.push('/select');
      return;
    }

    const initGame = async () => {
      try {
        const response = await fetch('/api/init', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ character }),
        });

        if (!response.ok) throw new Error('初始化失败');

        const data = await response.json();

        const initMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: data.content,
          timestamp: Date.now(),
        };

        setMessages([initMessage]);
        setIsLoading(false);
        setRound(1);

        // 开场白生成后自动生成语音
        setTimeout(() => generateAudio(initMessage.id, initMessage.content), 100);
      } catch (error) {
        console.error('初始化失败:', error);
        const defaultContent = '哼，你还知道来找我啊？\n\n今天的事你给我好好反省反省！';
        const initMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: defaultContent,
          timestamp: Date.now(),
        };
        setMessages([initMessage]);
        setIsLoading(false);
        setRound(1);
        setTimeout(() => generateAudio(initMessage.id, defaultContent), 100);
      }
    };

    initGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [character, router]);

  // 滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 发送消息
  const handleSend = useCallback(async () => {
    if (!inputValue.trim() || isTyping || gameStatus !== 'playing') return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // 检查是否需要创建游戏记录（第一条消息时）
    if (user && !hasStartedGame) {
      setHasStartedGame(true);
      // 记录初始状态
      createGameRecord(user.id, angryValue, round);
    } else if (user && currentRecordId) {
      // 更新已有记录（记录回合数变化）
      updateGameRecord(currentRecordId, angryValue, round);
    }

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          character,
          messages,
          userMessage: inputValue.trim(),
          angryValue,
          round,
        }),
      });

      if (!response.ok) throw new Error('发送失败');

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content,
        angryChange: data.angryChange,
        timestamp: Date.now(),
      };

      const newAngryValue = Math.max(0, Math.min(100, angryValue + data.angryChange));

      setShowAngryChange({ value: data.angryChange, visible: true });
      setTimeout(() => {
        setShowAngryChange((prev) => ({ ...prev, visible: false }));
      }, 2000);

      setMessages((prev) => [...prev, assistantMessage]);
      setAngryValue(newAngryValue);
      setRound((prev) => prev + 1);
      setIsTyping(false);

      // AI回复后自动生成语音
      setTimeout(() => generateAudio(assistantMessage.id, data.content), 100);

      if (newAngryValue === 0) {
        setTimeout(() => {
          setGameStatus('won');
          setShowResult(true);
          consumePlayCount();
          saveGameHistory({
            date: new Date().toISOString(),
            character,
            finalAngryValue: newAngryValue,
            rounds: round,
          });
          // 更新游戏记录为最终结果
          if (user && currentRecordId) {
            updateGameRecord(currentRecordId, newAngryValue, round);
          }
        }, 1000);
      } else if (round >= MAX_ROUNDS && newAngryValue > 60) {
        setTimeout(() => {
          setGameStatus('failed');
          setShowResult(true);
          consumePlayCount();
          saveGameHistory({
            date: new Date().toISOString(),
            character,
            finalAngryValue: newAngryValue,
            rounds: MAX_ROUNDS,
          });
          // 更新游戏记录为最终结果
          if (user && currentRecordId) {
            updateGameRecord(currentRecordId, newAngryValue, MAX_ROUNDS);
          }
        }, 1000);
      } else if (round >= MAX_ROUNDS) {
        setTimeout(() => {
          setGameStatus(newAngryValue <= 60 ? 'won' : 'failed');
          setShowResult(true);
          consumePlayCount();
          saveGameHistory({
            date: new Date().toISOString(),
            character,
            finalAngryValue: newAngryValue,
            rounds: MAX_ROUNDS,
          });
          // 更新游戏记录为最终结果
          if (user && currentRecordId) {
            updateGameRecord(currentRecordId, newAngryValue, MAX_ROUNDS);
          }
        }, 1000);
      }

      inputRef.current?.focus();
    } catch (error) {
      console.error('发送消息失败:', error);
      setIsTyping(false);

      const defaultResponse = '你说的这些，我听进去了...（但我还在生气！）';
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: defaultResponse,
        angryChange: -3,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setAngryValue((prev) => Math.max(0, prev - 3));
      setRound((prev) => prev + 1);
      setTimeout(() => generateAudio(assistantMessage.id, defaultResponse), 100);
    }
  }, [inputValue, isTyping, gameStatus, character, angryValue, round, generateAudio]);

  const quickReplies = ['对不起', '抱抱', '爱你'];

  const handleQuickReply = (text: string) => {
    setInputValue(text);
    handleSend();
  };

  const getMoodEmoji = () => {
    if (angryValue <= 10) return '😊';
    if (angryValue <= 30) return '🙂';
    if (angryValue <= 60) return '😐';
    return '😡';
  };

  const handleBack = () => {
    router.push('/select');
  };

  const handleReplay = () => {
    setShowResult(false);
    router.push(`/game?character=${character}`);
  };

  const handleExit = () => {
    router.push('/');
  };

  if (!character) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* 顶部状态栏 */}
      <div className="sticky top-0 bg-white shadow-sm z-10">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={handleBack}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-2xl">{characterConfig.emoji}</span>
            <span className="font-bold text-gray-800">{characterConfig.name}</span>
          </div>

          <div className="w-6" />
        </div>

        {/* 愤怒值进度条 */}
        <div className="max-w-md mx-auto px-4 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">{getMoodEmoji()}</span>
            <div className="flex-1 h-2.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-500 transition-all duration-500"
                style={{ width: `${angryValue}%` }}
              />
            </div>
            <span className="text-sm font-bold text-gray-600 w-8">{angryValue}</span>
          </div>
        </div>
      </div>

      {/* 愤怒值变化动画 */}
      {showAngryChange.visible && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-20 animate-float-up">
          <div
            className={`px-4 py-2 rounded-full shadow-lg text-white font-bold ${
              showAngryChange.value < 0 ? 'bg-green-500' : 'bg-red-500'
            }`}
          >
            {showAngryChange.value > 0 ? '😡 ' : '😤 '}
            {showAngryChange.value > 0 ? '+' : ''}
            {showAngryChange.value}
          </div>
        </div>
      )}

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto max-w-md mx-auto w-full">
        <div className="p-4 space-y-4">
          {messages.map((message) => (
            <ChatBubble
              key={message.id}
              id={message.id}
              content={message.content}
              isUser={message.role === 'user'}
              character={character}
              audioData={message.audioData}
              audioLoading={message.audioLoading}
              playingId={playingId}
              onPlayClick={handlePlayAudio}
            />
          ))}

          {isTyping && (
            <div className="flex justify-start animate-fade-in">
              <div className="flex items-end gap-2">
                <div className="w-10 h-10 rounded-full overflow-hidden bg-blue-100 flex items-center justify-center text-2xl mr-2 shadow-sm">
                  {characterConfig.avatar ? (
                    <img
                      src={characterConfig.avatar}
                      alt={characterConfig.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    characterConfig.emoji
                  )}
                </div>
                <div className="bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                  <div className="flex items-center gap-1 mb-1.5">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <p className="text-sm text-gray-500 font-medium">{characterConfig.name} 正在输入...</p>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 输入区域 */}
      {gameStatus === 'playing' && (
        <div className="bg-white border-t border-gray-200">
          {/* 快捷回复 */}
          <div className="max-w-md mx-auto px-4 py-2 flex gap-2 overflow-x-auto">
            {quickReplies.map((text) => (
              <button
                key={text}
                onClick={() => handleQuickReply(text)}
                disabled={isTyping}
                className="px-4 py-1.5 text-sm bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {text}
              </button>
            ))}
          </div>

          {/* 输入框 */}
          <div className="max-w-md mx-auto px-4 pb-4 pt-2">
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="输入哄她的话..."
                disabled={isTyping}
                className="flex-1 px-4 py-3 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isTyping}
                className="p-3 bg-blue-500 text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 结果弹窗 */}
      {showResult && (
        <ResultModal
          angryValue={angryValue}
          rounds={round - 1}
          character={character}
          user={user}
          onReplay={handleReplay}
          onExit={handleExit}
        />
      )}

      <style jsx global>{`
        @keyframes float-up {
          0% {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateX(-50%) translateY(-30px);
          }
        }
        .animate-float-up {
          animation: float-up 2s ease-out forwards;
        }
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500">加载中...</p>
      </div>
    </div>
  );
}

export default function GamePage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <GameContent />
    </Suspense>
  );
}

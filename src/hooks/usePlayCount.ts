'use client';

import { useState, useEffect, useCallback } from 'react';

const MAX_PLAYS_PER_DAY = 50;
const STORAGE_KEY = 'huanhao_play_count';

function getTodayKey(): string {
  return new Date().toISOString().split('T')[0];
}

interface PlayCountData {
  date: string;
  count: number;
}

export function usePlayCount() {
  const [remaining, setRemaining] = useState(MAX_PLAYS_PER_DAY);
  const [isLoading, setIsLoading] = useState(true);

  const getItem = useCallback((key: string): string | null => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(key);
  }, []);

  const setItem = useCallback((key: string, value: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(key, value);
  }, []);

  useEffect(() => {
    const today = getTodayKey();
    const playData = getItem(STORAGE_KEY);
    const parsed: PlayCountData = playData ? JSON.parse(playData) : { date: today, count: 0 };

    if (parsed.date !== today) {
      // 新的一天，重置次数
      setRemaining(MAX_PLAYS_PER_DAY);
      setItem(STORAGE_KEY, JSON.stringify({ date: today, count: 0 }));
    } else {
      setRemaining(Math.max(0, MAX_PLAYS_PER_DAY - parsed.count));
    }

    setIsLoading(false);
  }, [getItem, setItem]);

  const canPlay = remaining > 0;

  const consumePlayCount = useCallback(() => {
    const today = getTodayKey();
    const playData = getItem(STORAGE_KEY);
    const parsed: PlayCountData = playData ? JSON.parse(playData) : { date: today, count: 0 };

    if (parsed.date !== today) {
      // 新的一天
      parsed.date = today;
      parsed.count = 0;
    }

    parsed.count += 1;
    setItem(STORAGE_KEY, JSON.stringify(parsed));
    setRemaining(Math.max(0, MAX_PLAYS_PER_DAY - parsed.count));
  }, [getItem, setItem]);

  return {
    remaining,
    isLoading,
    canPlay,
    consumePlayCount,
  };
}

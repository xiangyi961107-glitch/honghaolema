import { LocalStorageData, GameHistory } from './types';
import { MAX_DAILY_PLAY_COUNT } from './game-config';

const STORAGE_KEY = 'hongranhaomei_data';

function getTodayDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function getLocalStorageData(): LocalStorageData {
  if (typeof window === 'undefined') {
    return { playCount: 0, lastPlayDate: '', history: [] };
  }

  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    return { playCount: 0, lastPlayDate: '', history: [] };
  }

  try {
    const parsed = JSON.parse(data) as LocalStorageData;
    const today = getTodayDate();

    // 如果不是今天，重置次数
    if (parsed.lastPlayDate !== today) {
      parsed.playCount = 0;
      parsed.lastPlayDate = today;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }

    return parsed;
  } catch {
    return { playCount: 0, lastPlayDate: '', history: [] };
  }
}

export function canPlay(): boolean {
  const data = getLocalStorageData();
  return data.playCount < MAX_DAILY_PLAY_COUNT;
}

export function consumePlayCount(): boolean {
  if (!canPlay()) return false;

  const data = getLocalStorageData();
  data.playCount += 1;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return true;
}

export function getRemainingPlayCount(): number {
  const data = getLocalStorageData();
  return Math.max(0, MAX_DAILY_PLAY_COUNT - data.playCount);
}

export const DAILY_LIMIT_MESSAGE = '今日次数已用完 ~ 去复习一下哄人技巧，明天再来挑战吧！';

export function saveGameHistory(history: GameHistory): void {
  const data = getLocalStorageData();
  data.history.unshift(history);
  // 只保留最近10条记录
  if (data.history.length > 10) {
    data.history = data.history.slice(0, 10);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

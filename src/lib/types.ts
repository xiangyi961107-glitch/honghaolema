// 角色类型
export type CharacterType = 'mengmei' | 'yujie' | 'aojiao' | 'gaoling' | 'xiaozuojing' | 'lixingpai';

// 角色配置
export interface CharacterConfig {
  id: CharacterType;
  name: string;
  emoji: string;
  description: string;
  avatar: string;
}

// 消息类型
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  angryChange?: number;
  timestamp: number;
  audioData?: string;
  audioLoading?: boolean;
}

// 游戏状态
export interface GameState {
  character: CharacterType;
  angryValue: number;
  messages: Message[];
  round: number;
  status: 'playing' | 'won' | 'failed';
}

// 评级结果
export interface RatingResult {
  level: 'graduate' | 'excellent' | 'good' | 'pass' | 'fail';
  title: string;
  content: string;
}

// 本地存储数据
export interface LocalStorageData {
  playCount: number;
  lastPlayDate: string;
  history: GameHistory[];
}

// 游戏历史记录
export interface GameHistory {
  date: string;
  character: CharacterType;
  finalAngryValue: number;
  rounds: number;
}

// API 请求类型
export interface ChatRequest {
  character: CharacterType;
  messages: Message[];
  userMessage: string;
}

// API 响应类型
export interface ChatResponse {
  content: string;
  angryChange: number;
}

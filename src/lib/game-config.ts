import { RatingResult } from './types';

export const RATING_MESSAGES: Record<string, RatingResult> = {
  graduate: {
    level: 'graduate',
    title: '🎉 毕业啦！',
    content: '恭喜你成功哄好了她！满分男友修炼手册·毕业篇达成！',
  },
  excellent: {
    level: 'excellent',
    title: '🌟 非常优秀',
    content: '差一点就完美毕业了！她其实已经没那么生气了~',
  },
  good: {
    level: 'good',
    title: '💪 优秀',
    content: '做得不错！她感受到了你的用心，继续加油！',
  },
  pass: {
    level: 'pass',
    title: '🤔 及格了',
    content: '勉强及格，但还有进步空间哦，多想想她的感受~',
  },
  fail: {
    level: 'fail',
    title: '📚 再进修一下',
    content: '今天的状态不太对，建议去复习一下哄人技巧，明天再来！',
  },
};

export function getRatingByAngryValue(angryValue: number): RatingResult {
  if (angryValue === 0) {
    return RATING_MESSAGES.graduate;
  } else if (angryValue <= 10) {
    return RATING_MESSAGES.excellent;
  } else if (angryValue <= 30) {
    return RATING_MESSAGES.good;
  } else if (angryValue <= 60) {
    return RATING_MESSAGES.pass;
  } else {
    return RATING_MESSAGES.fail;
  }
}

// 每日次数上限
export const MAX_DAILY_PLAY_COUNT = 50;

// 最大回合数
export const MAX_ROUNDS = 20;

// 初始愤怒值
export const INITIAL_ANGRY_VALUE = 100;

// 次数用完提示
export const DAILY_LIMIT_MESSAGE = '今日次数已用完 ~ 去复习一下哄人技巧，明天再来挑战吧！';

// 游戏结束选项
export const GAME_END_OPTIONS = {
  graduate: {
    showReplay: true,
    showExit: true,
  },
  excellent: {
    showReplay: true,
    showExit: true,
  },
  good: {
    showReplay: true,
    showExit: true,
  },
  pass: {
    showReplay: true,
    showExit: true,
  },
  fail: {
    showReplay: false,
    showExit: true,
  },
};

# 哄好了没 - 哄人模拟器

## 项目简介

"哄好了没"是一款 AI 哄人模拟器游戏，玩家扮演男朋友角色，通过聊天哄自己的女朋友开心。

### 核心玩法

1. **选择角色**：从 6 种性格类型中选择女朋友的性格
2. **聊天哄人**：通过发送消息降低她的愤怒值
3. **达成目标**：将愤怒值从 100 降到 0 即为毕业

---

## 游戏规则

### 愤怒值系统

| 愤怒值 | 评级 | 说明 |
|--------|------|------|
| 0 | 🎉 毕业 | 完美哄好，满分男友 |
| 1-10 | 🌟 非常优秀 | 差一点就完美 |
| 11-30 | 💪 优秀 | 做得很不错 |
| 31-60 | 🤔 及格了 | 勉强通过 |
| 61-100 | 📚 再进修 | 需要继续努力 |

### 游戏参数

- **初始愤怒值**：100
- **最大回合数**：20 回合
- **每日游戏次数**：50 次（次日重置）

### 游戏结束条件

1. **胜利**：愤怒值降到 0 → 毕业
2. **回合耗尽**：
   - 愤怒值 ≤ 60 → 胜利（勉强及格）
   - 愤怒值 > 60 → 失败

---

## 角色系统

### 6 种角色类型

| ID | 名称 | Emoji | 性格特点 |
|----|------|-------|----------|
| `mengmei` | 萌妹 | 🥰 | 撒娇可爱，偶尔小脾气 |
| `yujie` | 御姐 | 😏 | 成熟理性，不轻易表达 |
| `aojiao` | 傲娇 | 😤 | 口是心非，嘴硬心软 |
| `gaoling` | 高冷 | 😐 | 冷淡话少，难以接近 |
| `xiaozuojing` | 小作精 | 😾 | 各种小情绪，爱吃醋 |
| `lixingpai` | 理性派 | 🤔 | 讲道理，喜欢分析问题 |

---

## 页面结构

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 首页 | 游戏介绍、开始游戏入口 |
| `/select` | 角色选择 | 选择女朋友性格类型 |
| `/game?character=xxx` | 游戏页面 | 聊天哄人主界面 |
| `/ranking` | 排行榜 | 玩家成绩排名 |
| `/profile` | 个人主页 | 用户历史记录、统计 |
| `/blog` | 哄人攻略 | AI 生成的攻略文章 |
| `/login` | 登录页 | 用户登录 |
| `/register` | 注册页 | 新用户注册 |

---

## 技术架构

### 技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **Database**: Supabase (PostgreSQL)
- **AI**: 豆包大模型 (LLMClient)

### 目录结构

```
src/
├── app/                          # 页面路由
│   ├── api/                      # API 接口
│   │   ├── auth/                 # 认证相关
│   │   │   ├── login/            # 登录
│   │   │   └── register/         # 注册
│   │   ├── chat/                 # 游戏聊天
│   │   ├── init/                 # 游戏初始化
│   │   ├── tts/                  # 语音合成
│   │   ├── game-record/          # 游戏记录
│   │   └── blog/                # 博客文章
│   ├── game/                     # 游戏页面
│   ├── select/                   # 角色选择
│   ├── ranking/                  # 排行榜
│   ├── profile/                  # 个人主页
│   ├── blog/                    # 攻略文章
│   ├── login/                   # 登录页
│   └── register/                # 注册页
├── components/                   # 组件
│   ├── ResultModal.tsx          # 游戏结果弹窗
│   └── ChatBubble.tsx           # 聊天气泡
├── lib/                         # 核心库
│   ├── characters.ts            # 角色配置
│   ├── game-config.ts           # 游戏配置
│   ├── types.ts                # TypeScript 类型
│   └── storage.ts              # 本地存储
└── storage/                     # 存储层
    └── database/               # Supabase 数据库
```

---

## 核心模块

### 1. 游戏核心 (`game-config.ts`)

```typescript
// 关键配置
INITIAL_ANGRY_VALUE = 100   // 初始愤怒值
MAX_ROUNDS = 20             // 最大回合数
MAX_DAILY_PLAY_COUNT = 50  // 每日次数

// 评级函数
getRatingByAngryValue(angryValue) → RatingResult
```

### 2. 角色系统 (`characters.ts`)

```typescript
CHARACTERS: Record<CharacterType, CharacterConfig>
CHARACTER_PROMPTS: Record<CharacterType, string>  // AI 系统提示词
```

### 3. 类型定义 (`types.ts`)

```typescript
CharacterType = 'mengmei' | 'yujie' | 'aojiao' | 'gaoling' | 'xiaozuojing' | 'lixingpai'
Message = { id, role, content, angryChange?, timestamp, audioData? }
GameState = { character, angryValue, messages, round, status }
```

---

## 数据库表

### users 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL | 主键 |
| username | VARCHAR(50) | 用户名 |
| password_hash | VARCHAR(255) | 密码（bcrypt加密） |
| created_at | TIMESTAMP | 创建时间 |

### game_records 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL | 主键 |
| user_id | INTEGER | 用户ID |
| girlfriend_type | VARCHAR(50) | 角色类型 |
| angry_score | INTEGER | 最终愤怒值 |
| played_at | TIMESTAMP | 游戏时间 |
| conversation_count | INTEGER | 对话回合数 |
| result | BOOLEAN | 是否毕业 |
| rating | VARCHAR(20) | 评级 |

### articles 表

| 字段 | 类型 | 说明 |
|------|------|------|
| id | SERIAL | 主键 |
| title | VARCHAR(200) | 标题 |
| content | TEXT | 内容 |
| category | VARCHAR(50) | 分类 |
| created_at | TIMESTAMP | 创建时间 |

---

## API 接口

### 认证

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/auth/register` | POST | 用户注册 |
| `/api/auth/login` | POST | 用户登录 |

### 游戏

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/init` | POST | 初始化游戏，获取开场白 |
| `/api/chat` | POST | 发送消息，获取 AI 回复 |
| `/api/game-record` | POST | 保存游戏记录 |
| `/api/game-record` | GET | 获取用户记录列表 |
| `/api/game-record` | PUT | 更新游戏记录 |

### 内容

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/blog` | GET | 获取文章列表 |
| `/api/blog` | POST | 创建文章 |
| `/api/blog/generate` | POST | AI 生成文章 |
| `/api/tts` | POST | 文字转语音 |

---

## 用户状态

### 登录方式

- 使用 localStorage 持久化存储用户信息
- 登录状态无过期时间

### 差异化界面

| 状态 | 首页显示 | 功能入口 |
|------|----------|----------|
| 已登录 | 用户名 + 退出按钮 | 个人主页、排行榜 |
| 未登录 | 登录/注册按钮 | 登录提示 |

---

## 开发规范

### 包管理

**仅允许使用 pnpm**

```bash
pnpm add <package>       # 安装依赖
pnpm add -D <package>    # 安装开发依赖
pnpm install             # 安装所有依赖
```

### 编码规范

1. **TypeScript**：严格模式，禁止隐式 any
2. **Hydration 防范**：客户端动态数据使用 `useEffect` + `useState`
3. **组件规范**：优先使用 shadcn/ui 组件

### 禁止事项

- ❌ 禁止使用 npm 或 yarn
- ❌ 禁止硬编码域名（使用环境变量）
- ❌ 禁止在 JSX 中使用 `Date.now()`、`Math.random()` 等
- ❌ 禁止使用 `<head>` 标签（使用 metadata）

---

## 环境变量

| 变量 | 说明 |
|------|------|
| `DEPLOY_RUN_PORT` | 服务端口（默认 5000） |
| `COZE_PROJECT_DOMAIN_DEFAULT` | 访问域名 |
| `COZE_SUPABASE_URL` | Supabase 地址 |
| `COZE_SUPABASE_ANON_KEY` | Supabase 匿名密钥 |
| `COZE_SUPABASE_SERVICE_ROLE_KEY` | Supabase 服务密钥 |

---

## 常见问题

### Q: 游戏次数用完了怎么办？
A: 每日 50 次上限，次日 0 点自动重置。

### Q: 如何让愤怒值下降更快？
A: 根据角色性格选择合适的哄人方式，参考攻略文章。

### Q: 中途退出游戏会怎样？
A: 登录用户的游戏记录会自动保存。

### Q: 如何生成毕业证书？
A: 愤怒值降到 0 时，点击"领取毕业证书"按钮。

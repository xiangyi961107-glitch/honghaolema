'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CHARACTERS, CharacterType } from '@/lib/characters';
import { usePlayCount } from '@/hooks/usePlayCount';

interface BlogPost {
  id: number;
  title: string;
  summary: string;
  tags: string[];
  read_time: string;
  publishDate: string;
}

export default function BlogPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterType | null>(null);
  const { remaining, isLoading: countLoading, canPlay } = usePlayCount();

  // 从数据库获取文章
  useEffect(() => {
    async function fetchPosts() {
      try {
        // 先尝试迁移
        await fetch('/api/blog/migrate', { method: 'POST' });

        // 获取文章列表
        const res = await fetch('/api/blog');
        const data = await res.json();

        if (data.posts) {
          setPosts(data.posts);
        }
      } catch (error) {
        console.error('获取文章失败:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchPosts();
  }, []);

  const handleStartGame = () => {
    if (!selectedCharacter) {
      alert('请先选择一个女朋友性格');
      return;
    }
    router.push(`/game?character=${selectedCharacter}`);
  };

  const handleGenerateArticle = async () => {
    if (!confirm('确定要使用 AI 生成一篇新文章吗？')) return;

    const btn = document.getElementById('generate-btn');
    if (btn) {
      btn.textContent = '生成中...';
      btn.setAttribute('disabled', 'true');
    }

    try {
      const res = await fetch('/api/blog/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      const data = await res.json();

      if (data.error) {
        alert(data.error);
      } else {
        // 刷新文章列表
        const postsRes = await fetch('/api/blog');
        const postsData = await postsRes.json();
        if (postsData.posts) {
          setPosts(postsData.posts);
        }
        alert('文章生成成功！');
      }
    } catch (error) {
      console.error('生成文章失败:', error);
      alert('生成文章失败');
    } finally {
      if (btn) {
        btn.textContent = '🤖 AI 生成新文章';
        btn.removeAttribute('disabled');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-purple-50">
      {/* 顶部导航 */}
      <header className="bg-white/80 backdrop-blur-sm sticky top-0 z-50 border-b border-blue-100">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 text-gray-600 hover:text-blue-500 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm">返回</span>
            </Link>
            <h1 className="text-lg font-bold text-gray-800">哄人攻略</h1>
            <div className="w-16" />
          </div>
        </div>
      </header>

      {/* 主内容 */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* 标题区 */}
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-800 mb-3">💝 哄人攻略大全</h2>
          <p className="text-gray-500">学习这些技巧，让你成为哄人高手</p>
        </div>

        {/* 加载状态 */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-200 border-t-blue-500" />
          </div>
        ) : (
          <>
            {/* 文章列表 */}
            <div className="grid gap-6 md:grid-cols-2">
              {posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.id}`}
                  className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 border border-blue-100 hover:border-blue-300"
                >
                  {/* 标签 */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {(post.tags || []).slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* 标题 */}
                  <h3 className="text-lg font-bold text-gray-800 mb-2 group-hover:text-blue-500 transition-colors">
                    {post.title}
                  </h3>

                  {/* 摘要 */}
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                    {post.summary}
                  </p>

                  {/* 底部信息 */}
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>{post.publishDate}</span>
                    <span>{post.read_time}</span>
                  </div>

                  {/* 阅读更多指示 */}
                  <div className="mt-4 flex items-center gap-1 text-blue-500 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>阅读全文</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              ))}
            </div>

            {/* AI 生成按钮 */}
            <div className="mt-6 text-center">
              <button
                id="generate-btn"
                onClick={handleGenerateArticle}
                className="px-4 py-2 text-sm bg-purple-100 text-purple-600 rounded-full hover:bg-purple-200 transition-colors"
              >
                🤖 AI 生成新文章
              </button>
            </div>
          </>
        )}

        {/* 分隔线 */}
        <div className="my-12 flex items-center gap-4">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-blue-200 to-transparent" />
          <span className="text-gray-400 text-sm">学以致用</span>
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-blue-200 to-transparent" />
        </div>

        {/* 开始游戏入口 */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl p-8 text-white text-center">
          <h3 className="text-2xl font-bold mb-2">📚 学完了？来实战演练！</h3>
          <p className="text-white/80 mb-6">光看理论不够，还得实际练习一下</p>

          {/* 角色选择 */}
          <div className="mb-6">
            <p className="text-sm text-white/70 mb-3">选择一个女朋友性格：</p>
            <div className="flex flex-wrap justify-center gap-2">
              {(Object.keys(CHARACTERS) as CharacterType[]).map((key) => {
                const char = CHARACTERS[key];
                return (
                  <button
                    key={key}
                    onClick={() => setSelectedCharacter(key)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      selectedCharacter === key
                        ? 'bg-white text-blue-500 shadow-lg'
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    {char.emoji} {char.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 剩余次数 */}
          {!countLoading && (
            <p className="text-sm text-white/60 mb-4">
              今日剩余次数：{remaining} / 50
            </p>
          )}

          {/* 开始按钮 */}
          <button
            onClick={handleStartGame}
            disabled={!canPlay || !selectedCharacter}
            className="px-8 py-3 bg-white text-blue-500 font-bold rounded-full hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {!canPlay ? '今日次数已用完' : '开始练习'}
          </button>
        </div>
      </main>

      {/* 底部装饰 */}
      <div className="h-20" />
    </div>
  );
}

'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePlayCount } from '@/hooks/usePlayCount';

interface BlogPost {
  id: number;
  title: string;
  summary: string;
  content: string;
  tags: string[];
  read_time: string;
  publishDate: string;
}

interface RelatedPost {
  id: number;
  title: string;
  summary: string;
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function BlogPostPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<RelatedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const { remaining, isLoading: countLoading, canPlay } = usePlayCount();

  // 从数据库获取文章
  useEffect(() => {
    async function fetchPost() {
      try {
        const res = await fetch(`/api/blog/${id}`);
        const data = await res.json();

        if (data.error) {
          setPost(null);
        } else {
          setPost(data.post);
        }

        // 获取相关文章
        const listRes = await fetch('/api/blog');
        const listData = await listRes.json();
        if (listData.posts) {
          const related = listData.posts
            .filter((p: BlogPost) => p.id !== parseInt(id, 10))
            .slice(0, 2);
          setRelatedPosts(related);
        }
      } catch (error) {
        console.error('获取文章失败:', error);
        setPost(null);
      } finally {
        setLoading(false);
      }
    }

    fetchPost();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-200 border-t-blue-500" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">文章不存在</p>
          <Link href="/blog" className="text-blue-500 hover:underline">
            返回攻略列表
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-purple-50">
      {/* 顶部导航 */}
      <header className="bg-white/80 backdrop-blur-sm sticky top-0 z-50 border-b border-blue-100">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/blog" className="flex items-center gap-2 text-gray-600 hover:text-blue-500 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm">返回攻略</span>
            </Link>
            <h1 className="text-lg font-bold text-gray-800 truncate max-w-[200px]">{post.title}</h1>
            <div className="w-20" />
          </div>
        </div>
      </header>

      {/* 文章内容 */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* 文章头部 */}
        <article className="bg-white rounded-3xl p-8 shadow-sm border border-blue-100 mb-8">
          {/* 标签 */}
          <div className="flex flex-wrap gap-2 mb-4">
            {(post.tags || []).map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 text-xs bg-blue-100 text-blue-600 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* 标题 */}
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            {post.title}
          </h1>

          {/* 元信息 */}
          <div className="flex items-center gap-4 text-sm text-gray-400 mb-6 pb-6 border-b border-gray-100">
            <span>{post.publishDate}</span>
            <span>•</span>
            <span>{post.read_time}</span>
          </div>

          {/* 摘要 */}
          <p className="text-gray-600 mb-6 p-4 bg-blue-50 rounded-xl">
            {post.summary}
          </p>

          {/* 文章正文 */}
          <div
            className="prose-content text-gray-600 leading-relaxed"
            dangerouslySetInnerHTML={{
              __html: post.content
                .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold text-gray-800 mt-8 mb-4">$1</h1>')
                .replace(/^## (.+)$/gm, '<h2 class="text-xl font-bold text-gray-800 mt-6 mb-3">$1</h2>')
                .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold text-gray-700 mt-4 mb-2">$1</h3>')
                .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-gray-900">$1</strong>')
                .replace(/\n\n/g, '</p><p class="mb-4">')
                .replace(/\n/g, '<br/>')
            }}
          />

          {/* 底部装饰 */}
          <div className="mt-8 pt-6 border-t border-gray-100 text-center">
            <p className="text-gray-400 text-sm">学到了吗？</p>
            <p className="text-2xl mt-2">💝</p>
          </div>
        </article>

        {/* 相关推荐 */}
        <div className="mb-8">
          <h3 className="text-lg font-bold text-gray-800 mb-4">相关推荐</h3>
          <div className="grid gap-3">
            {relatedPosts.map((relatedPost) => (
              <Link
                key={relatedPost.id}
                href={`/blog/${relatedPost.id}`}
                className="bg-white rounded-xl p-4 border border-blue-100 hover:border-blue-300 transition-colors flex items-center gap-4"
              >
                <div className="flex-1">
                  <h4 className="font-medium text-gray-800 hover:text-blue-500 transition-colors">
                    {relatedPost.title}
                  </h4>
                  <p className="text-sm text-gray-400 mt-1 line-clamp-1">
                    {relatedPost.summary}
                  </p>
                </div>
                <svg className="w-5 h-5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            ))}
          </div>
        </div>

        {/* 开始游戏 */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl p-6 text-white text-center">
          <h3 className="text-lg font-bold mb-2">📚 学以致用，去游戏里练习吧！</h3>
          {!countLoading && (
            <p className="text-white/60 text-sm mb-4">
              今日剩余次数：{remaining} / 50
            </p>
          )}
          <button
            onClick={() => router.push('/blog')}
            disabled={!canPlay}
            className="px-6 py-2 bg-white text-blue-500 font-bold rounded-full hover:shadow-lg transition-all disabled:opacity-50"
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

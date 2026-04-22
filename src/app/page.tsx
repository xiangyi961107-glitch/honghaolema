"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface User {
    id: number;
    username: string;
}

export default function Home() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const userStr = localStorage.getItem("user");

        if (userStr) {
            try {
                setUser(JSON.parse(userStr));
            } catch {
                localStorage.removeItem("user");
            }
        }

        setMounted(true);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("user");
        setUser(null);
        router.push("/");
    };

    if (!mounted) {
        return (
            <div
                className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center">
                <div className="animate-pulse">
                    <div className="w-24 h-24 bg-blue-100 rounded-full mb-4 mx-auto" />
                    <div className="h-8 bg-blue-100 rounded w-48 mx-auto" />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
            {}
            <div className="max-w-md mx-auto px-4 pt-4">
                {user ? <div
                    className="flex items-center justify-between bg-white rounded-full px-4 py-2 shadow-sm">
                    <div className="flex items-center gap-2">
                        <div
                            className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-sm">👤</span>
                        </div>
                        <span className="text-gray-700 text-sm font-medium">{user.username}</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="text-gray-400 text-sm hover:text-blue-500">退出
                                    </button>
                </div> : <div className="flex items-center justify-end gap-2">
                    <Link href="/login" className="text-gray-500 text-sm hover:text-blue-500">登录
                                    </Link>
                    <span className="text-gray-300">|</span>
                    <Link
                        href="/register"
                        className="text-blue-500 text-sm font-medium hover:text-blue-600">注册
                                    </Link>
                </div>}
            </div>
            {}
            <div className="flex flex-col items-center pt-8 pb-8">
                <div className="relative mb-4">
                    <Image
                        src="/logo.png"
                        alt="哄好了没 Logo"
                        width={120}
                        height={120}
                        className="rounded-full shadow-lg"
                        priority />
                </div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">哄好了没？
                            </h1>
                <p className="text-gray-500 text-sm">男朋友哄人大作战</p>
                {user && <p className="text-blue-500 text-sm mt-2">欢迎回来，{user.username}！
                              </p>}
            </div>
            {}
            <div className="max-w-md mx-auto px-6 py-8">
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <span className="text-2xl">🎮</span>游戏玩法
                                  </h2>
                    <ul className="space-y-3">
                        <li className="flex items-start gap-3">
                            <span
                                className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">1</span>
                            <span className="text-gray-600">选择你女朋友的性格类型（萌妹、御姐、傲娇...）</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span
                                className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">2</span>
                            <span className="text-gray-600">扮演"男朋友"角色，通过聊天哄她开心</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span
                                className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">3</span>
                            <span className="text-gray-600">她的愤怒值从100降到0，你就毕业啦！</span>
                        </li>
                    </ul>
                </div>
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                    <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <span className="text-2xl">🏆</span>评级标准
                                  </h2>
                    <div className="space-y-2">
                        <div
                            className="flex justify-between items-center py-2 border-b border-gray-100">
                            <span className="text-gray-600">愤怒值 = 0</span>
                            <span
                                className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">🎉 毕业啦！</span>
                        </div>
                        <div
                            className="flex justify-between items-center py-2 border-b border-gray-100">
                            <span className="text-gray-600">愤怒值 1-10</span>
                            <span
                                className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">🌟 非常优秀</span>
                        </div>
                        <div
                            className="flex justify-between items-center py-2 border-b border-gray-100">
                            <span className="text-gray-600">愤怒值 11-30</span>
                            <span
                                className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">💪 优秀</span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                            <span className="text-gray-600">愤怒值 31-60</span>
                            <span
                                className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">🤔 及格</span>
                        </div>
                    </div>
                </div>
                <div
                    className="bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl shadow-lg p-6 mb-6 text-white">
                    <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
                        <span className="text-2xl">💡</span>小贴士
                                  </h2>
                    <p className="text-blue-100 text-sm leading-relaxed">每位女生都有不同的性格，选对"哄法"很重要！多用点心，
                                    真诚最重要。记住：她要的不是你认输，而是你懂她。
                                  </p>
                </div>
            </div>
            {}
            <div className="max-w-md mx-auto px-6 pb-4">
                {user ? <div className="space-y-3">
                    <Link href="/profile">
                        <button
                            className="w-full py-3 bg-gradient-to-r from-purple-400 to-indigo-400 text-white font-bold rounded-full shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2">
                            <span className="text-xl">👤</span>
                            <span>个人主页</span>
                        </button>
                    </Link>
                    <Link href="/ranking">
                        <button
                            className="w-full py-3 bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-bold rounded-full shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
                            style={{
                                margin: "8px"
                            }}>
                            <span className="text-xl">🏅</span>
                            <span>排行榜</span>
                        </button>
                    </Link>
                </div> : <div
                    className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-4 mb-4 border border-yellow-200">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">🔐</span>
                        <div className="flex-1">
                            <p className="text-gray-700 text-sm font-medium">登录后可参与排行榜</p>
                            <p className="text-gray-400 text-xs mt-0.5">看看谁的哄人技术最强！</p>
                        </div>
                        <Link
                            href="/login"
                            className="px-4 py-1.5 bg-blue-500 text-white text-sm font-medium rounded-full hover:bg-blue-600 transition-colors">登录
                                          </Link>
                    </div>
                </div>}
            </div>
            {}
            <div className="max-w-md mx-auto px-6 pb-12">
                {}
                <Link href="/blog">
                    <button
                        className="w-full py-3 bg-white border-2 border-blue-300 text-blue-600 font-bold rounded-full shadow-md hover:shadow-lg hover:border-blue-400 transition-all duration-200 mb-4 flex items-center justify-center gap-2">
                        <span className="text-xl">📚</span>
                        <span>哄人攻略</span>
                    </button>
                </Link>
                <Link href="/select">
                    <button
                        className="w-full py-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold text-lg rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200">开始游戏 🎮
                                  </button>
                </Link>
                <p className="text-center text-gray-400 text-xs mt-4">每天可以玩 50 次哦 ~
                            </p>
            </div>
        </div>
    );
}
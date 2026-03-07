'use client';

import React, { useState, useEffect } from 'react';
import { notFound, useParams, useRouter, useSearchParams } from 'next/navigation';
import { PromptSkill } from '@/data/promptSkills';
import { ArrowLeft, Copy, Check, Loader2, Trash2, Edit3, MessageSquare, Quote } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import * as LucideIcons from 'lucide-react';
import StatsBadge from '@/components/StatsBadge';

export default function PromptDetailPage() {
    const params = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [prompt, setPrompt] = useState<PromptSkill | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [copied, setCopied] = useState(false);
    const hasIncrementedView = React.useRef(false); // 用于防止重复增加浏览量

    // Edit states
    const [editTitle, setEditTitle] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [editContent, setEditContent] = useState('');
    const [editTag, setEditTag] = useState('');
    const [isTagDropdownOpen, setIsTagDropdownOpen] = useState(false);
    const [availableTags, setAvailableTags] = useState<string[]>(['Rules', 'Workflows']);

    useEffect(() => {
        const fetchTags = async () => {
            try {
                const res = await fetch('/api/tags');
                if (res.ok) {
                    const data = await res.json();
                    setAvailableTags(data);
                }
            } catch (err) {
                console.error('Failed to fetch tags for dropdown', err);
            }
        };
        fetchTags();
    }, []);

    useEffect(() => {
        if (!params.id) return;

        const fetchPromptData = async () => {
            setIsLoading(true);
            try {
                // 只在第一次加载时增加浏览量
                const incrementView = !hasIncrementedView.current;
                const res = await fetch(`/api/prompts/${params.id}?incrementView=${incrementView}`);
                if (!res.ok) {
                    if (res.status === 404) notFound();
                    throw new Error('Failed to fetch prompt');
                }
                const data = await res.json();
                setPrompt(data);
                setEditTitle(data.title);
                setEditDescription(data.description);
                setEditContent(data.content);
                setEditTag(data.tag || '');

                // 标记已经增加过浏览量
                if (incrementView) {
                    hasIncrementedView.current = true;
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchPromptData();
    }, [params.id]);

    const handleCopy = async () => {
        if (!prompt) return;
        try {
            await navigator.clipboard.writeText(prompt.content);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy prompt:', err);
        }
    };

    const handleDelete = async () => {
        if (!prompt) return;

        const confirmed = window.confirm(`您确定要永久删除提示词 "${prompt.title}" 吗？该操作不可逆。`);
        if (!confirmed) return;

        setIsDeleting(true);
        try {
            const res = await fetch(`/api/prompts/${prompt.id}`, {
                method: 'DELETE',
            });
            if (!res.ok) {
                throw new Error('Failed to delete prompt');
            }
            alert('提示词已成功删除！');
            router.push('/');
        } catch (err) {
            console.error(err);
            alert('删除过程中发生错误，请稍后再试。');
            setIsDeleting(false);
        }
    };

    const handleSave = async () => {
        if (!prompt) return;
        if (!editTitle || !editContent) {
            alert('标题和内容不能为空');
            return;
        }

        setIsSaving(true);
        try {
            const res = await fetch(`/api/prompts/${prompt.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: editTitle,
                    description: editDescription,
                    content: editContent,
                    tag: editTag,
                    iconName: prompt.iconName
                }),
            });

            if (!res.ok) throw new Error('Failed to update prompt');

            const updated = await res.json();
            setPrompt(updated);
            setIsEditing(false);
        } catch (err) {
            console.error(err);
            alert('保存失败，请稍后重试');
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        if (prompt) {
            setEditTitle(prompt.title);
            setEditDescription(prompt.description);
            setEditContent(prompt.content);
            setEditTag(prompt.tag || '');
        }
        setIsEditing(false);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-bg-100 dark:bg-zinc-950">
                <Loader2 className="w-8 h-8 animate-spin text-accent-200" />
            </div>
        );
    }

    if (!prompt) return null;

    const IconComponent = prompt.iconName && ((LucideIcons as unknown) as Record<string, React.ElementType>)[prompt.iconName]
        ? ((LucideIcons as unknown) as Record<string, React.ElementType>)[prompt.iconName]
        : LucideIcons.MessageSquare;

    return (
        <div className="min-h-screen bg-bg-100 dark:bg-zinc-950 font-sans transition-colors duration-500 selection:bg-accent-200/20 selection:text-accent-200">
            {/* Header / Nav */}
            <header className="sticky top-0 z-40 bg-bg-100/70 dark:bg-zinc-950/70 backdrop-blur-xl border-b border-bg-300/30">
                <div className="max-w-5xl mx-auto px-6 sm:px-8">
                    <div className="flex items-center justify-between py-5">
                        <button
                            onClick={() => {
                                const tab = searchParams.get('tab');
                                router.push(tab ? `/?tab=${tab}` : '/');
                            }}
                            className="flex items-center gap-2 text-text-200 hover:text-text-100 transition-all duration-300 hover:-translate-x-1"
                        >
                            <ArrowLeft size={18} />
                            <span className="font-bold text-sm tracking-tight">返回</span>
                        </button>

                        <div className="flex items-center gap-4">
                            {!isEditing ? (
                                <>
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="flex items-center gap-2 bg-white/40 dark:bg-zinc-900/40 backdrop-blur-md border border-bg-300/30 text-text-200 px-5 py-2.5 rounded-2xl text-sm font-bold hover:bg-white/80 dark:hover:bg-zinc-800/80 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300"
                                    >
                                        <Edit3 size={16} />
                                        <span className="hidden sm:inline">编辑</span>
                                    </button>
                                    <button
                                        onClick={handleDelete}
                                        disabled={isDeleting}
                                        className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-500 px-5 py-2.5 rounded-2xl text-sm font-bold hover:bg-red-500 hover:text-white hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
                                    >
                                        {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} className="group-hover:rotate-12 transition-transform" />}
                                        <span className="hidden sm:inline">{isDeleting ? '正在删除...' : '删除提示词'}</span>
                                    </button>
                                    <button
                                        onClick={handleCopy}
                                        className={`flex items-center gap-2 px-6 py-2.5 rounded-2xl text-sm font-bold shadow-lg transition-all duration-300 active:scale-95 ${copied
                                            ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                                            : 'bg-accent-200 text-white shadow-accent-200/20 hover:bg-accent-200/90 hover:-translate-y-0.5 hover:shadow-xl'
                                            }`}
                                    >
                                        {copied ? <Check size={17} /> : <Copy size={17} />}
                                        {copied ? '已复制' : '复制提示词'}
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={handleCancel}
                                        disabled={isSaving}
                                        className="px-5 py-2.5 text-text-200 hover:text-text-100 font-bold text-sm transition-colors"
                                    >
                                        取消
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        disabled={isSaving}
                                        className="flex items-center gap-2 bg-accent-200 text-white px-6 py-2.5 rounded-2xl text-sm font-bold shadow-lg shadow-accent-200/20 hover:bg-accent-200/90 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 active:scale-95 disabled:opacity-50"
                                    >
                                        {isSaving ? <Loader2 size={17} className="animate-spin" /> : <Check size={17} />}
                                        {isSaving ? '保存中...' : '保存修改'}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-5xl mx-auto px-6 sm:px-8 py-8 space-y-8">
                {/* Hero section */}
                <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-accent-200/20 to-primary-100/20 rounded-[3rem] blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                    <div className="relative flex flex-col md:flex-row items-center gap-5 bg-bg-100/60 dark:bg-zinc-900/60 backdrop-blur-2xl border border-bg-300/30 p-6 md:py-6 md:px-8 rounded-[2.5rem] shadow-xl shadow-bg-300/10">
                        <div className="p-4 bg-accent-200/10 dark:bg-accent-200/20 rounded-2xl text-accent-200 shadow-inner shrink-0 group-hover:scale-105 transition-transform duration-500 ease-out">
                            <IconComponent size={36} strokeWidth={1.5} />
                        </div>
                        <div className="flex-1 text-center md:text-left w-full">
                            {isEditing ? (
                                <div className="space-y-3">
                                    <div className="relative w-full sm:w-64 mb-2">
                                        <input
                                            type="text"
                                            value={editTag}
                                            onChange={(e) => setEditTag(e.target.value)}
                                            onFocus={() => setIsTagDropdownOpen(true)}
                                            onBlur={() => setTimeout(() => setIsTagDropdownOpen(false), 200)}
                                            className="w-full bg-bg-200/50 dark:bg-bg-300/20 text-[14px] text-text-200 font-medium tracking-tight border-none focus:ring-2 focus:ring-accent-200/30 rounded-xl px-4 py-2"
                                            placeholder="选择或输入标签（如：Rules、Workflows）"
                                        />
                                        {isTagDropdownOpen && (
                                            <div className="absolute z-50 w-full mt-2 bg-bg-100/95 dark:bg-bg-200/95 backdrop-blur-xl border border-bg-300/30 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 max-h-60 overflow-y-auto custom-scrollbar">
                                                {availableTags.map((avTag) => (
                                                    <button
                                                        key={avTag}
                                                        type="button"
                                                        onMouseDown={(e) => {
                                                            // use onMouseDown to prevent onBlur firing first
                                                            e.preventDefault();
                                                            setEditTag(avTag);
                                                            setIsTagDropdownOpen(false);
                                                        }}
                                                        className="w-full text-left px-4 py-2 text-[14px] font-medium text-text-100 hover:bg-accent-200/10 hover:text-accent-200 transition-colors cursor-pointer"
                                                    >
                                                        {avTag}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <input
                                        type="text"
                                        value={editTitle}
                                        onChange={(e) => setEditTitle(e.target.value)}
                                        className="w-full bg-bg-200/50 dark:bg-bg-300/20 text-2xl md:text-3xl font-black text-text-100 tracking-tighter leading-tight border-none focus:ring-2 focus:ring-accent-200/30 rounded-xl px-4 py-2"
                                        placeholder="输入标题..."
                                    />
                                    <textarea
                                        value={editDescription}
                                        onChange={(e) => setEditDescription(e.target.value)}
                                        className="w-full bg-bg-200/50 dark:bg-bg-300/20 text-[15px] md:text-base text-text-200 leading-relaxed font-medium tracking-tight border-none focus:ring-2 focus:ring-accent-200/30 rounded-xl px-4 py-2 resize-none"
                                        rows={2}
                                        placeholder="输入描述..."
                                    />
                                </div>
                            ) : (
                                <>
                                    {(prompt.tag || prompt.views !== undefined) && (
                                        <div className="flex items-center justify-center md:justify-start gap-5 mb-5">
                                            {prompt.tag && (
                                                <div className="flex items-center gap-1.5 px-4 py-2 bg-bg-200/50 dark:bg-bg-300/30 text-text-200 text-xs font-black rounded-full border border-bg-300/50 shadow-sm tracking-widest uppercase">
                                                    {prompt.tag}
                                                </div>
                                            )}
                                            {prompt.views !== undefined && (
                                                <div className="relative group/stat">
                                                    <div className="absolute -inset-4 bg-accent-200/10 blur-2xl rounded-full opacity-0 group-hover/stat:opacity-100 transition-opacity duration-700" />
                                                    <StatsBadge
                                                        icon="TrendingUp"
                                                        value={prompt.views}
                                                        className="!py-2.5 !px-6 !bg-white/40 dark:!bg-white/5 !border-accent-200/30 !ring- ring-accent-200/5 shadow-xl"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    <h1 className="text-2xl md:text-3xl font-black text-text-100 mb-1.5 tracking-tighter leading-tight flex items-center gap-3">
                                        {prompt.title}
                                    </h1>
                                    <p className="text-[15px] md:text-base text-text-200 leading-relaxed max-w-2xl font-medium tracking-tight break-words">
                                        {prompt.description}
                                    </p>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Prompt Content */}
                <div className="bg-bg-100/50 dark:bg-zinc-900/50 backdrop-blur-xl border border-bg-300/30 rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-bg-300/5 min-h-[400px] relative transition-all duration-500 group">
                    <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:opacity-40 transition-opacity pointer-events-none">
                        <Quote size={40} className="text-bg-300" />
                    </div>

                    <div className="relative">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 bg-accent-200/10 rounded-xl flex items-center justify-center text-accent-200">
                                <MessageSquare size={20} />
                            </div>
                            <h2 className="text-xl font-black text-text-100 tracking-tighter">Prompt 内容</h2>
                        </div>

                        {isEditing ? (
                            <textarea
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                className="w-full bg-bg-200/50 dark:bg-bg-300/20 text-text-200 leading-relaxed tracking-tight border-none focus:ring-2 focus:ring-accent-200/30 rounded-2xl p-6 min-h-[400px] font-mono text-[14px]"
                                placeholder="输入提示词内容..."
                            />
                        ) : (
                            <article className="prose prose-zinc dark:prose-invert max-w-none 
                                prose-headings:text-text-100 prose-headings:font-black prose-headings:tracking-tighter
                                prose-p:text-text-200 prose-p:leading-relaxed prose-p:tracking-tight
                                prose-a:text-accent-200 prose-a:font-bold prose-a:no-underline hover:prose-a:underline
                                prose-strong:text-text-100 prose-strong:font-black
                                prose-code:text-accent-200 prose-code:bg-accent-200/5 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:before:content-none prose-code:after:content-none
                                prose-pre:bg-bg-200/50 dark:prose-pre:bg-zinc-800/50 prose-pre:border prose-pre:border-bg-300/30 prose-pre:rounded-2xl
                                prose-li:text-text-200
                            ">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {prompt.content}
                                </ReactMarkdown>
                            </article>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

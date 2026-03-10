'use client';

import React, { useState, useEffect } from 'react';
import { notFound, useParams, useRouter, useSearchParams } from 'next/navigation';
import { PromptSkill } from '@/data/promptSkills';
import { ArrowLeft, Copy, Check, Loader2, Trash2, Edit3 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import * as LucideIcons from 'lucide-react';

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
    const hasIncrementedView = React.useRef(false);

    // Edit states
    const [editTitle, setEditTitle] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [editContent, setEditContent] = useState('');
    const [editTag, setEditTag] = useState('');
    const [isTagDropdownOpen, setIsTagDropdownOpen] = useState(false);
    const [availableTags, setAvailableTags] = useState<string[]>(['Rules', 'Workflows']);

    const copyText = async (text: string) => {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return;
        }

        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        textArea.style.top = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        const success = document.execCommand('copy');
        document.body.removeChild(textArea);

        if (!success) {
            throw new Error('Fallback copy failed');
        }
    };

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
            await copyText(prompt.content);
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
                <div className="max-w-6xl mx-auto px-6 sm:px-8">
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

                        <div className="flex items-center gap-3">
                            {!isEditing ? (
                                <>
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="flex items-center gap-2 bg-white/5 hover:bg-white/10 dark:bg-zinc-800/50 dark:hover:bg-zinc-700/50 backdrop-blur-md border border-white/10 dark:border-white/5 text-text-200 hover:text-text-100 px-5 py-2.5 rounded-2xl text-[13px] font-bold hover:shadow-lg transition-all duration-300"
                                    >
                                        <Edit3 size={15} />
                                        <span className="hidden sm:inline tracking-wide">编辑提示词</span>
                                    </button>
                                    <button
                                        onClick={handleDelete}
                                        disabled={isDeleting}
                                        className="flex items-center gap-2 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 text-red-500/80 hover:text-red-500 px-5 py-2.5 rounded-2xl text-[13px] font-bold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
                                    >
                                        {isDeleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} className="group-hover:rotate-12 transition-transform" />}
                                        <span className="hidden sm:inline tracking-wide">{isDeleting ? '正在删除...' : '删除提示词'}</span>
                                    </button>
                                    <button
                                        onClick={handleCopy}
                                        className={`flex items-center gap-2 px-6 py-2.5 rounded-2xl text-[13px] font-bold shadow-lg transition-all duration-300 active:scale-95 ${copied
                                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shadow-none'
                                            : 'bg-gradient-to-r from-accent-200 to-accent-300 text-white shadow-accent-200/20 hover:shadow-xl hover:shadow-accent-200/30 hover:-translate-y-0.5'
                                            }`}
                                    >
                                        {copied ? <Check size={15} /> : <Copy size={15} />}
                                        <span className="tracking-wide">{copied ? '已复制' : '复制提示词'}</span>
                                    </button>
                                </>
                            ) : (
                                <>
                                    <button
                                        onClick={handleCancel}
                                        disabled={isSaving}
                                        className="flex items-center gap-2 bg-white/5 hover:bg-white/10 dark:bg-zinc-800/50 dark:hover:bg-zinc-700/50 backdrop-blur-md border border-white/10 dark:border-white/5 text-text-200 hover:text-text-100 px-5 py-2.5 rounded-2xl text-[13px] font-bold transition-all duration-300"
                                    >
                                        <LucideIcons.X size={15} />
                                        <span className="tracking-wide">取消编辑</span>
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        disabled={isSaving}
                                        className="flex items-center gap-2 bg-gradient-to-r from-accent-200 to-accent-300 text-white px-6 py-2.5 rounded-2xl text-[13px] font-bold shadow-lg shadow-accent-200/20 hover:shadow-xl hover:shadow-accent-200/30 hover:-translate-y-0.5 transition-all duration-300 active:scale-95 disabled:opacity-50"
                                    >
                                        {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                                        <span className="tracking-wide">{isSaving ? '保存中...' : '保存修改'}</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-6 sm:px-8 py-12">
                <div className="flex flex-col lg:flex-row gap-12 xl:gap-20">

                    {/* Left Column - Main Details */}
                    <div className="flex-1 space-y-12 min-w-0">
                        {/* Title and Description */}
                        <div className="flex flex-col gap-6">
                            {isEditing ? (
                                <div className="space-y-4">
                                    <input
                                        type="text"
                                        value={editTitle}
                                        onChange={(e) => setEditTitle(e.target.value)}
                                        className="w-full bg-bg-200/50 dark:bg-bg-300/20 text-4xl md:text-5xl font-black text-text-100 tracking-tighter leading-tight border-none focus:ring-2 focus:ring-accent-200/30 rounded-2xl px-6 py-4"
                                        placeholder="输入标题..."
                                    />
                                    <textarea
                                        value={editDescription}
                                        onChange={(e) => setEditDescription(e.target.value)}
                                        className="w-full bg-bg-200/50 dark:bg-bg-300/20 text-lg md:text-xl text-text-200 leading-relaxed font-medium tracking-tight border-none focus:ring-2 focus:ring-accent-200/30 rounded-2xl px-6 py-4 resize-none"
                                        rows={3}
                                        placeholder="输入描述..."
                                    />
                                </div>
                            ) : (
                                <>
                                    <h1 className="text-4xl md:text-5xl font-black text-text-100 tracking-tighter leading-tight flex items-center gap-4">
                                        <div className="p-2.5 sm:p-3 bg-accent-200/10 dark:bg-accent-200/20 rounded-2xl text-accent-200 shadow-inner shrink-0 group-hover:scale-105 transition-transform duration-500 ease-out hidden md:flex">
                                            <IconComponent size={30} strokeWidth={2} />
                                        </div>
                                        {prompt.title}
                                    </h1>
                                    <p className="text-lg md:text-xl text-text-200 leading-relaxed font-medium tracking-tight">
                                        {prompt.description}
                                    </p>
                                </>
                            )}
                        </div>

                        {/* Prompt Content */}
                        <div className="bg-[#1a1c23] dark:bg-[#1a1c23] rounded-3xl shadow-2xl min-h-[400px] relative transition-all duration-500 overflow-hidden border border-white/5">
                            <div className="flex items-center gap-3 px-8 md:px-12 py-5 bg-[#23252d] dark:bg-[#23252d]">
                                <LucideIcons.MessageSquare size={18} className="text-gray-400" />
                                <span className="text-[15px] font-bold text-gray-200 font-mono tracking-wide">PROMPT.md</span>
                            </div>

                            <div className="p-8 md:p-12 relative z-10 w-full min-h-[300px]">
                                {isEditing ? (
                                    <textarea
                                        value={editContent}
                                        onChange={(e) => setEditContent(e.target.value)}
                                        className="w-full bg-[#1a1c23] text-gray-300 leading-relaxed tracking-wide border-none focus:ring-2 focus:ring-white/10 rounded-2xl min-h-[400px] font-mono text-[14px] resize-y"
                                        placeholder="输入提示词内容..."
                                    />
                                ) : (
                                    <div className="prose prose-zinc dark:prose-invert max-w-none 
                                        prose-headings:text-text-100 prose-headings:font-black prose-headings:tracking-tighter
                                        prose-p:text-gray-300 prose-p:leading-relaxed prose-p:tracking-wide prose-p:text-[15px]
                                        prose-a:text-accent-200 prose-a:font-bold prose-a:no-underline hover:prose-a:underline
                                        prose-strong:text-gray-200 prose-strong:font-bold
                                        prose-code:text-accent-200 prose-code:bg-accent-200/5 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:before:content-none prose-code:after:content-none
                                        prose-pre:bg-[#0a0a0a] dark:prose-pre:bg-[#0a0a0a] prose-pre:border prose-pre:border-white/5 prose-pre:rounded-xl
                                        prose-li:text-gray-300
                                    ">
                                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                            {prompt.content}
                                        </ReactMarkdown>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Sidebar Metadata */}
                    <div className="w-full lg:w-72 xl:w-80 shrink-0 space-y-10 lg:border-l border-bg-300/30 pt-10 lg:pt-0 lg:pl-10 xl:pl-12">
                        {/* VIEWS */}
                        <div>
                            <h3 className="text-[11px] font-mono font-bold text-text-200 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <LucideIcons.TrendingUp size={14} /> Total Views
                            </h3>
                            <div className="text-4xl font-black text-text-100 tracking-tight">
                                {prompt.views !== undefined ? prompt.views.toLocaleString() : '0'}
                            </div>
                        </div>

                        {/* TAG */}
                        <div>
                            <h3 className="text-[11px] font-mono font-bold text-text-200 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <LucideIcons.Hash size={14} /> Tag
                            </h3>
                            {isEditing ? (
                                <div className="relative w-full mb-2">
                                    <input
                                        type="text"
                                        value={editTag}
                                        onChange={(e) => setEditTag(e.target.value)}
                                        onFocus={() => setIsTagDropdownOpen(true)}
                                        onBlur={() => setTimeout(() => setIsTagDropdownOpen(false), 200)}
                                        className="w-full bg-bg-200/50 dark:bg-bg-300/20 text-[14px] text-text-100 font-medium tracking-tight border-none focus:ring-2 focus:ring-accent-200/30 rounded-xl px-4 py-2"
                                        placeholder="选择或输入标签"
                                    />
                                    {isTagDropdownOpen && (
                                        <div className="absolute z-50 w-full mt-2 bg-bg-100/95 dark:bg-bg-200/95 backdrop-blur-xl border border-bg-300/30 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 max-h-60 overflow-y-auto">
                                            {availableTags.map((avTag) => (
                                                <button
                                                    key={avTag}
                                                    type="button"
                                                    onMouseDown={(e) => {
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
                            ) : (
                                prompt.tag ? (
                                    <div className="inline-flex items-center gap-1.5 px-4 py-2 bg-bg-200/50 dark:bg-bg-300/30 text-text-100 text-[13px] font-black rounded-lg border border-bg-300/50 shadow-sm uppercase tracking-wider">
                                        {prompt.tag}
                                    </div>
                                ) : (
                                    <div className="text-[13px] text-text-200 font-medium italic">未分类</div>
                                )
                            )}
                        </div>

                        {/* UPLOADER */}
                        <div>
                            <h3 className="text-[11px] font-mono font-bold text-text-200 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <LucideIcons.User size={14} /> Uploader
                            </h3>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-200 to-accent-100 flex items-center justify-center text-white font-bold text-sm shadow-md">
                                    {prompt.uploader.charAt(0).toUpperCase()}
                                </div>
                                <span className="text-[15px] font-bold text-text-100 tracking-tight">{prompt.uploader}</span>
                            </div>
                        </div>

                        {/* CREATED AT */}
                        <div>
                            <h3 className="text-[11px] font-mono font-bold text-text-200 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <LucideIcons.Calendar size={14} /> Created
                            </h3>
                            <div className="text-[14px] text-text-100 font-medium flex items-center gap-2">
                                {prompt.createdAt}
                            </div>
                        </div>

                    </div>
                </div>
            </main>
        </div>
    );
}

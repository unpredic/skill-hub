'use client';

import React, { useState, useEffect } from 'react';
import { X, Send, Loader2, MessageSquare, AlertCircle, Quote } from 'lucide-react';
import { PromptSkill } from '@/data/promptSkills';

interface SubmitPromptModalProps {
    onClose: () => void;
    onSubmitSuccess: (newPrompt: PromptSkill) => void;
    initialData?: PromptSkill;
}

export default function SubmitPromptModal({ onClose, onSubmitSuccess, initialData }: SubmitPromptModalProps) {
    const [title, setTitle] = useState(initialData?.title || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [content, setContent] = useState(initialData?.content || '');
    const [tag, setTag] = useState(initialData?.tag || '');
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

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const isEditMode = !!initialData;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!title || !content) {
            setError('请填写标题和提示词内容');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            const apiUrl = isEditMode ? `/api/prompts/${initialData.id}` : '/api/prompts';
            const response = await fetch(apiUrl, {
                method: isEditMode ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title,
                    description,
                    content,
                    tag,
                    ...(isEditMode ? { iconName: initialData.iconName } : {})
                }),
            });

            if (!response.ok) {
                throw new Error(isEditMode ? '更新失败' : '提交失败');
            }

            const savedPrompt = await response.json();
            onSubmitSuccess(savedPrompt);
            onClose();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : '操作时发生错误，请稍后重试');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-200/40 dark:bg-black/60 backdrop-blur-md transition-all duration-500"
            onClick={onClose}>
            <div
                className="w-full max-w-2xl bg-bg-100/80 dark:bg-bg-100/20 backdrop-blur-2xl rounded-[2rem] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.15)] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-500"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-7 border-b border-bg-300/30 dark:border-white/10">
                    <div>
                        <h2 className="text-xl font-bold text-text-100 flex items-center gap-3">
                            <div className="p-2 bg-accent-200/10 dark:bg-accent-200/20 rounded-xl">
                                <MessageSquare size={20} className="text-accent-200" />
                            </div>
                            {isEditMode ? '编辑提示词' : '提交新提示词'}
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-3 text-text-200 hover:text-accent-200 bg-bg-200 hover:bg-bg-300 dark:bg-bg-200/10 dark:hover:bg-bg-300/20 rounded-2xl transition-all duration-300"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto custom-scrollbar">
                    {error && (
                        <div className="p-3 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-lg text-sm flex items-center gap-2 border border-red-100 dark:border-red-500/20">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-6">
                            {/* Title */}
                            <div className="space-y-2">
                                <label className="text-[14px] font-bold text-text-100 ml-1 block">
                                    标题 <span className="text-accent-200">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="例如: 代码审计专家"
                                    className="w-full px-5 py-3.5 bg-bg-200 dark:bg-bg-200/20 text-text-100 text-[15px] font-medium rounded-2xl focus:ring-2 focus:ring-accent-200/50 outline-none transition-all placeholder:text-text-200/50 shadow-inner border-transparent"
                                    required
                                />
                            </div>

                            {/* Tag */}
                            <div className="space-y-2 relative">
                                <label className="text-[14px] font-bold text-text-100 ml-1 block">
                                    标签
                                </label>
                                <input
                                    type="text"
                                    value={tag}
                                    onChange={(e) => setTag(e.target.value)}
                                    onFocus={() => setIsTagDropdownOpen(true)}
                                    onBlur={() => setTimeout(() => setIsTagDropdownOpen(false), 200)}
                                    placeholder="输入或选择标签"
                                    className="w-full px-5 py-3.5 bg-bg-200 dark:bg-bg-200/20 text-text-100 text-[15px] font-medium rounded-2xl focus:ring-2 focus:ring-accent-200/50 outline-none transition-all placeholder:text-text-200/50 shadow-inner border-transparent"
                                />
                                {isTagDropdownOpen && (
                                    <div className="absolute z-50 w-full mt-2 bg-bg-100/95 dark:bg-bg-200/95 backdrop-blur-xl border border-bg-300/30 rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 max-h-60 overflow-y-auto custom-scrollbar">
                                        {availableTags.map((avTag) => (
                                            <button
                                                key={avTag}
                                                type="button"
                                                onMouseDown={(e) => {
                                                    // use onMouseDown to prevent onBlur firing first
                                                    e.preventDefault();
                                                    setTag(avTag);
                                                    setIsTagDropdownOpen(false);
                                                }}
                                                className="w-full text-left px-5 py-3 text-[14px] font-medium text-text-100 hover:bg-accent-200/10 hover:text-accent-200 transition-colors cursor-pointer"
                                            >
                                                {avTag}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <label className="text-[14px] font-bold text-text-100 ml-1 block">
                                简短描述
                            </label>
                            <input
                                type="text"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="简单描述一下这个 Prompt 的用途..."
                                className="w-full px-5 py-3.5 bg-bg-200 dark:bg-bg-200/20 text-text-100 text-[15px] font-medium rounded-2xl focus:ring-2 focus:ring-accent-200/50 outline-none transition-all placeholder:text-text-200/50 shadow-inner border-transparent"
                            />
                        </div>

                        {/* Content */}
                        <div className="space-y-2">
                            <label className="text-[14px] font-bold text-text-100 ml-1 block">
                                Prompt 内容 <span className="text-accent-200">*</span>
                            </label>
                            <div className="relative">
                                <div className="absolute top-4 left-4 text-text-200/30">
                                    <Quote size={20} />
                                </div>
                                <textarea
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    placeholder="输入完整的提示词内容..."
                                    rows={8}
                                    className="w-full pl-12 pr-5 py-4 bg-bg-200 dark:bg-bg-200/20 text-text-100 text-[15px] font-medium rounded-[1.25rem] focus:ring-2 focus:ring-accent-200/50 outline-none transition-all resize-none placeholder:text-text-200/50 shadow-inner border-transparent"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Footer actions */}
                    <div className="pt-6 flex items-center justify-end gap-4 border-t border-bg-300/30 dark:border-white/10">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="px-6 py-3 text-[14px] font-bold text-text-200 hover:text-text-100 transition-colors"
                        >
                            取消
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-8 py-3 bg-accent-200 text-white text-[14px] font-bold rounded-2xl hover:bg-accent-200/90 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(255,140,66,0.5)] transition-all duration-300 focus:ring-4 focus:ring-accent-200/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none flex items-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    {isEditMode ? '保存中...' : '提交中...'}
                                </>
                            ) : (
                                <>
                                    {isEditMode ? <Send size={18} /> : <Send size={18} />}
                                    {isEditMode ? '保存修改' : '提交提示词'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

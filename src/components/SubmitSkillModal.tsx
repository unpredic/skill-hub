'use client';

import React, { useState } from 'react';
import { X, Send, Loader2, Link as LinkIcon, AlertCircle } from 'lucide-react';
import { Skill } from '@/data/mockSkills';

interface SubmitSkillModalProps {
    onClose: () => void;
    onSubmitSuccess: (newSkill: Skill) => void;
}

export default function SubmitSkillModal({ onClose, onSubmitSuccess }: SubmitSkillModalProps) {
    const [url, setUrl] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const [isFetchingInfo, setIsFetchingInfo] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const validateGitUrl = (link: string) => {
        // Basic validation for git url structure (http/https and contains gitlab/github/git)
        const regex = /^(https?:\/\/.*\/.*)|(git@.*:.*\/.*\.git)$/;
        return regex.test(link);
    };

    const handleUrlBlur = async () => {
        if (!url || !validateGitUrl(url)) return;

        setIsFetchingInfo(true);
        setError('');

        try {
            const response = await fetch('/api/skills/fetch-info', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            });

            if (response.ok) {
                const data = await response.json();
                // Auto-fill available data
                if (data.name && !title) setTitle(data.name);
                if (data.description && !description) setDescription(data.description);
            }
        } catch (err) {
            console.error('Failed to fetch info:', err);
        } finally {
            setIsFetchingInfo(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateGitUrl(url)) {
            setError('请输入有效的 Git 仓库地址');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            const response = await fetch('/api/skills', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    gitLabUrl: url,
                    title,
                    description,
                    targetApps: [],
                })
            });

            if (!response.ok) {
                throw new Error('提交失败');
            }

            const newSkill: Skill = await response.json();
            onSubmitSuccess(newSkill);
            onClose();
        } catch (err: unknown) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('提交时发生错误，请稍后重试');
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-200/40 dark:bg-black/60 backdrop-blur-md transition-all duration-500"
            onClick={onClose}>
            <div
                className="w-full max-w-lg bg-bg-100/80 dark:bg-bg-100/20 backdrop-blur-2xl rounded-[2rem] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.1)] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-500"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-7 border-b border-bg-300/30 dark:border-white/10">
                    <div>
                        <h2 className="text-xl font-bold text-text-100 flex items-center gap-3">
                            <div className="p-2 bg-accent-orange/10 dark:bg-accent-orange/20 rounded-xl">
                                <Send size={20} className="text-accent-orange" />
                            </div>
                            单个提交
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-3 text-text-200 hover:text-accent-orange bg-bg-200 hover:bg-bg-300 dark:bg-bg-200/10 dark:hover:bg-bg-300/20 rounded-2xl transition-all duration-300"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {error && (
                        <div className="p-3 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-lg text-sm flex items-center gap-2 border border-red-100 dark:border-red-500/20">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    <div className="space-y-5">
                        {/* Git URL */}
                        <div className="space-y-2">
                            <label className="text-[14px] font-bold text-text-100 ml-1">
                                GitLab/Git 仓库链接 <span className="text-accent-orange">*</span>
                            </label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <LinkIcon size={18} className="text-text-200 group-focus-within:text-accent-orange transition-colors" />
                                </div>
                                <input
                                    type="url"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    onBlur={handleUrlBlur}
                                    placeholder="https://gitlab.example.com/..."
                                    className="w-full pl-11 pr-11 py-3.5 bg-bg-200 dark:bg-bg-200/20 text-text-100 text-[15px] font-medium rounded-2xl focus:ring-2 focus:ring-accent-orange/50 outline-none transition-all placeholder:text-text-200/50 shadow-inner"
                                    required
                                />
                                {isFetchingInfo && (
                                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                                        <Loader2 size={18} className="text-accent-orange animate-spin" />
                                    </div>
                                )}
                            </div>
                            <p className="text-[13px] text-text-200 ml-1 mt-1.5 font-medium">
                                粘贴链接后将自动尝试获取仓库信息
                            </p>
                        </div>

                        {/* Name */}
                        <div className="space-y-2">
                            <label className="text-[14px] font-bold text-text-100 ml-1 block">
                                技能名称 <span className="text-text-200 font-medium text-[12px] ml-2">(选填，默认拉取仓库名)</span>
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="例如: Vue3 Component Generator"
                                className="w-full px-5 py-3.5 bg-bg-200 dark:bg-bg-200/20 text-text-100 text-[15px] font-medium rounded-2xl focus:ring-2 focus:ring-accent-orange/50 outline-none transition-all placeholder:text-text-200/50 shadow-inner"
                            />
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <label className="text-[14px] font-bold text-text-100 ml-1 block">
                                简短描述
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="描述这个技能的功能..."
                                rows={3}
                                className="w-full px-5 py-4 bg-bg-200 dark:bg-bg-200/20 text-text-100 text-[15px] font-medium rounded-[1.25rem] focus:ring-2 focus:ring-accent-orange/50 outline-none transition-all resize-none placeholder:text-text-200/50 shadow-inner"
                            />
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
                            disabled={isSubmitting || isFetchingInfo}
                            className="px-6 py-3 bg-accent-orange text-white text-[14px] font-bold rounded-2xl hover:bg-accent-orange/90 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(255,140,66,0.5)] transition-all duration-300 focus:ring-4 focus:ring-accent-orange/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none flex items-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    提交中...
                                </>
                            ) : (
                                '单个提交'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

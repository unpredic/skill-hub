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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={onClose}>
            <div
                className="w-full max-w-lg bg-white dark:bg-zinc-950 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-6 border-b border-zinc-100 dark:border-zinc-800">
                    <div>
                        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                            <Send size={20} className="text-zinc-500" />
                            提交新技能
                        </h2>
                        <p className="text-sm text-zinc-500 mt-1">
                            分享您的内网技能仓库
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 rounded-full transition-colors"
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

                    <div className="space-y-4">
                        {/* Git URL */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                GitLab/Git 仓库链接 <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <LinkIcon size={16} className="text-zinc-400" />
                                </div>
                                <input
                                    type="url"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    onBlur={handleUrlBlur}
                                    placeholder="https://gitlab.example.com/..."
                                    className="w-full pl-10 pr-10 py-2.5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all placeholder:text-zinc-400"
                                    required
                                />
                                {isFetchingInfo && (
                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                        <Loader2 size={16} className="text-zinc-400 animate-spin" />
                                    </div>
                                )}
                            </div>
                            <p className="text-xs text-zinc-500">
                                粘贴链接后将自动尝试获取仓库信息
                            </p>
                        </div>

                        {/* Name */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                技能名称 <span className="text-zinc-400 font-normal text-xs ml-2">(选填，默认拉取仓库名)</span>
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="例如: Vue3 Component Generator"
                                className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all placeholder:text-zinc-400"
                            />
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                简短描述
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="描述这个技能的功能..."
                                rows={3}
                                className="w-full px-4 py-3 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all resize-none placeholder:text-zinc-400"
                            />
                        </div>
                    </div>

                    {/* Footer actions */}
                    <div className="pt-4 flex items-center justify-end gap-3 border-t border-zinc-100 dark:border-zinc-800">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="px-5 py-2.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
                        >
                            取消
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || isFetchingInfo}
                            className="px-5 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-zinc-900 dark:focus:ring-offset-zinc-950 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    提交中...
                                </>
                            ) : (
                                '提交技能'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

'use client';

import React, { useState } from 'react';
import * as LucideIcons from 'lucide-react';
import { PromptSkill } from '@/data/promptSkills';

import Link from 'next/link';

interface PromptCardProps {
    prompt: PromptSkill;
    isSelectionMode?: boolean;
    isSelected?: boolean;
    onToggleSelect?: (id: string) => void;
}

export default function PromptCard({
    prompt,
    isSelectionMode,
    isSelected,
    onToggleSelect
}: PromptCardProps) {
    const [copied, setCopied] = useState(false);

    // 动态图标逻辑
    const IconComponent = (LucideIcons as unknown as Record<string, React.ElementType>)[prompt.iconName || 'MessageSquare'] || LucideIcons.MessageSquare;

    // 格式化浏览量数字
    const formatViews = (views: number): string => {
        if (views >= 1000000) {
            return (views / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
        }
        if (views >= 1000) {
            return (views / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
        }
        return views.toString();
    };

    const handleCopy = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            await navigator.clipboard.writeText(prompt.content);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy prompt:', err);
        }
    };

    return (
        <div
            className={`flex flex-col h-full bg-bg-100/70 dark:bg-bg-100/10 backdrop-blur-xl rounded-[2rem] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] transition-all duration-500 group overflow-hidden relative ${isSelectionMode ? 'cursor-pointer' : ''
                } ${isSelected
                    ? 'ring-2 ring-accent-200 shadow-[0_8px_30px_-4px_rgba(255,140,66,0.3)]'
                    : 'hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.15)] hover:-translate-y-1.5 dark:hover:shadow-[0_20px_40px_-12px_rgba(255,255,255,0.05)]'
                }`}
        >
            <div className="absolute top-5 right-5 z-10 flex items-center gap-2">
                {prompt.views !== undefined && (
                    <div className="flex items-center gap-1.5 bg-accent-200/10 dark:bg-accent-200/20 backdrop-blur-sm px-2.5 py-1 rounded-xl border border-accent-200/20 shadow-sm">
                        <LucideIcons.Eye size={13} className="text-accent-200" strokeWidth={2} />
                        <span className="text-[12px] font-bold text-accent-200">{formatViews(prompt.views)}</span>
                    </div>
                )}
            </div>

            <Link
                href={isSelectionMode ? '#' : `/prompt/${prompt.id}?tab=prompts`}
                onClick={(e) => {
                    if (isSelectionMode) {
                        e.preventDefault();
                        if (onToggleSelect) onToggleSelect(prompt.id);
                    }
                }}
                className="flex-[1_0_auto] flex flex-col p-5 pb-4 focus:outline-none"
            >
                <div className="flex items-start gap-4 mb-3">
                    <div className="flex items-center gap-3 shrink-0">
                        {isSelectionMode && (
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${isSelected
                                ? 'bg-accent-200 text-white'
                                : 'bg-bg-300/50 dark:bg-bg-300/20'
                                }`}>
                                {isSelected && <LucideIcons.Check size={12} className="text-white" />}
                            </div>
                        )}
                        <div className="p-3 bg-accent-200/10 dark:bg-accent-200/20 rounded-2xl text-accent-200 group-hover:scale-110 transition-transform duration-500 ease-out">
                            <IconComponent size={24} strokeWidth={1.5} />
                        </div>
                    </div>

                    <div className="flex-1 min-w-0 pt-2.5">
                        <h3 className="text-[17px] font-bold text-text-100 leading-tight tracking-tight truncate group-hover:text-accent-200 transition-colors duration-300">
                            {prompt.title}
                        </h3>
                    </div>
                </div>

                <div className="flex-1 mt-1">
                    <p className="text-[14px] text-text-200 line-clamp-3 leading-relaxed">
                        {prompt.description}
                    </p>
                </div>
            </Link>

            {!isSelectionMode && (
                <div className="p-5 pt-0 mt-auto flex flex-col gap-3">
                    {prompt.tag && (
                        <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 bg-bg-200/50 dark:bg-bg-300/30 text-text-200 text-[11px] font-bold rounded-lg border border-bg-300/50 shadow-sm uppercase tracking-wider">
                                {prompt.tag}
                            </span>
                        </div>
                    )}
                    <button
                        onClick={handleCopy}
                        className={`w-full py-3 flex items-center justify-center gap-2 rounded-2xl font-medium text-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-200 group-hover:shadow-[0_8px_16px_-6px_rgba(255,140,66,0.3)] ${copied
                            ? 'bg-emerald-500 text-white'
                            : 'bg-bg-200/50 dark:bg-bg-200/10 text-text-100 hover:bg-accent-200 hover:text-white'
                            }`}
                    >
                        {copied ? (
                            <>
                                <LucideIcons.Check size={16} />
                                已复制到剪贴板
                            </>
                        ) : (
                            <>
                                <LucideIcons.Copy size={16} />
                                复制提示词
                            </>
                        )}
                    </button>
                </div>
            )}
        </div>
    );
}

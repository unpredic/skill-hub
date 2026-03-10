'use client';

import React, { useState } from 'react';
import * as LucideIcons from 'lucide-react';
import { PromptSkill } from '@/data/promptSkills';
import StatsBadge from './StatsBadge';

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

    // Dynamically load the Lucide icon based on name, or assign a deterministic random one
    const DEFAULT_ICONS = ['MessageSquare', 'Sparkles', 'Zap', 'Cpu', 'Layers', 'Boxes', 'Code', 'Terminal', 'Workflow', 'Braces', 'BoxSelect', 'Puzzle', 'Database', 'Globe', 'Layout', 'Settings', 'Shield', 'Smartphone', 'Wifi', 'Cloud', 'Activity', 'Aperture', 'Archive'];

    // Simple string hash
    let hash = 0;
    const str = prompt.id || prompt.title || '';
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % DEFAULT_ICONS.length;
    const fallbackName = DEFAULT_ICONS[index];

    const isDefaultOrEmpty = !prompt.iconName || prompt.iconName === 'MessageSquare' || prompt.iconName === 'Sparkles';
    const finalIconName = isDefaultOrEmpty ? fallbackName : prompt.iconName;

    const IconComponent = finalIconName && ((LucideIcons as unknown) as Record<string, React.ElementType>)[finalIconName]
        ? ((LucideIcons as unknown) as Record<string, React.ElementType>)[finalIconName]
        : ((LucideIcons as unknown) as Record<string, React.ElementType>)[fallbackName] || LucideIcons.MessageSquare;

    const handleCopy = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            await copyText(prompt.content);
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
            <div className="absolute top-7 right-7 z-20">
                {prompt.views !== undefined && (
                    <StatsBadge icon="Eye" value={prompt.views} className="scale-90 group-hover:scale-100 transition-transform duration-500" />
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
                            : 'bg-bg-200/50 dark:bg-bg-200/10 text-text-100 hover:bg-accent-200/20 hover:text-accent-200'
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

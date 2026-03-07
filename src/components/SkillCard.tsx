'use client';

import React from 'react';
import * as LucideIcons from 'lucide-react';
import Link from 'next/link';
import { Skill } from '@/data/mockSkills';

interface SkillCardProps {
    skill: Skill;
    onInstallClick: (skill: Skill) => void;
    isSelectionMode?: boolean;
    isSelected?: boolean;
    onToggleSelect?: (id: string) => void;
}

export default function SkillCard({
    skill,
    onInstallClick,
    isSelectionMode,
    isSelected,
    onToggleSelect
}: SkillCardProps) {
    // Dynamically load the Lucide icon based on name, or assign a deterministic random one
    const DEFAULT_ICONS = ['Package', 'Zap', 'Cpu', 'Layers', 'Boxes', 'Code', 'Terminal', 'Sparkles', 'Workflow', 'Braces', 'BoxSelect', 'Puzzle', 'Database', 'Globe', 'Layout', 'Settings', 'Shield', 'Smartphone', 'Wifi', 'Cloud', 'Activity', 'Aperture', 'Archive'];

    // Simple string hash
    let hash = 0;
    const str = skill.id || skill.title || '';
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % DEFAULT_ICONS.length;
    const fallbackName = DEFAULT_ICONS[index];

    const isDefaultOrEmpty = !skill.iconName || skill.iconName === 'Package';
    const finalIconName = isDefaultOrEmpty ? fallbackName : skill.iconName;

    const IconComponent = finalIconName && ((LucideIcons as unknown) as Record<string, React.ElementType>)[finalIconName]
        ? ((LucideIcons as unknown) as Record<string, React.ElementType>)[finalIconName]
        : ((LucideIcons as unknown) as Record<string, React.ElementType>)[fallbackName] || LucideIcons.Package;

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

    return (
        <div
            className={`flex flex-col h-full bg-bg-100/70 dark:bg-bg-100/10 backdrop-blur-xl rounded-[2rem] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] transition-all duration-500 group overflow-hidden relative ${isSelectionMode ? 'cursor-pointer' : ''
                } ${isSelected
                    ? 'ring-2 ring-accent-orange shadow-[0_8px_30px_-4px_rgba(255,140,66,0.3)]'
                    : 'hover:shadow-[0_20px_40px_-12px_rgba(0,0,0,0.1)] hover:-translate-y-1.5 dark:hover:shadow-[0_20px_40px_-12px_rgba(255,255,255,0.05)]'
                }`}
        >
            {/* 浏览量显示 - 右上角 */}
            {skill.views !== undefined && (
                <div className="absolute top-5 right-5 z-10 flex items-center gap-1.5 bg-accent-orange/10 dark:bg-accent-orange/20 backdrop-blur-sm px-2.5 py-1 rounded-xl border border-accent-orange/20 shadow-sm">
                    <LucideIcons.Eye size={13} className="text-accent-orange" strokeWidth={2} />
                    <span className="text-[12px] font-bold text-accent-orange">{formatViews(skill.views)}</span>
                </div>
            )}

            <Link
                href={isSelectionMode ? '#' : `/skill/${skill.id}?tab=skills`}
                onClick={(e) => {
                    if (isSelectionMode) {
                        e.preventDefault();
                        if (onToggleSelect) onToggleSelect(skill.id);
                    }
                }}
                className="flex-[1_0_auto] flex flex-col p-5 pb-4 focus:outline-none"
            >
                <div className="flex items-start gap-4 mb-3">
                    <div className="flex items-center gap-3 shrink-0">
                        {isSelectionMode && (
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${isSelected
                                ? 'bg-accent-orange text-white'
                                : 'bg-bg-300/50 dark:bg-bg-300/20'
                                }`}>
                                {isSelected && <LucideIcons.Check size={12} className="text-white" />}
                            </div>
                        )}
                        <div className="p-3 bg-accent-orange/10 dark:bg-accent-orange/20 rounded-2xl text-accent-orange group-hover:scale-110 transition-transform duration-500 ease-out">
                            <IconComponent size={24} strokeWidth={1.5} />
                        </div>
                    </div>

                    <div className="flex-1 min-w-0 pt-2.5">
                        <h3 className="text-[17px] font-bold text-text-100 leading-tight tracking-tight truncate group-hover:text-accent-orange transition-colors duration-300">
                            {skill.title}
                        </h3>
                    </div>
                </div>

                <div className="flex-1 mt-1">
                    <p className="text-[14px] text-text-200 line-clamp-3 leading-relaxed">
                        {skill.description}
                    </p>
                </div>
            </Link>

            {!isSelectionMode && (
                <div className="p-5 pt-0 mt-auto">
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            onInstallClick(skill);
                        }}
                        className="w-full py-3 flex items-center justify-center gap-2 bg-bg-200/50 dark:bg-bg-200/10 text-text-100 rounded-2xl font-medium text-sm hover:bg-accent-orange hover:text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-orange group-hover:shadow-[0_8px_16px_-6px_rgba(255,140,66,0.3)]"
                    >
                        <LucideIcons.Terminal size={16} />
                        安装技能
                    </button>
                </div>
            )}
        </div>
    );
}

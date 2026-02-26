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
    // Dynamically load the Lucide icon based on name, default to Package if not found
    const IconComponent = skill.iconName && ((LucideIcons as unknown) as Record<string, React.ElementType>)[skill.iconName]
        ? ((LucideIcons as unknown) as Record<string, React.ElementType>)[skill.iconName]
        : LucideIcons.Package;

    return (
        <div
            className={`flex flex-col h-full bg-white dark:bg-zinc-900 border rounded-2xl shadow-sm transition-all duration-300 group ${isSelectionMode ? 'cursor-pointer' : ''
                } ${isSelected
                    ? 'border-zinc-900 dark:border-zinc-100 ring-2 ring-zinc-900/10 dark:ring-white/10'
                    : 'border-zinc-200 dark:border-zinc-800 hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
        >
            <Link
                href={isSelectionMode ? '#' : `/skill/${skill.id}`}
                onClick={(e) => {
                    if (isSelectionMode) {
                        e.preventDefault();
                        if (onToggleSelect) onToggleSelect(skill.id);
                    }
                }}
                className="flex-[1_0_auto] flex flex-col p-5 pb-4 focus:outline-none"
            >
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                        {isSelectionMode && (
                            <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${isSelected
                                ? 'bg-zinc-900 dark:bg-zinc-100 border-zinc-900 dark:border-zinc-100'
                                : 'border-zinc-300 dark:border-zinc-700'
                                }`}>
                                {isSelected && <LucideIcons.Check size={12} className="text-white dark:text-zinc-900" />}
                            </div>
                        )}
                        <div className="p-2.5 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-zinc-900 dark:text-zinc-100 group-hover:scale-110 transition-transform duration-300">
                            <IconComponent size={24} strokeWidth={1.5} />
                        </div>
                    </div>

                </div>

                <div className="flex-1">
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2 leading-tight">
                        {skill.title}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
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
                        className="w-full py-2.5 flex items-center justify-center gap-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-xl font-medium text-sm hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-900 dark:focus:ring-white dark:focus:ring-offset-zinc-900"
                    >
                        <LucideIcons.Terminal size={16} />
                        安装技能
                    </button>
                </div>
            )}
        </div>
    );
}

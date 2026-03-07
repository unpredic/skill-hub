'use client';

import React from 'react';
import * as LucideIcons from 'lucide-react';

interface StatsBadgeProps {
    icon: string;
    value: number;
    className?: string;
}

/**
 * 格式化数字，例如 1200 -> 1.2K
 */
const formatValue = (value: number): string => {
    if (value >= 1000000) {
        return (value / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    }
    if (value >= 1000) {
        return (value / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return value.toString();
};

export default function StatsBadge({ icon, value, className = '' }: StatsBadgeProps) {
    // 动态获取图标组件
    const IconComponent = (LucideIcons as any)[icon] || LucideIcons.BarChart2;

    return (
        <div className={`flex items-center gap-1.5 px-3 py-1.5 bg-bg-200/40 dark:bg-white/5 backdrop-blur-md border border-bg-300/20 dark:border-white/10 rounded-xl shadow-sm transition-all duration-300 hover:bg-bg-200/60 dark:hover:bg-white/10 ${className}`}>
            <IconComponent
                size={13}
                className="text-text-200 group-hover:text-accent-200 transition-colors duration-300"
                strokeWidth={2.5}
            />
            <span className="text-[12px] font-bold text-text-100 tracking-tight">
                {formatValue(value)}
            </span>
        </div>
    );
}

'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

interface Option {
    value: string;
    label: string;
}

interface CustomSelectProps {
    options: Option[] | string[];
    value: string;
    onChange: (value: string) => void;
    label?: string;
    className?: string;
}

export default function CustomSelect({ options, value, onChange, label, className = '' }: CustomSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const normalizedOptions: Option[] = (options as (Option | string)[]).map(opt =>
        typeof opt === 'string' ? { value: opt, label: opt } : opt
    );

    const selectedOption = normalizedOptions.find(opt => opt.value === value) || normalizedOptions[0];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className={`relative flex flex-col justify-end ${className}`} ref={containerRef}>
            {label && (
                <label className="text-sm font-bold text-text-200 mb-2.5 px-0.5 block">
                    {label}
                </label>
            )}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    w-full h-[3.25rem] px-4 flex items-center justify-between
                    bg-bg-200 dark:bg-bg-200/20 
                    border-transparent
                    rounded-[1.25rem] text-[15px] font-bold text-text-100
                    hover:bg-bg-300/50 dark:hover:bg-bg-300/40
                    focus:outline-none focus:ring-2 focus:ring-accent-orange/50
                    transition-all duration-300 shadow-inner
                    ${isOpen ? 'ring-2 ring-accent-orange/50 shadow-none' : ''}
                `}
            >
                <span className="truncate pr-2">{selectedOption?.label}</span>
                <ChevronDown
                    size={18}
                    className={`text-text-200 transition-transform duration-300 ${isOpen ? 'rotate-180 text-accent-orange' : ''}`}
                />
            </button>

            {isOpen && (
                <div className="absolute top-full left-0 z-50 w-full min-w-max mt-2 py-2 bg-bg-100/90 dark:bg-bg-100/40 backdrop-blur-xl border border-bg-300/30 dark:border-white/10 rounded-2xl shadow-[0_12px_40px_-10px_rgba(0,0,0,0.15)] animate-in fade-in zoom-in-95 duration-200">
                    <div className="max-h-60 overflow-y-auto px-1.5 scrollbar-thin scrollbar-thumb-bg-300/50">
                        {normalizedOptions.map((option) => (
                            <button
                                key={option.value}
                                onClick={() => {
                                    onChange(option.value);
                                    setIsOpen(false);
                                }}
                                className={`
                                    w-full px-4 py-3 my-0.5 text-[14px] text-left flex items-center justify-between rounded-xl
                                    hover:bg-bg-200/80 dark:hover:bg-bg-300/30 transition-all duration-200
                                    ${value === option.value ? 'text-accent-orange font-bold bg-accent-orange/10 dark:bg-accent-orange/20 shadow-sm' : 'text-text-200 font-medium'}
                                `}
                            >
                                <span className="whitespace-nowrap pr-5">{option.label}</span>
                                {value === option.value && (
                                    <Check size={16} className="text-accent-orange shrink-0" strokeWidth={3} />
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

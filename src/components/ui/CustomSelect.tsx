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
                <label className="text-sm font-bold text-zinc-600 dark:text-zinc-400 mb-2.5 px-0.5 block">
                    {label}
                </label>
            )}
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    w-full h-11 px-4 flex items-center justify-between
                    bg-white dark:bg-zinc-900 
                    border border-zinc-200 dark:border-zinc-800 
                    rounded-xl text-sm text-zinc-800 dark:text-zinc-100
                    hover:border-zinc-300 dark:hover:border-zinc-700
                    focus:outline-none focus:ring-2 focus:ring-zinc-900/5 dark:focus:ring-zinc-100/5
                    transition-all duration-200
                    ${isOpen ? 'ring-2 ring-zinc-900/5 dark:ring-zinc-100/5 border-zinc-400 dark:border-zinc-600' : ''}
                `}
            >
                <span className="truncate">{selectedOption?.label}</span>
                <ChevronDown
                    size={16}
                    className={`text-zinc-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {isOpen && (
                <div className="absolute top-full z-50 w-full mt-1.5 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl shadow-black/5 animate-in fade-in zoom-in-95 duration-200">
                    <div className="max-h-60 overflow-auto">
                        {normalizedOptions.map((option) => (
                            <button
                                key={option.value}
                                onClick={() => {
                                    onChange(option.value);
                                    setIsOpen(false);
                                }}
                                className={`
                                    w-full px-4 py-2 text-sm text-left flex items-center justify-between
                                    hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors
                                    ${value === option.value ? 'text-zinc-900 dark:text-white font-bold bg-zinc-50/50 dark:bg-zinc-800/30' : 'text-zinc-600 dark:text-zinc-400'}
                                `}
                            >
                                <span>{option.label}</span>
                                {value === option.value && (
                                    <Check size={14} className="text-zinc-900 dark:text-zinc-100" />
                                )}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

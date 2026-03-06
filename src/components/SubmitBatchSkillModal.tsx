'use client';

import React, { useState } from 'react';
import { X, Send, Loader2, Link as LinkIcon, AlertCircle, CheckSquare, Square } from 'lucide-react';
import { Skill } from '@/data/mockSkills';

interface DetectedSkill {
    name: string;
    description: string;
    path: string;
    selected: boolean;
}

interface SubmitBatchSkillModalProps {
    onClose: () => void;
    onSubmitSuccess: (newSkills: Skill[]) => void;
}

export default function SubmitBatchSkillModal({ onClose, onSubmitSuccess }: SubmitBatchSkillModalProps) {
    const [url, setUrl] = useState('');
    const [step, setStep] = useState<1 | 2>(1);

    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const [detectedSkills, setDetectedSkills] = useState<DetectedSkill[]>([]);

    const validateGitUrl = (link: string) => {
        const regex = /^(https?:\/\/.*\/.*)|(git@.*:.*\/.*\.git)$/;
        return regex.test(link);
    };

    const handleAnalyze = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateGitUrl(url)) {
            setError('请输入有效的 Git 仓库地址');
            return;
        }

        setIsAnalyzing(true);
        setError('');

        try {
            const response = await fetch('/api/skills/batch/detect', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || '解析仓库失败');
            }

            const data = await response.json();
            if (!data.skills || data.skills.length === 0) {
                throw new Error('未在该仓库中发现任何包含 SKILL.md 的技能');
            }

            // 初始化所有检测到的技能为选中状态
            setDetectedSkills(data.skills.map((s: { name: string; description: string; path: string }) => ({
                ...s,
                selected: true
            })));
            setStep(2);
        } catch (err: unknown) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError('解析时发生错误，请稍后重试');
            }
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleSubmit = async () => {
        const selectedSkills = detectedSkills.filter(s => s.selected);

        if (selectedSkills.length === 0) {
            setError('请至少选择一个技能进行提交');
            return;
        }

        setIsSubmitting(true);
        setError('');

        const skillsToSubmit = selectedSkills.map(skill => ({
            gitLabUrl: url,
            title: skill.name,
            description: skill.description,
            path: skill.path,
            targetApps: [],
        }));

        try {
            const response = await fetch('/api/skills/batch/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ skills: skillsToSubmit })
            });

            if (!response.ok) {
                throw new Error('批量提交失败');
            }

            const data = await response.json();
            onSubmitSuccess(data.added);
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

    const toggleSkillSelection = (index: number) => {
        const newSkills = [...detectedSkills];
        newSkills[index].selected = !newSkills[index].selected;
        setDetectedSkills(newSkills);
    };

    const handleSkillNameChange = (index: number, newName: string) => {
        const newSkills = [...detectedSkills];
        newSkills[index].name = newName;
        setDetectedSkills(newSkills);
    };

    const toggleAll = () => {
        const allSelected = detectedSkills.every(s => s.selected);
        setDetectedSkills(detectedSkills.map(s => ({ ...s, selected: !allSelected })));
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-200/40 dark:bg-black/60 backdrop-blur-md transition-all duration-500"
            onClick={onClose}>
            <div
                className="w-full max-w-2xl bg-bg-100/80 dark:bg-bg-100/20 backdrop-blur-2xl rounded-[2rem] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.1)] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-500 max-h-[90vh]"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-7 border-b border-bg-300/30 dark:border-white/10">
                    <div>
                        <h2 className="text-xl font-bold text-text-100 flex items-center gap-3">
                            <div className="p-2 bg-accent-orange/10 dark:bg-accent-orange/20 rounded-xl">
                                <Send size={20} className="text-accent-orange" />
                            </div>
                            批量提交
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-3 text-text-200 hover:text-accent-orange bg-bg-200 hover:bg-bg-300 dark:bg-bg-200/10 dark:hover:bg-bg-300/20 rounded-2xl transition-all duration-300"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    {error && (
                        <div className="mb-6 p-3 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-lg text-sm flex items-center gap-2 border border-red-100 dark:border-red-500/20">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    {step === 1 ? (
                        <form id="analyze-form" onSubmit={handleAnalyze} className="space-y-6">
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
                                        placeholder="https://gitlab.example.com/..."
                                        className="w-full pl-11 pr-4 py-3.5 bg-bg-200 dark:bg-bg-200/20 text-text-100 text-[15px] font-medium rounded-2xl focus:ring-2 focus:ring-accent-orange/50 outline-none transition-all placeholder:text-text-200/50 shadow-inner"
                                        required
                                    />
                                </div>
                                <p className="text-[13px] text-text-200 ml-1 mt-1.5 font-medium">
                                    系统将拉取该仓库，并自动扫描所有包含 SKILL.md 文件的子目录作为技能列表。
                                </p>
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between pb-2">
                                <h3 className="text-sm font-bold text-text-100 ml-1">
                                    共检测到 {detectedSkills.length} 个技能
                                </h3>
                                <button
                                    onClick={toggleAll}
                                    className="text-sm text-text-200 hover:text-accent-orange font-bold flex items-center gap-1.5 transition-colors"
                                >
                                    {detectedSkills.every(s => s.selected) ? (
                                        <><CheckSquare size={16} /> 取消全选</>
                                    ) : (
                                        <><Square size={16} /> 全选</>
                                    )}
                                </button>
                            </div>

                            <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                                {detectedSkills.map((skill, index) => (
                                    <div
                                        key={index}
                                        className={`flex items-start gap-4 p-5 rounded-[1.5rem] transition-all duration-300 ${skill.selected
                                            ? 'bg-bg-200 dark:bg-bg-300/20 shadow-sm ring-1 ring-accent-orange/30'
                                            : 'bg-bg-200/50 dark:bg-bg-200/10 opacity-60'
                                            }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => toggleSkillSelection(index)}
                                            className="mt-1 flex-shrink-0 text-text-200 hover:text-accent-orange transition-colors"
                                        >
                                            {skill.selected ? <CheckSquare size={20} className="text-accent-orange" /> : <Square size={20} />}
                                        </button>
                                        <div className="flex-1 space-y-2">
                                            <input
                                                type="text"
                                                value={skill.name}
                                                onChange={(e) => handleSkillNameChange(index, e.target.value)}
                                                disabled={!skill.selected}
                                                className="w-full px-3 py-1.5 -ml-3 bg-transparent border-transparent hover:bg-white/50 focus:bg-white dark:hover:bg-bg-300/20 dark:focus:bg-bg-200 text-[15px] font-bold text-text-100 rounded-lg outline-none transition-colors disabled:opacity-50"
                                            />
                                            <p className="text-[13px] text-text-200 line-clamp-2 mt-1" title={skill.description}>
                                                {skill.description || '无描述'}
                                            </p>
                                            <div className="text-[11px] font-mono text-text-200 bg-bg-300/30 dark:bg-bg-100/10 inline-block px-2 py-1 rounded-md mt-1 font-bold">
                                                {skill.path}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer actions */}
                <div className="p-6 flex items-center justify-end gap-4 border-t border-bg-300/30 dark:border-white/10 bg-bg-100/50 dark:bg-bg-100/10">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isAnalyzing || isSubmitting}
                        className="px-6 py-3 text-[14px] font-bold text-text-200 hover:text-text-100 transition-colors"
                    >
                        取消
                    </button>
                    {step === 1 ? (
                        <button
                            type="submit"
                            form="analyze-form"
                            disabled={isAnalyzing || !url}
                            className="px-6 py-3 bg-accent-orange text-white text-[14px] font-bold rounded-2xl hover:bg-accent-orange/90 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(255,140,66,0.5)] transition-all duration-300 focus:ring-4 focus:ring-accent-orange/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none flex items-center gap-2"
                        >
                            {isAnalyzing ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    解析仓库中...
                                </>
                            ) : (
                                '检测技能'
                            )}
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={isSubmitting || detectedSkills.filter(s => s.selected).length === 0}
                            className="px-6 py-3 bg-accent-orange text-white text-[14px] font-bold rounded-2xl hover:bg-accent-orange/90 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(255,140,66,0.5)] transition-all duration-300 focus:ring-4 focus:ring-accent-orange/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none flex items-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    提交中...
                                </>
                            ) : (
                                `批量提交 (${detectedSkills.filter(s => s.selected).length})`
                            )}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

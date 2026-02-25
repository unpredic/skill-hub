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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={onClose}>
            <div
                className="w-full max-w-2xl bg-white dark:bg-zinc-950 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 max-h-[90vh]"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-6 border-b border-zinc-100 dark:border-zinc-800">
                    <div>
                        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                            <Send size={20} className="text-zinc-500" />
                            批量提交技能
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 rounded-full transition-colors"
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
                                        placeholder="https://gitlab.example.com/..."
                                        className="w-full pl-10 pr-4 py-2.5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all placeholder:text-zinc-400"
                                        required
                                    />
                                </div>
                                <p className="text-xs text-zinc-500">
                                    系统将拉取该仓库，并自动扫描所有包含 SKILL.md 文件的子目录作为技能列表。
                                </p>
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between pb-2">
                                <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                    共检测到 {detectedSkills.length} 个技能
                                </h3>
                                <button
                                    onClick={toggleAll}
                                    className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1.5"
                                >
                                    {detectedSkills.every(s => s.selected) ? (
                                        <><CheckSquare size={16} /> 取消全选</>
                                    ) : (
                                        <><Square size={16} /> 全选</>
                                    )}
                                </button>
                            </div>

                            <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
                                {detectedSkills.map((skill, index) => (
                                    <div
                                        key={index}
                                        className={`flex items-start gap-3 p-4 rounded-xl border transition-colors ${skill.selected
                                            ? 'border-zinc-900 dark:border-zinc-100 bg-zinc-50 dark:bg-zinc-900/50'
                                            : 'border-zinc-200 dark:border-zinc-800 opacity-60'
                                            }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => toggleSkillSelection(index)}
                                            className="mt-1 flex-shrink-0 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                                        >
                                            {skill.selected ? <CheckSquare size={20} className="text-zinc-900 dark:text-zinc-100" /> : <Square size={20} />}
                                        </button>
                                        <div className="flex-1 space-y-2">
                                            <input
                                                type="text"
                                                value={skill.name}
                                                onChange={(e) => handleSkillNameChange(index, e.target.value)}
                                                disabled={!skill.selected}
                                                className="w-full px-2 py-1 -ml-2 bg-transparent border-transparent hover:border-zinc-200 focus:border-zinc-900 dark:hover:border-zinc-800 dark:focus:border-zinc-100 text-sm font-medium rounded outline-none transition-colors disabled:opacity-50"
                                            />
                                            <p className="text-xs text-zinc-500 line-clamp-2" title={skill.description}>
                                                {skill.description || '无描述'}
                                            </p>
                                            <div className="text-[10px] font-mono text-zinc-400 bg-zinc-100 dark:bg-zinc-900 inline-block px-1.5 py-0.5 rounded">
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
                <div className="p-6 flex items-center justify-end gap-3 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isAnalyzing || isSubmitting}
                        className="px-5 py-2.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
                    >
                        取消
                    </button>
                    {step === 1 ? (
                        <button
                            type="submit"
                            form="analyze-form"
                            disabled={isAnalyzing || !url}
                            className="px-5 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-zinc-900 dark:focus:ring-offset-zinc-950 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {isAnalyzing ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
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
                            className="px-5 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-sm font-medium rounded-xl hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors focus:ring-2 focus:ring-offset-2 focus:ring-zinc-900 dark:focus:ring-offset-zinc-950 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 size={16} className="animate-spin" />
                                    提交中...
                                </>
                            ) : (
                                `提交选中技能 (${detectedSkills.filter(s => s.selected).length})`
                            )}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

'use client';

import React, { useState } from 'react';
import { X, Copy, Terminal, Check } from 'lucide-react';
import { Skill } from '@/data/mockSkills';

interface SkillDetailModalProps {
    skill: Skill | null;
    onClose: () => void;
}

type OS = 'Windows' | 'Linux';

const TARGET_APPS = ['Claude Code', 'Cline', 'OpenCode'];

export default function SkillDetailModal({ skill, onClose }: SkillDetailModalProps) {
    type Scope = 'Global' | 'Project';

    const [os, setOs] = useState<OS>('Linux');
    const [targetApp, setTargetApp] = useState<string>(TARGET_APPS[0]);
    const [scope, setScope] = useState<Scope>('Project');
    const [copied, setCopied] = useState(false);

    if (!skill) return null;

    // Paths Configuration
    const getPath = (app: string, osType: OS, installScope: Scope) => {
        switch (app) {
            case 'Claude Code':
                if (installScope === 'Global') {
                    return osType === 'Linux'
                        ? '~/.claude/skills/'
                        : '%USERPROFILE%\\.claude\\skills\\';
                } else {
                    return osType === 'Linux'
                        ? './.claude/skills/'
                        : '.\\.claude\\skills\\';
                }
            case 'Cline':
                if (installScope === 'Global') {
                    return osType === 'Linux'
                        ? '~/.cline/skills/'
                        : '%USERPROFILE%\\.cline\\skills\\';
                } else {
                    return osType === 'Linux'
                        ? './.cline/skills/'
                        : '.\\.cline\\skills\\';
                }
            case 'OpenCode':
                if (installScope === 'Global') {
                    return osType === 'Linux'
                        ? '~/.config/opencode/skills/'
                        : '%USERPROFILE%\\.config\\opencode\\skills\\';
                } else {
                    return osType === 'Linux'
                        ? './.opencode/skills/'
                        : '.\\.opencode\\skills\\';
                }
            default:
                return './custom_skills/';
        }
    };

    const getRepoName = (url: string) => {
        const parts = url.replace(/\.git$/, '').split('/');
        return parts[parts.length - 1] || 'skill-repo';
    };

    const generateCommand = () => {
        const installPath = getPath(targetApp, os, scope);
        const repoName = getRepoName(skill.gitLabUrl);
        const isWin = os === 'Windows';

        // Final destination path for this specific skill
        const cleanInstallPath = installPath.endsWith('/') || installPath.endsWith('\\') ? installPath.slice(0, -1) : installPath;
        const slash = isWin ? '\\' : '/';
        const finalDest = `${cleanInstallPath}${slash}${repoName}`;

        // Base git clone command
        // If skill has a path (subfolder), we need special handling
        const hasSubPath = skill.path && skill.path !== '/' && skill.path !== '.';

        if (!hasSubPath) {
            if (isWin) {
                return `if not exist "${cleanInstallPath}" mkdir "${cleanInstallPath}" && git clone ${skill.gitLabUrl} "${finalDest}"`;
            } else {
                return `mkdir -p ${cleanInstallPath} && git clone ${skill.gitLabUrl} ${finalDest}`;
            }
        }

        // Sub-path installation logic
        const tempDir = `temp_skill_${Math.random().toString(36).substring(2, 7)}`;
        const pathValue = skill.path || '';
        const subPath = pathValue.startsWith('/') ? pathValue.slice(1) : pathValue;
        const normalizedSubPath = isWin ? subPath.replace(/\//g, '\\') : subPath.replace(/\\/g, '/');

        if (isWin) {
            // Windows CMD style: Clone to temp -> Create dest -> Copy subfolder content -> Remove temp
            // Note: xcopy /E /I /Y ensures recursive copy and overwrites
            return `git clone --depth 1 ${skill.gitLabUrl} ${tempDir} && if not exist "${cleanInstallPath}" mkdir "${cleanInstallPath}" && xcopy /E /I /Y "${tempDir}${slash}${normalizedSubPath}" "${finalDest}" && rd /s /q ${tempDir}`;
        } else {
            // Linux style: Clone to temp -> Create dest -> Copy subfolder content -> Remove temp
            return `git clone --depth 1 ${skill.gitLabUrl} ${tempDir} && mkdir -p ${cleanInstallPath} && cp -r ${tempDir}/${normalizedSubPath} ${finalDest} && rm -rf ${tempDir}`;
        }
    };

    const command = generateCommand();

    const handleCopy = () => {
        navigator.clipboard.writeText(command);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={onClose}>
            <div
                className="w-full max-w-2xl bg-white dark:bg-zinc-950 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-zinc-100 dark:border-zinc-800">
                    <div>
                        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                            <Terminal size={20} className="text-zinc-500" />
                            智能安装指南
                        </h2>
                        <p className="text-sm text-zinc-500 mt-1">
                            获取 {skill.title} 的安装指令
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 rounded-full transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* System Selection */}
                        <div className="space-y-3">
                            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                操作系统
                            </label>
                            <div className="flex bg-zinc-100 dark:bg-zinc-900 p-1 rounded-xl">
                                {(['Windows', 'Linux'] as const).map(sys => (
                                    <button
                                        key={sys}
                                        onClick={() => setOs(sys)}
                                        className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${os === sys
                                            ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                                            : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                                            }`}
                                    >
                                        {sys}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Target App & Scope Selection */}
                        <div className="space-y-3 flex flex-col justify-end">
                            <div className="flex gap-4">
                                <div className="flex-1 space-y-3">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                        目标软件
                                    </label>
                                    <select
                                        value={targetApp}
                                        onChange={(e) => setTargetApp(e.target.value)}
                                        className="w-full h-11 px-4 py-2 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all"
                                    >
                                        {TARGET_APPS.map(app => (
                                            <option key={app} value={app}>{app}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex-1 space-y-3">
                                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                        安装范围
                                    </label>
                                    <select
                                        value={scope}
                                        onChange={(e) => setScope(e.target.value as Scope)}
                                        className="w-full h-11 px-4 py-2 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-sm rounded-xl focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 outline-none transition-all"
                                    >
                                        <option value="Project">当前项目</option>
                                        <option value="Global">全局</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Command Display */}
                    <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                请在您的终端中运行此命令：
                            </label>
                        </div>

                        <div className="relative group">
                            <pre className="p-4 pr-14 bg-zinc-900 dark:bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-x-auto text-sm text-zinc-300 font-mono leading-relaxed whitespace-pre-wrap">
                                <code>{command}</code>
                            </pre>
                            <button
                                onClick={handleCopy}
                                className="absolute top-3 right-3 p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-colors border border-zinc-700"
                                title="Copy to clipboard"
                            >
                                {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

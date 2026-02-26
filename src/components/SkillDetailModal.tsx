'use client';

import React, { useState } from 'react';
import { X, Copy, Terminal, Check } from 'lucide-react';
import { Skill } from '@/data/mockSkills';
import CustomSelect from './ui/CustomSelect';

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
    const [scope, setScope] = useState<Scope>('Global');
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

        // Final destination name: if sub-path exists, use the sub-path folder name, else use repo name
        const pathValue = skill.path || '';
        const hasSubPath = pathValue && pathValue !== '/' && pathValue !== '.';

        let finalDestName = repoName;
        if (hasSubPath) {
            const pathParts = pathValue.split(/[/\\]/).filter(Boolean);
            if (pathParts.length > 0) {
                finalDestName = pathParts[pathParts.length - 1];
            }
        }

        const cleanInstallPath = installPath.endsWith('/') || installPath.endsWith('\\') ? installPath.slice(0, -1) : installPath;
        const slash = isWin ? '\\' : '/';
        const finalDest = `${cleanInstallPath}${slash}${finalDestName}`;

        // Base git clone command
        // If skill has a path (subfolder), we need special handling

        if (!hasSubPath) {
            if (isWin) {
                return `if not exist "${cleanInstallPath}" mkdir "${cleanInstallPath}" && git clone ${skill.gitLabUrl} "${finalDest}"`;
            } else {
                return `mkdir -p ${cleanInstallPath} && git clone ${skill.gitLabUrl} ${finalDest}`;
            }
        }

        // Sub-path installation logic
        const tempDir = `temp_skill_${Math.random().toString(36).substring(2, 7)}`;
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
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(command);
        } else {
            // Fallback for non-secure contexts (HTTP/Intranet)
            const textArea = document.createElement("textarea");
            textArea.value = command;
            textArea.style.position = "fixed";
            textArea.style.left = "-9999px";
            textArea.style.top = "0";
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
            } catch (err) {
                console.error('Fallback copy failed', err);
            }
            document.body.removeChild(textArea);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-md transition-all duration-300"
            onClick={onClose}>
            <div
                className="w-full max-w-2xl bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl rounded-3xl shadow-[0_24px_48px_-12px_rgba(0,0,0,0.18)] border border-zinc-200/80 dark:border-zinc-800/80 flex flex-col overflow-visible animate-in fade-in zoom-in-95 duration-300"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-7 border-b border-zinc-100 dark:border-zinc-800/50">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400">
                            <Terminal size={24} strokeWidth={1.5} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-zinc-900 dark:text-white tracking-tight">
                                智能安装指南
                            </h2>
                            <p className="text-[13px] text-zinc-500 font-medium">
                                获取 <span className="text-zinc-900 dark:text-zinc-300">{skill.title}</span> 的部署指令
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 rounded-2xl transition-all duration-200 border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-7 space-y-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        {/* System Selection */}
                        <div className="flex flex-col justify-end">
                            <label className="text-sm font-bold text-zinc-600 dark:text-zinc-400 mb-2.5 block px-0.5">
                                操作系统
                            </label>
                            <div className="flex bg-zinc-50/80 dark:bg-zinc-900/50 p-1 rounded-[16px] border border-zinc-100 dark:border-zinc-800/50 h-11 items-center">
                                {(['Windows', 'Linux'] as const).map(sys => (
                                    <button
                                        key={sys}
                                        onClick={() => setOs(sys)}
                                        className={`flex-1 flex items-center justify-center h-full text-sm font-bold rounded-xl transition-all duration-200 ${os === sys
                                            ? 'bg-white dark:bg-zinc-800 text-zinc-800 dark:text-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] ring-1 ring-zinc-200/50 dark:ring-zinc-700/50'
                                            : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                                            }`}
                                    >
                                        {sys}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Combined Selects */}
                        <div className="grid grid-cols-2 gap-4">
                            <CustomSelect
                                label="目标软件"
                                options={TARGET_APPS}
                                value={targetApp}
                                onChange={setTargetApp}
                            />
                            <CustomSelect
                                label="安装范围"
                                options={[
                                    { value: 'Project', label: 'Project' },
                                    { value: 'Global', label: 'Global' }
                                ]}
                                value={scope}
                                onChange={(val) => setScope(val as Scope)}
                            />
                        </div>
                    </div>

                    {/* Command Display */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                            <label className="text-[13px] font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                                终端运行命令
                            </label>
                        </div>

                        <div className="relative group">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-zinc-200 to-zinc-200 dark:from-zinc-800 dark:to-zinc-800 rounded-[22px] opacity-0 group-hover:opacity-100 transition duration-500 blur-sm"></div>
                            <div className="relative p-5 bg-zinc-950 border border-zinc-800/50 rounded-3xl overflow-hidden min-h-[100px] flex items-center shadow-2xl">
                                <pre className="w-full text-[13px] text-zinc-300 font-mono leading-relaxed whitespace-pre-wrap pr-12">
                                    <code>{command}</code>
                                </pre>
                                <button
                                    onClick={handleCopy}
                                    className={`absolute right-4 p-3 rounded-2xl transition-all duration-300 border ${copied
                                        ? 'bg-green-500/10 border-green-500/20 text-green-400'
                                        : 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-300'
                                        }`}
                                    title="Copy to clipboard"
                                >
                                    {copied ? <Check size={18} /> : <Copy size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 px-1 text-[12px] text-zinc-400 italic">
                            <Check size={12} className="text-zinc-500" />
                            <span>自动创建相关目录并进行克隆，环境配置即刻就绪。</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

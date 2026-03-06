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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-200/40 dark:bg-black/60 backdrop-blur-md transition-all duration-500"
            onClick={onClose}>
            <div
                className="w-full max-w-2xl bg-bg-100/80 dark:bg-bg-100/20 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.1)] flex flex-col overflow-visible animate-in fade-in zoom-in-95 duration-500"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-8 border-b border-bg-300/30 dark:border-white/10">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-[1.25rem] bg-accent-orange/10 dark:bg-accent-orange/20 flex items-center justify-center text-accent-orange overflow-hidden">
                            <Terminal size={28} strokeWidth={1.5} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-text-100 tracking-tight">
                                智能安装指南
                            </h2>
                            <p className="text-[14px] text-text-200 font-medium">
                                获取 <span className="text-accent-orange">{skill.title}</span> 的部署指令
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-3 text-text-200 hover:text-accent-orange bg-bg-200 hover:bg-bg-300 dark:bg-bg-200/10 dark:hover:bg-bg-300/20 rounded-2xl transition-all duration-300"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-8 space-y-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        {/* System Selection */}
                        <div className="flex flex-col justify-end">
                            <label className="text-sm font-bold text-text-200 mb-3 block px-1">
                                操作系统
                            </label>
                            <div className="flex bg-bg-200/80 dark:bg-bg-200/10 p-1.5 rounded-[1.25rem] h-12 items-center">
                                {(['Windows', 'Linux'] as const).map(sys => (
                                    <button
                                        key={sys}
                                        onClick={() => setOs(sys)}
                                        className={`flex-1 flex items-center justify-center h-full text-sm font-bold rounded-xl transition-all duration-300 ${os === sys
                                            ? 'bg-bg-100 dark:bg-bg-300/40 text-text-100 shadow-[0_4px_12px_rgba(0,0,0,0.05)]'
                                            : 'text-text-200 hover:text-text-100'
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
                            <label className="text-[14px] font-bold text-text-200 uppercase tracking-wider">
                                终端运行命令
                            </label>
                        </div>

                        <div className="relative group">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-accent-orange/30 to-accent-orange/10 dark:from-accent-orange/20 dark:to-bg-300/20 rounded-[2rem] opacity-0 group-hover:opacity-100 transition duration-700 blur-xl"></div>
                            <div className="relative p-6 bg-bg-200/80 dark:bg-bg-300/20 backdrop-blur-md rounded-[1.75rem] overflow-hidden min-h-[110px] flex items-center shadow-inner">
                                <pre className="w-full text-[14px] text-text-100 font-mono leading-relaxed whitespace-pre-wrap pr-14">
                                    <code>{command}</code>
                                </pre>
                                <button
                                    onClick={handleCopy}
                                    className={`absolute right-5 p-3.5 rounded-2xl transition-all duration-300 shadow-sm ${copied
                                        ? 'bg-green-500/10 text-green-500'
                                        : 'bg-white dark:bg-bg-300/50 hover:bg-accent-orange hover:text-white text-text-200 dark:text-text-100 hover:shadow-[0_8px_16px_-6px_rgba(255,140,66,0.5)]'
                                        }`}
                                    title="Copy to clipboard"
                                >
                                    {copied ? <Check size={20} /> : <Copy size={20} />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 px-2 text-[13px] text-text-200 font-medium">
                            <Check size={14} className="text-accent-orange" />
                            <span>自动创建相关目录并进行克隆，环境配置即刻就绪。</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

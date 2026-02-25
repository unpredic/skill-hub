'use client';

import React, { useState, useEffect } from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { Skill } from '@/data/mockSkills';
import { ArrowLeft, Terminal, Download, Github, Loader2, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import * as LucideIcons from 'lucide-react';
import SkillDetailModal from '@/components/SkillDetailModal';

export default function SkillDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [skill, setSkill] = useState<Skill | null>(null);
    const [readme, setReadme] = useState<string | null>(null);
    const [isLoadingSkill, setIsLoadingSkill] = useState(true);
    const [isLoadingReadme, setIsLoadingReadme] = useState(true);
    const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        if (!params.id) return;

        const fetchSkillData = async () => {
            setIsLoadingSkill(true);
            try {
                const res = await fetch(`/api/skills/${params.id}`);
                if (!res.ok) {
                    if (res.status === 404) notFound();
                    throw new Error('Failed to fetch skill');
                }
                const data = await res.json();
                setSkill(data);

                // 初步得到数据后，再去触发稍微耗时的克隆拉取 Markdown
                fetchReadmeData(params.id as string);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoadingSkill(false);
            }
        };

        const fetchReadmeData = async (id: string) => {
            setIsLoadingReadme(true);
            try {
                const res = await fetch(`/api/skills/${id}/readme`);
                if (res.ok) {
                    const data = await res.json();
                    setReadme(data.readme || null);
                }
            } catch (err) {
                console.error('Failed to load readme', err);
            } finally {
                setIsLoadingReadme(false);
            }
        };

        fetchSkillData();
    }, [params.id]);

    const handleDelete = async () => {
        if (!skill) return;

        const confirmed = window.confirm(`您确定要永久删除技能 "${skill.title}" 吗？该操作不可逆。`);
        if (!confirmed) return;

        setIsDeleting(true);
        try {
            const res = await fetch(`/api/skills/${skill.id}`, {
                method: 'DELETE',
            });
            if (!res.ok) {
                throw new Error('Failed to delete skill');
            }
            alert('技能已成功删除！');
            router.push('/');
        } catch (err) {
            console.error(err);
            alert('删除过程中发生错误，请稍后再试。');
            setIsDeleting(false);
        }
    };

    if (isLoadingSkill) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
                <Loader2 className="w-8 h-8 animate-spin text-zinc-500" />
            </div>
        );
    }

    if (!skill) return null;

    const IconComponent = skill.iconName && ((LucideIcons as unknown) as Record<string, React.ElementType>)[skill.iconName]
        ? ((LucideIcons as unknown) as Record<string, React.ElementType>)[skill.iconName]
        : LucideIcons.Package;

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans transition-colors duration-300">
            {/* Header / Nav */}
            <header className="sticky top-0 z-30 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between py-4">
                        <button
                            onClick={() => router.push('/')}
                            className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                        >
                            <ArrowLeft size={20} />
                            <span className="font-medium text-sm">返回</span>
                        </button>

                        <div className="flex items-center gap-3">
                            {skill.gitLabUrl && (
                                <a
                                    href={skill.gitLabUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 px-4 py-2 rounded-xl text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                                >
                                    <Github size={16} />
                                    <span className="hidden sm:inline">View Repository</span>
                                </a>
                            )}
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="flex items-center gap-2 bg-white dark:bg-zinc-900 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                                <span className="hidden sm:inline">{isDeleting ? '正在删除...' : '删除此技能'}</span>
                            </button>
                            <button
                                onClick={() => setIsInstallModalOpen(true)}
                                className="flex items-center gap-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 rounded-xl text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors"
                            >
                                <Terminal size={16} />
                                安装技能
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
                {/* Hero section */}
                <div className="flex items-start gap-6 border-b border-zinc-200 dark:border-zinc-800 pb-10">
                    <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-zinc-900 dark:text-zinc-100 shadow-sm shrink-0">
                        <IconComponent size={48} strokeWidth={1.5} />
                    </div>
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-3">
                            {skill.title}
                        </h1>
                        <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed max-w-2xl break-all">
                            {skill.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 text-sm">
                            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-300 font-medium">
                                <Github size={16} />
                                @{skill.uploader}
                            </div>
                            {skill.downloads !== undefined && (
                                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-300 font-medium">
                                    <Download size={16} />
                                    {skill.downloads} 下载
                                </div>
                            )}
                            <div className="flex items-center gap-2">
                                {skill.targetApps.map(app => (
                                    <span key={app} className="px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 rounded-md text-xs font-semibold">
                                        {app}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Markdown Readme */}
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 shadow-sm min-h-[300px] relative">
                    {isLoadingReadme ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-500 gap-4">
                            <Loader2 className="w-8 h-8 animate-spin" />
                            <p className="text-sm font-medium animate-pulse">正在从远端 Git 仓库动态拉取文档，请稍候...</p>
                        </div>
                    ) : (
                        <article className="prose prose-zinc dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-blue-600 dark:prose-a:text-blue-400 hover:prose-a:text-blue-500 prose-img:rounded-xl">
                            {readme ? (
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {readme}
                                </ReactMarkdown>
                            ) : (
                                <p className="text-zinc-500 italic">该仓库暂无 README 或 SKILL.MD 说明文档。</p>
                            )}
                        </article>
                    )}
                </div>
            </main>

            {/* Install Modal */}
            {isInstallModalOpen && (
                <SkillDetailModal
                    skill={skill}
                    onClose={() => setIsInstallModalOpen(false)}
                />
            )}
        </div>
    );
}

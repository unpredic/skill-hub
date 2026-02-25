'use client';

import React, { useState, useEffect } from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { mockSkills, Skill } from '@/data/mockSkills';
import { ArrowLeft, Terminal, Download, Github } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import * as LucideIcons from 'lucide-react';
import SkillDetailModal from '@/components/SkillDetailModal';

export default function SkillDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [skill, setSkill] = useState<Skill | null>(null);
    const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);

    useEffect(() => {
        if (params.id) {
            const foundSkill = mockSkills.find(s => s.id === params.id);
            if (foundSkill) {
                setSkill(foundSkill);
            } else {
                notFound();
            }
        }
    }, [params.id]);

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
                        <p className="text-lg text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed max-w-2xl">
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
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 shadow-sm">
                    <article className="prose prose-zinc dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-blue-600 dark:prose-a:text-blue-400 hover:prose-a:text-blue-500 prose-img:rounded-xl">
                        {skill.readme ? (
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {skill.readme}
                            </ReactMarkdown>
                        ) : (
                            <p className="text-zinc-500 italic">暂无详细说明文档。</p>
                        )}
                    </article>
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

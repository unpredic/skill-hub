'use client';

import React, { useState, useEffect } from 'react';
import { notFound, useParams, useRouter, useSearchParams } from 'next/navigation';
import { Skill } from '@/data/mockSkills';
import { ArrowLeft, Terminal, Github, Loader2, Trash2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import * as LucideIcons from 'lucide-react';
import SkillDetailModal from '@/components/SkillDetailModal';
import StatsBadge from '@/components/StatsBadge';

export default function SkillDetailPage() {
    const params = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const [skill, setSkill] = useState<Skill | null>(null);
    const [readme, setReadme] = useState<string | null>(null);
    const [isLoadingSkill, setIsLoadingSkill] = useState(true);
    const [isLoadingReadme, setIsLoadingReadme] = useState(true);
    const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const hasIncrementedView = React.useRef(false); // 用于防止重复增加浏览量

    useEffect(() => {
        if (!params.id) return;

        const fetchSkillData = async () => {
            setIsLoadingSkill(true);
            try {
                // 只在第一次加载时增加浏览量
                const incrementView = !hasIncrementedView.current;
                const res = await fetch(`/api/skills/${params.id}?incrementView=${incrementView}`);
                if (!res.ok) {
                    if (res.status === 404) notFound();
                    throw new Error('Failed to fetch skill');
                }
                const data = await res.json();
                setSkill(data);

                // 标记已经增加过浏览量
                if (incrementView) {
                    hasIncrementedView.current = true;
                }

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
            <div className="min-h-screen flex items-center justify-center bg-bg-100 dark:bg-zinc-950">
                <Loader2 className="w-8 h-8 animate-spin text-accent-200" />
            </div>
        );
    }

    if (!skill) return null;

    const IconComponent = skill.iconName && ((LucideIcons as unknown) as Record<string, React.ElementType>)[skill.iconName]
        ? ((LucideIcons as unknown) as Record<string, React.ElementType>)[skill.iconName]
        : LucideIcons.Package;

    return (
        <div className="min-h-screen bg-bg-100 dark:bg-zinc-950 font-sans transition-colors duration-500 selection:bg-accent-200/20 selection:text-accent-200">
            {/* Header / Nav */}
            <header className="sticky top-0 z-40 bg-bg-100/70 dark:bg-zinc-950/70 backdrop-blur-xl border-b border-bg-300/30">
                <div className="max-w-5xl mx-auto px-6 sm:px-8">
                    <div className="flex items-center justify-between py-5">
                        <button
                            onClick={() => {
                                const tab = searchParams.get('tab');
                                router.push(tab ? `/?tab=${tab}` : '/');
                            }}
                            className="flex items-center gap-2 text-text-200 hover:text-text-100 transition-all duration-300 hover:-translate-x-1"
                        >
                            <ArrowLeft size={18} />
                            <span className="font-bold text-sm tracking-tight">返回</span>
                        </button>

                        <div className="flex items-center gap-4">
                            {skill.gitLabUrl && (
                                <a
                                    href={skill.gitLabUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 bg-white/40 dark:bg-zinc-900/40 backdrop-blur-md border border-bg-300/30 text-text-200 px-5 py-2.5 rounded-2xl text-sm font-bold hover:bg-white/80 dark:hover:bg-zinc-800/80 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300"
                                >
                                    <Github size={16} />
                                    <span className="hidden sm:inline">代码仓库</span>
                                </a>
                            )}
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-500 px-5 py-2.5 rounded-2xl text-sm font-bold hover:bg-red-500 hover:text-white hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
                            >
                                {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} className="group-hover:rotate-12 transition-transform" />}
                                <span className="hidden sm:inline">{isDeleting ? '正在删除...' : '下架技能'}</span>
                            </button>
                            <button
                                onClick={() => setIsInstallModalOpen(true)}
                                className="flex items-center gap-2 bg-accent-200 text-white px-6 py-2.5 rounded-2xl text-sm font-bold shadow-lg shadow-accent-200/20 hover:bg-accent-200/90 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 active:scale-95"
                            >
                                <Terminal size={17} />
                                安装技能
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-5xl mx-auto px-6 sm:px-8 py-12 space-y-12">
                {/* Hero section */}
                <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-accent-200/20 to-primary-100/20 rounded-[3rem] blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                    <div className="relative flex flex-col md:flex-row items-center md:items-start gap-6 bg-bg-100/60 dark:bg-zinc-900/60 backdrop-blur-2xl border border-bg-300/30 p-8 md:p-10 rounded-[2rem] shadow-xl shadow-bg-300/10">
                        <div className="p-5 md:p-6 bg-accent-200/10 dark:bg-accent-200/20 rounded-2xl text-accent-200 shadow-inner shrink-0 group-hover:scale-105 transition-transform duration-500 ease-out">
                            <IconComponent size={48} strokeWidth={1.5} />
                        </div>
                        <div className="flex-1 text-center md:text-left pt-1">
                            <h1 className="text-2xl md:text-4xl font-black text-text-100 mb-3 tracking-tighter leading-tight">
                                {skill.title}
                            </h1>
                            <p className="text-base md:text-lg text-text-200 mb-5 leading-relaxed max-w-2xl font-medium tracking-tight break-words">
                                {skill.description}
                            </p>

                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-5">
                                {skill.views !== undefined && (
                                    <div className="relative group/stat">
                                        <div className="absolute -inset-4 bg-accent-200/10 blur-2xl rounded-full opacity-0 group-hover/stat:opacity-100 transition-opacity duration-700" />
                                        <StatsBadge
                                            icon="TrendingUp"
                                            value={skill.views}
                                            className="!py-2.5 !px-6 !bg-white/40 dark:!bg-white/5 !border-accent-200/30 !ring- ring-accent-200/5 shadow-xl"
                                        />
                                    </div>
                                )}
                                <div className="flex flex-wrap items-center gap-2">
                                    {skill.targetApps.map(app => (
                                        <span key={app} className="px-3 py-1 bg-bg-200 dark:bg-zinc-800 text-text-100 rounded-lg text-[10px] font-black tracking-wider uppercase border border-bg-300/20">
                                            {app}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Markdown Readme */}
                <div className="bg-bg-100/50 dark:bg-zinc-900/50 backdrop-blur-xl border border-bg-300/30 rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-bg-300/5 min-h-[400px] relative transition-all duration-500 group">
                    <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:opacity-40 transition-opacity">
                        <LucideIcons.FileText size={40} className="text-bg-300" />
                    </div>

                    {isLoadingReadme ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center space-y-6">
                            <div className="relative">
                                <div className="w-12 h-12 border-4 border-bg-300/20 border-t-accent-200 rounded-full animate-spin"></div>
                                <div className="absolute inset-0 w-12 h-12 border-4 border-accent-200/20 rounded-full"></div>
                            </div>
                            <div className="text-center">
                                <p className="text-text-100 font-bold tracking-tight">拉取技术文档中</p>
                                <p className="text-text-200 text-sm mt-1">正在连接 Git 仓库节点...</p>
                            </div>
                        </div>
                    ) : (
                        <article className="prose prose-zinc dark:prose-invert max-w-none 
                            prose-headings:text-text-100 prose-headings:font-black prose-headings:tracking-tighter
                            prose-p:text-text-200 prose-p:leading-relaxed prose-p:tracking-tight
                            prose-a:text-accent-200 prose-a:font-bold prose-a:no-underline hover:prose-a:underline
                            prose-strong:text-text-100 prose-strong:font-black
                            prose-code:text-accent-200 prose-code:bg-accent-200/5 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:before:content-none prose-code:after:content-none
                            prose-pre:bg-bg-200/50 dark:prose-pre:bg-zinc-800/50 prose-pre:border prose-pre:border-bg-300/30 prose-pre:rounded-2xl
                            prose-img:rounded-[2rem] prose-img:shadow-2xl
                            prose-li:text-text-200
                        ">
                            {readme ? (
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {readme}
                                </ReactMarkdown>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-20 opacity-40">
                                    <LucideIcons.SearchX size={48} className="mb-4" />
                                    <p className="text-xl font-bold italic tracking-tight">暂无详细说明文档</p>
                                </div>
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

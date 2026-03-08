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

                        <div className="flex items-center gap-3">
                            {skill.gitLabUrl && (
                                <a
                                    href={skill.gitLabUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 bg-white/5 hover:bg-white/10 dark:bg-zinc-800/50 dark:hover:bg-zinc-700/50 backdrop-blur-md border border-white/10 dark:border-white/5 text-text-200 hover:text-text-100 px-5 py-2.5 rounded-2xl text-[13px] font-bold hover:shadow-lg transition-all duration-300"
                                >
                                    <Github size={15} />
                                    <span className="hidden sm:inline tracking-wide">代码仓库</span>
                                </a>
                            )}
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="flex items-center gap-2 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 text-red-500/80 hover:text-red-500 px-5 py-2.5 rounded-2xl text-[13px] font-bold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
                            >
                                {isDeleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} className="group-hover:rotate-12 transition-transform" />}
                                <span className="hidden sm:inline tracking-wide">{isDeleting ? '正在删除...' : '下架技能'}</span>
                            </button>
                            <button
                                onClick={() => setIsInstallModalOpen(true)}
                                className="flex items-center gap-2 bg-gradient-to-r from-accent-200 to-accent-300 text-white px-6 py-2.5 rounded-2xl text-[13px] font-bold shadow-lg shadow-accent-200/20 hover:shadow-xl hover:shadow-accent-200/30 hover:-translate-y-0.5 transition-all duration-300 active:scale-95"
                            >
                                <Terminal size={15} />
                                <span className="tracking-wide">安装技能</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-6 sm:px-8 py-12">
                <div className="flex flex-col lg:flex-row gap-12 xl:gap-20">

                    {/* Left Column - Main Details */}
                    <div className="flex-1 space-y-12 min-w-0">
                        {/* Title and Description */}
                        <div className="flex flex-col gap-6">
                            <h1 className="text-4xl md:text-5xl font-black text-text-100 tracking-tighter leading-tight">
                                {skill.title}
                            </h1>
                            <p className="text-lg md:text-xl text-text-200 leading-relaxed font-medium tracking-tight">
                                {skill.description}
                            </p>
                        </div>

                        {/* Markdown Readme */}
                        <div className="bg-[#1a1c23] dark:bg-[#1a1c23] rounded-3xl shadow-2xl min-h-[400px] relative transition-all duration-500 group overflow-hidden border border-white/5">
                            <div className="flex items-center gap-3 px-8 md:px-12 py-5 bg-[#23252d] dark:bg-[#23252d]">
                                <LucideIcons.FileText size={18} className="text-gray-400" />
                                <span className="text-[15px] font-bold text-gray-200 font-mono tracking-wide">SKILL.md</span>
                            </div>

                            <div className="absolute top-20 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
                                <LucideIcons.FileText size={120} className="text-bg-300" />
                            </div>

                            <div className="p-8 md:p-12 relative z-10 w-full min-h-[300px]">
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
                                            <div className="flex flex-col items-center justify-center flex-1 py-10 opacity-40">
                                                <LucideIcons.SearchX size={48} className="mb-4" />
                                                <p className="text-xl font-bold italic tracking-tight">暂无详细说明文档</p>
                                            </div>
                                        )}
                                    </article>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Sidebar Metadata */}
                    <div className="w-full lg:w-72 xl:w-80 shrink-0 space-y-10 lg:border-l border-bg-300/30 pt-10 lg:pt-0 lg:pl-10 xl:pl-12">
                        {/* VIEWS */}
                        <div>
                            <h3 className="text-[11px] font-mono font-bold text-text-200 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <LucideIcons.TrendingUp size={14} /> Total Views
                            </h3>
                            <div className="text-4xl font-black text-text-100 tracking-tight">
                                {skill.views !== undefined ? skill.views.toLocaleString() : '0'}
                            </div>
                        </div>

                        {/* REPOSITORY */}
                        {skill.gitLabUrl && (
                            <div>
                                <h3 className="text-[11px] font-mono font-bold text-text-200 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <LucideIcons.Github size={14} /> Repository
                                </h3>
                                <a
                                    href={skill.gitLabUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-text-100 font-medium hover:text-accent-200 transition-colors break-words flex items-center gap-1.5 group"
                                >
                                    {skill.gitLabUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                                    <LucideIcons.ExternalLink size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                </a>
                            </div>
                        )}

                        {/* TARGET APPS */}
                        {skill.targetApps && skill.targetApps.length > 0 && (
                            <div>
                                <h3 className="text-[11px] font-mono font-bold text-text-200 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <LucideIcons.Layers size={14} /> Target Apps
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {skill.targetApps.map(app => (
                                        <span key={app} className="px-3 py-1.5 bg-bg-200 dark:bg-zinc-800 text-text-100 rounded-lg text-xs font-bold tracking-wider border border-bg-300/20">
                                            {app}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* UPLOADER */}
                        {skill.uploader && (
                            <div>
                                <h3 className="text-[11px] font-mono font-bold text-text-200 uppercase tracking-widest mb-3 flex items-center gap-2">
                                    <LucideIcons.User size={14} /> Uploader
                                </h3>
                                <div className="text-sm text-text-100 font-medium">
                                    @{skill.uploader}
                                </div>
                            </div>
                        )}

                        {/* SECURITY AUDITS */}
                        <div>
                            <h3 className="text-[11px] font-mono font-bold text-text-200 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <LucideIcons.ShieldCheck size={14} /> Security Audits
                            </h3>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-text-100">Gen Agent Trust Hub</span>
                                    <span className="px-2 py-0.5 bg-green-500/10 text-green-500 text-[10px] font-bold tracking-widest rounded uppercase">PASS</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-text-100">Socket</span>
                                    <span className="px-2 py-0.5 bg-green-500/10 text-green-500 text-[10px] font-bold tracking-widest rounded uppercase">PASS</span>
                                </div>
                            </div>
                        </div>
                    </div>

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

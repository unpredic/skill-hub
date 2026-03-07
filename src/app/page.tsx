'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Plus, Layers, Settings2, Trash2, X as CloseIcon, Loader2, Check } from 'lucide-react';
import SkillCard from '@/components/SkillCard';
import PromptCard from '@/components/PromptCard';
import SkillDetailModal from '@/components/SkillDetailModal';
import SubmitSkillModal from '@/components/SubmitSkillModal';
import SubmitBatchSkillModal from '@/components/SubmitBatchSkillModal';
import SubmitPromptModal from '@/components/SubmitPromptModal';
import { Skill } from '@/data/mockSkills';
import { mockPrompts, PromptSkill } from '@/data/promptSkills';
import { Suspense } from 'react';

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Main content states
  const [activeTab, setActiveTab] = useState<'skills' | 'prompts'>((searchParams.get('tab') as 'skills' | 'prompts') || 'skills');
  const [skills, setSkills] = useState<Skill[]>([]);
  const [prompts, setPrompts] = useState<PromptSkill[]>(mockPrompts);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [availableTags, setAvailableTags] = useState<string[]>([]);

  // Management states
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBatchDeleting, setIsBatchDeleting] = useState(false);

  // Modal states
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isBatchSubmitModalOpen, setIsBatchSubmitModalOpen] = useState(false);
  const [isPromptSubmitModalOpen, setIsPromptSubmitModalOpen] = useState(false);

  useEffect(() => {
    // 模拟从 API 获取数据
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [skillsRes, promptsRes, tagsRes] = await Promise.all([
          fetch('/api/skills'),
          fetch('/api/prompts'),
          fetch('/api/tags')
        ]);

        const skillsData = await skillsRes.json();
        const promptsData = await promptsRes.json();
        const tagsData = await tagsRes.ok ? await tagsRes.json() : [];

        setSkills(skillsData);
        setPrompts(promptsData);
        setAvailableTags(tagsData);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleInstallClick = (skill: Skill) => {
    if (isSelectionMode) return;
    setSelectedSkill(skill);
  };

  const toggleSelectSkill = (id: string) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleBatchDelete = async () => {
    if (selectedIds.size === 0) return;

    const typeName = activeTab === 'skills' ? '技能' : '提示词';
    const confirmed = window.confirm(`确定要永久删除选中的 ${selectedIds.size} 个${typeName}吗？此操作不可逆。`);
    if (!confirmed) return;

    setIsBatchDeleting(true);
    try {
      const apiUrl = activeTab === 'skills' ? '/api/skills/batch/delete' : '/api/prompts/batch/delete';
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: Array.from(selectedIds) })
      });

      if (!response.ok) throw new Error('批量删除失败');

      const data = await response.json();
      if (activeTab === 'skills') {
        setSkills(prev => prev.filter(skill => !selectedIds.has(skill.id)));
      } else {
        setPrompts(prev => prev.filter(prompt => !selectedIds.has(prompt.id)));
      }
      setSelectedIds(new Set());
      setIsSelectionMode(false);
      alert(data.message);
    } catch (error) {
      console.error(error);
      alert('删除过程中发生错误，请稍后再试。');
    } finally {
      setIsBatchDeleting(false);
    }
  };

  const handleTabChange = (tab: 'skills' | 'prompts') => {
    setActiveTab(tab);
    exitSelectionMode();
    // Update URL without refreshing
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', tab);
    router.replace(`/?${params.toString()}`, { scroll: false });
  };

  const exitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedIds(new Set());
  };

  const handleSelectAll = () => {
    const currentItems = activeTab === 'skills' ? filteredSkills : filteredPrompts;
    if (selectedIds.size === currentItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(currentItems.map(s => s.id)));
    }
  };

  const handleSubmitSuccess = (newSkill: Skill) => {
    setSkills(prev => [newSkill, ...prev]);
  };

  const handleBatchSubmitSuccess = (newSkills: Skill[]) => {
    setSkills(prev => [...newSkills, ...prev]);
  };

  const handlePromptSubmitSuccess = (newPrompt: PromptSkill) => {
    setPrompts(prev => [newPrompt, ...prev]);
  };

  // 过滤并按浏览量排序
  const filteredSkills = skills
    .filter(skill => {
      return skill.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        skill.description.toLowerCase().includes(searchQuery.toLowerCase());
    })
    .sort((a, b) => (b.views || 0) - (a.views || 0)); // 默认按浏览量从高到低排序

  const filteredPrompts = prompts
    .filter(prompt => {
      const matchesSearch = prompt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prompt.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prompt.content.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTag = !selectedTag || prompt.tag === selectedTag;

      return matchesSearch && matchesTag;
    })
    .sort((a, b) => (b.views || 0) - (a.views || 0)); // 默认按浏览量从高到低排序

  return (
    <div className="min-h-screen bg-bg-100 font-sans transition-colors duration-500">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-bg-100/80 dark:bg-bg-100/20 backdrop-blur-2xl border-b border-bg-300/30 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-4 gap-8">
            {/* Left: Brand & Tabs */}
            <div className="flex items-center gap-8 shrink-0">
              <div className="flex items-center gap-3 group cursor-pointer">
                <div className="w-10 h-10 bg-accent-200/10 rounded-xl flex items-center justify-center group-hover:bg-accent-200/20 transition-colors duration-300">
                  <span className="text-accent-200 font-black text-xl italic">S</span>
                </div>
                <h1 className="text-xl font-black text-text-100 tracking-tighter group-hover:text-accent-200 transition-colors duration-300">
                  Inner-Skill-Hub
                </h1>
              </div>

              {/* Navigation Tabs - Moved here for stability */}
              <div className="flex bg-bg-200 dark:bg-bg-300/20 p-1 rounded-2xl">
                <button
                  onClick={() => handleTabChange('skills')}
                  className={`px-6 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'skills'
                    ? 'bg-bg-100 dark:bg-white/10 text-accent-200 shadow-sm'
                    : 'text-text-200 hover:text-text-100'
                    }`}
                >
                  技能
                </button>
                <button
                  onClick={() => handleTabChange('prompts')}
                  className={`px-6 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'prompts'
                    ? 'bg-bg-100 dark:bg-white/10 text-accent-200 shadow-sm'
                    : 'text-text-200 hover:text-text-100'
                    }`}
                >
                  提示词
                </button>
              </div>
            </div>

            {/* Middle: Search Box */}
            <div className="flex-1 max-w-2xl relative group">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search size={18} className="text-text-200 group-focus-within:text-accent-200 transition-colors duration-300" />
              </div>
              <input
                type="text"
                placeholder={activeTab === 'skills' ? "搜索技能仓库..." : "搜索提示词..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-bg-200/50 dark:bg-bg-300/10 border-none focus:ring-2 focus:ring-accent-200/30 text-text-100 pl-11 pr-4 py-2.5 rounded-2xl text-[15px] font-medium transition-all duration-300 placeholder:text-text-200/60"
              />
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => setIsSelectionMode(!isSelectionMode)}
                className={`flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-[14px] font-bold transition-all duration-300 ${isSelectionMode
                  ? 'bg-accent-200 text-white shadow-[0_4px_12px_rgba(255,140,66,0.3)]'
                  : 'bg-bg-200 dark:bg-bg-300/20 text-text-200 hover:bg-bg-300/50 hover:text-accent-200 dark:hover:bg-bg-300/40'
                  }`}
              >
                <Settings2 size={16} />
                <span className="hidden lg:inline">{isSelectionMode ? '退出管理' : (activeTab === 'skills' ? '管理技能' : '管理提示词')}</span>
              </button>
              {activeTab === 'skills' && (
                <button
                  onClick={() => setIsBatchSubmitModalOpen(true)}
                  className="flex items-center justify-center gap-2 bg-bg-200 dark:bg-bg-300/20 text-text-200 hover:bg-bg-300/50 hover:text-accent-200 px-4 sm:px-5 py-2.5 rounded-full text-[14px] font-bold transition-all duration-300"
                  title="批量提交"
                >
                  <Layers size={16} />
                  <span className="hidden lg:inline">批量提交</span>
                </button>
              )}
              <button
                onClick={() => activeTab === 'skills' ? setIsSubmitModalOpen(true) : setIsPromptSubmitModalOpen(true)}
                className="flex items-center justify-center gap-2 bg-bg-200 dark:bg-bg-300/20 text-text-200 hover:bg-accent-200 hover:text-white px-4 sm:px-5 py-2.5 rounded-full text-[14px] font-bold transition-all duration-300 hover:shadow-[0_4px_12px_rgba(255,140,66,0.3)] hover:-translate-y-0.5"
                title={activeTab === 'skills' ? "单个提交技能" : "提交提示词"}
              >
                <Plus size={16} />
                <span className="hidden lg:inline">{activeTab === 'skills' ? '单个提交' : '提交提示词'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tag Filter Bar for Prompts - Relocated to main area */}
        {activeTab === 'prompts' && availableTags.length > 0 && (
          <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 custom-scrollbar no-scrollbar">
            <button
              onClick={() => setSelectedTag(null)}
              className={`flex-shrink-0 px-6 py-2 rounded-full text-[13px] font-bold transition-all duration-300 border ${selectedTag === null
                ? 'bg-accent-200/15 text-accent-200 border-accent-200/30 shadow-[0_0_20px_-5px_rgba(255,236,218,0.2)]'
                : 'bg-bg-200/50 dark:bg-bg-300/10 text-text-200 border-transparent hover:bg-bg-300/50 hover:text-accent-200'
                }`}
            >
              全部
            </button>
            {availableTags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`flex-shrink-0 px-6 py-2 rounded-full text-[13px] font-bold transition-all duration-300 border ${selectedTag === tag
                  ? 'bg-accent-200/15 text-accent-200 border-accent-200/30 shadow-[0_0_20px_-5px_rgba(255,236,218,0.2)]'
                  : 'bg-bg-200/50 dark:bg-bg-300/10 text-text-200 border-transparent hover:bg-bg-300/50 hover:text-accent-200'
                  }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-2xl w-full"></div>
            ))}
          </div>
        ) : (activeTab === 'skills' ? filteredSkills : filteredPrompts).length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {activeTab === 'skills' ? (
              filteredSkills.map(skill => (
                <SkillCard
                  key={skill.id}
                  skill={skill}
                  onInstallClick={handleInstallClick}
                  isSelectionMode={isSelectionMode}
                  isSelected={selectedIds.has(skill.id)}
                  onToggleSelect={toggleSelectSkill}
                />
              ))
            ) : (
              filteredPrompts.map(prompt => (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  isSelectionMode={isSelectionMode}
                  isSelected={selectedIds.has(prompt.id)}
                  onToggleSelect={toggleSelectSkill}
                />
              ))
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 bg-bg-200 dark:bg-bg-300/20 shadow-inner rounded-3xl flex items-center justify-center mb-5 hover:-translate-y-1 transition-transform duration-500">
              <Search size={36} className="text-text-200" />
            </div>
            <h3 className="text-xl font-bold text-text-100 mb-2">未找到匹配项</h3>
            <p className="text-text-200 text-[15px] max-w-sm font-medium">
              按您的搜索和筛选条件，未能找到匹配的{activeTab === 'skills' ? '技能仓库' : '提示词'}。尝试调整搜索词或提交新内容。
            </p>
          </div>
        )
        }
      </main >

      {/* Modals */}
      {
        selectedSkill && (
          <SkillDetailModal
            skill={selectedSkill}
            onClose={() => setSelectedSkill(null)}
          />
        )
      }

      {
        isSubmitModalOpen && (
          <SubmitSkillModal
            onClose={() => setIsSubmitModalOpen(false)}
            onSubmitSuccess={handleSubmitSuccess}
          />
        )
      }

      {
        isBatchSubmitModalOpen && (
          <SubmitBatchSkillModal
            onClose={() => setIsBatchSubmitModalOpen(false)}
            onSubmitSuccess={handleBatchSubmitSuccess}
          />
        )
      }
      {
        isPromptSubmitModalOpen && (
          <SubmitPromptModal
            onClose={() => setIsPromptSubmitModalOpen(false)}
            onSubmitSuccess={handlePromptSubmitSuccess}
          />
        )
      }

      {/* Floating Batch Action Bar */}
      {
        isSelectionMode && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 animate-in slide-in-from-bottom-5 duration-500 w-full max-w-lg px-4">
            <div className="bg-bg-100/90 dark:bg-bg-100/20 text-text-100 px-7 py-5 rounded-[2rem] shadow-[0_20px_40px_-12px_rgba(0,0,0,0.15)] flex items-center justify-between gap-6 backdrop-blur-xl border border-bg-300/30 dark:border-white/10">
              <div className="flex items-center gap-5">
                <button
                  onClick={handleSelectAll}
                  className="flex items-center gap-2 group transition-opacity hover:opacity-80"
                >
                  <div className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all duration-300 ${selectedIds.size === (activeTab === 'skills' ? filteredSkills : filteredPrompts).length && (activeTab === 'skills' ? filteredSkills : filteredPrompts).length > 0
                    ? 'bg-accent-200 border-transparent'
                    : 'border-text-200/30 bg-bg-200/50'
                    }`}>
                    {selectedIds.size === (activeTab === 'skills' ? filteredSkills : filteredPrompts).length && (activeTab === 'skills' ? filteredSkills : filteredPrompts).length > 0 && (
                      <Check size={14} className="text-white" strokeWidth={3} />
                    )}
                  </div>
                  <span className="text-[14px] font-bold text-text-100 whitespace-nowrap">全选</span>
                </button>
                <div className="w-px h-5 bg-text-200/20" />
                <div className="flex items-center gap-2.5">
                  <span className="text-[14px] font-bold bg-accent-200/10 text-accent-200 px-2.5 py-1 rounded-lg">
                    {selectedIds.size}
                  </span>
                  <span className="text-[14px] font-bold text-text-100 whitespace-nowrap">项已选择</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={exitSelectionMode}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-bg-300/30 text-[14px] font-bold text-text-200 transition-colors whitespace-nowrap shrink-0"
                  disabled={isBatchDeleting}
                >
                  <CloseIcon size={16} />
                  取消
                </button>
                <button
                  onClick={handleBatchDelete}
                  disabled={selectedIds.size === 0 || isBatchDeleting}
                  className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-2xl text-[14px] font-bold transition-all duration-300 shadow-lg hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(239,68,68,0.5)] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none whitespace-nowrap shrink-0"
                >
                  {isBatchDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                </button>
              </div>
            </div>
          </div>
        )
      }
    </div >
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-bg-100"><Loader2 className="w-8 h-8 animate-spin text-accent-200" /></div>}>
      <HomeContent />
    </Suspense>
  );
}

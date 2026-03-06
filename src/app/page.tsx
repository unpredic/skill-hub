'use client';

import React, { useState, useEffect } from 'react';
import { Search, Plus, Layers, Settings2, Trash2, X as CloseIcon, Loader2, Check } from 'lucide-react';
import SkillCard from '@/components/SkillCard';
import SkillDetailModal from '@/components/SkillDetailModal';
import SubmitSkillModal from '@/components/SubmitSkillModal';
import SubmitBatchSkillModal from '@/components/SubmitBatchSkillModal';
import { Skill } from '@/data/mockSkills';

export default function Home() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Management states
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBatchDeleting, setIsBatchDeleting] = useState(false);

  // Modal states
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isBatchSubmitModalOpen, setIsBatchSubmitModalOpen] = useState(false);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/skills');
      if (res.ok) {
        const data = await res.json();
        setSkills(data);
      }
    } catch (error) {
      console.error('Failed to fetch skills:', error);
    } finally {
      setIsLoading(false);
    }
  };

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

    const confirmed = window.confirm(`确定要永久删除选中的 ${selectedIds.size} 个技能吗？此操作不可逆。`);
    if (!confirmed) return;

    setIsBatchDeleting(true);
    try {
      const response = await fetch('/api/skills/batch/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: Array.from(selectedIds) })
      });

      if (!response.ok) throw new Error('批量删除失败');

      const data = await response.json();
      setSkills(prev => prev.filter(skill => !selectedIds.has(skill.id)));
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

  const exitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedIds(new Set());
  };

  const handleSelectAll = () => {
    if (selectedIds.size === filteredSkills.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredSkills.map(s => s.id)));
    }
  };

  const handleSubmitSuccess = (newSkill: Skill) => {
    setSkills(prev => [newSkill, ...prev]);
  };

  const handleBatchSubmitSuccess = (newSkills: Skill[]) => {
    setSkills(prev => [...newSkills, ...prev]);
  };

  const filteredSkills = skills.filter(skill => {
    return skill.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.description.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-bg-100 font-sans transition-colors duration-500">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-bg-100/80 dark:bg-bg-100/20 backdrop-blur-2xl border-b border-bg-300/30 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4 gap-4">
            {/* Left: Logo */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 bg-accent-orange/10 dark:bg-accent-orange/20 rounded-xl flex items-center justify-center">
                <span className="text-accent-orange font-bold text-xl">S</span>
              </div>
              <h1 className="text-xl font-bold text-text-100 tracking-tight hidden md:block">Inner-Skill-Hub</h1>
            </div>

            {/* Center: Search Bar */}
            <div className="flex-1 max-w-xl px-2">
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-200 group-focus-within:text-accent-orange transition-colors" size={18} />
                <input
                  type="text"
                  placeholder="搜索技能..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-5 py-2.5 bg-bg-200 dark:bg-bg-200/20 border-transparent text-sm md:text-[15px] font-medium rounded-full text-text-100 placeholder:text-text-200/50 focus:outline-none focus:ring-2 focus:ring-accent-orange/50 transition-all shadow-inner"
                />
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => setIsSelectionMode(!isSelectionMode)}
                className={`flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-[14px] font-bold transition-all duration-300 ${isSelectionMode
                  ? 'bg-accent-orange text-white shadow-[0_4px_12px_rgba(255,140,66,0.3)]'
                  : 'bg-bg-200 dark:bg-bg-300/20 text-text-200 hover:bg-bg-300/50 hover:text-accent-orange dark:hover:bg-bg-300/40'
                  }`}
              >
                <Settings2 size={16} />
                <span className="hidden lg:inline">{isSelectionMode ? '退出管理' : '管理技能'}</span>
              </button>
              <button
                onClick={() => setIsBatchSubmitModalOpen(true)}
                className="flex items-center justify-center gap-2 bg-bg-200 dark:bg-bg-300/20 text-text-200 hover:bg-bg-300/50 hover:text-accent-orange px-4 sm:px-5 py-2.5 rounded-full text-[14px] font-bold transition-all duration-300"
                title="批量提交"
              >
                <Layers size={16} />
                <span className="hidden lg:inline">批量提交</span>
              </button>
              <button
                onClick={() => setIsSubmitModalOpen(true)}
                className="flex items-center justify-center gap-2 bg-bg-200 dark:bg-bg-300/20 text-text-200 hover:bg-accent-orange hover:text-white px-4 sm:px-5 py-2.5 rounded-full text-[14px] font-bold transition-all duration-300 hover:shadow-[0_4px_12px_rgba(255,140,66,0.3)] hover:-translate-y-0.5"
                title="单个提交"
              >
                <Plus size={16} />
                <span className="hidden lg:inline">单个提交</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-2xl w-full"></div>
            ))}
          </div>
        ) : filteredSkills.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredSkills.map(skill => (
              <SkillCard
                key={skill.id}
                skill={skill}
                onInstallClick={handleInstallClick}
                isSelectionMode={isSelectionMode}
                isSelected={selectedIds.has(skill.id)}
                onToggleSelect={toggleSelectSkill}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 bg-bg-200 dark:bg-bg-300/20 shadow-inner rounded-3xl flex items-center justify-center mb-5 hover:-translate-y-1 transition-transform duration-500">
              <Search size={36} className="text-text-200" />
            </div>
            <h3 className="text-xl font-bold text-text-100 mb-2">未找到技能</h3>
            <p className="text-text-200 text-[15px] max-w-sm font-medium">
              按您的搜索和筛选条件，未能找到匹配的技能仓库。尝试调整搜索词或提交新的技能。
            </p>
          </div>
        )}
      </main>

      {/* Modals */}
      {selectedSkill && (
        <SkillDetailModal
          skill={selectedSkill}
          onClose={() => setSelectedSkill(null)}
        />
      )}

      {isSubmitModalOpen && (
        <SubmitSkillModal
          onClose={() => setIsSubmitModalOpen(false)}
          onSubmitSuccess={handleSubmitSuccess}
        />
      )}

      {isBatchSubmitModalOpen && (
        <SubmitBatchSkillModal
          onClose={() => setIsBatchSubmitModalOpen(false)}
          onSubmitSuccess={handleBatchSubmitSuccess}
        />
      )}

      {/* Floating Batch Action Bar */}
      {isSelectionMode && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 animate-in slide-in-from-bottom-5 duration-500 w-full max-w-lg px-4">
          <div className="bg-bg-100/90 dark:bg-bg-100/20 text-text-100 px-7 py-5 rounded-[2rem] shadow-[0_20px_40px_-12px_rgba(0,0,0,0.15)] flex items-center justify-between gap-6 backdrop-blur-xl border border-bg-300/30 dark:border-white/10">
            <div className="flex items-center gap-5">
              <button
                onClick={handleSelectAll}
                className="flex items-center gap-2 group transition-opacity hover:opacity-80"
              >
                <div className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all duration-300 ${selectedIds.size === filteredSkills.length && filteredSkills.length > 0
                  ? 'bg-accent-orange border-transparent'
                  : 'border-text-200/30 bg-bg-200/50'
                  }`}>
                  {selectedIds.size === filteredSkills.length && filteredSkills.length > 0 && (
                    <Check size={14} className="text-white" strokeWidth={3} />
                  )}
                </div>
                <span className="text-[14px] font-bold text-text-100 whitespace-nowrap">全选</span>
              </button>
              <div className="w-px h-5 bg-text-200/20" />
              <div className="flex items-center gap-2.5">
                <span className="text-[14px] font-bold bg-accent-orange/10 text-accent-orange px-2.5 py-1 rounded-lg">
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
                删除选中
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

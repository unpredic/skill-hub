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
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-zinc-900 dark:bg-zinc-100 rounded-lg flex items-center justify-center">
                <span className="text-white dark:text-zinc-900 font-bold text-lg">S</span>
              </div>
              <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">Inner-Skill-Hub</h1>
            </div>

            <div className="flex items-center gap-3 flex-1 sm:max-w-md w-full justify-end">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                  <input
                    type="text"
                    placeholder="搜索技能..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-zinc-100 dark:bg-zinc-900 border-transparent focus:bg-white dark:focus:bg-zinc-950 border focus:border-zinc-300 dark:focus:border-zinc-700 text-sm md:text-base rounded-full text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/10 transition-all"
                  />
                </div>
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                  <button
                    onClick={() => setIsSelectionMode(!isSelectionMode)}
                    className={`shrink-0 flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors border ${isSelectionMode
                      ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-transparent'
                      : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                      }`}
                  >
                    <Settings2 size={16} />
                    <span className="hidden sm:inline">{isSelectionMode ? '退出管理' : '管理技能'}</span>
                  </button>
                  <button
                    onClick={() => setIsBatchSubmitModalOpen(true)}
                    className="shrink-0 flex items-center justify-center gap-2 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 px-4 py-2 rounded-full text-sm font-medium transition-colors"
                  >
                    <Layers size={16} />
                    <span className="hidden sm:inline">Submit Batch</span>
                  </button>
                  <button
                    onClick={() => setIsSubmitModalOpen(true)}
                    className="shrink-0 flex items-center justify-center gap-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 rounded-full text-sm font-medium transition-all hover:bg-zinc-800 dark:hover:bg-zinc-100 shadow-sm active:scale-95"
                  >
                    <Plus size={16} />
                    <span className="hidden sm:inline">Submit Skill</span>
                  </button>
                </div>
              </div>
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
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-900 rounded-full flex items-center justify-center mb-4">
              <Search size={32} className="text-zinc-400" />
            </div>
            <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-50 mb-1">未找到技能</h3>
            <p className="text-zinc-500 max-w-sm">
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
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 animate-in slide-in-from-bottom-5 duration-300 w-full max-w-lg px-4">
          <div className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-6 py-4 rounded-2xl shadow-2xl flex items-center justify-between gap-6 border border-white/10 dark:border-black/5 backdrop-blur-md">
            <div className="flex items-center gap-4">
              <button
                onClick={handleSelectAll}
                className="flex items-center gap-2 group transition-opacity hover:opacity-80"
              >
                <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${selectedIds.size === filteredSkills.length && filteredSkills.length > 0
                  ? 'bg-zinc-100 dark:bg-zinc-900 border-transparent'
                  : 'border-white/30 dark:border-black/20'
                  }`}>
                  {selectedIds.size === filteredSkills.length && filteredSkills.length > 0 && (
                    <Check size={12} className="text-zinc-900 dark:text-white" />
                  )}
                </div>
                <span className="text-sm font-medium">全选</span>
              </button>
              <div className="w-px h-4 bg-white/20 dark:bg-zinc-900/10" />
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold bg-white/20 dark:bg-zinc-900/10 px-2 py-0.5 rounded-lg">
                  {selectedIds.size}
                </span>
                <span className="text-sm font-medium">项已选择</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={exitSelectionMode}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/10 dark:hover:bg-zinc-900/5 text-sm font-medium transition-colors"
                disabled={isBatchDeleting}
              >
                <CloseIcon size={16} />
                取消
              </button>
              <button
                onClick={handleBatchDelete}
                disabled={selectedIds.size === 0 || isBatchDeleting}
                className="flex items-center gap-2 px-4 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-bold transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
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

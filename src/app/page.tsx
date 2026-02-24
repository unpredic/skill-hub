'use client';

import React, { useState, useEffect } from 'react';
import { Search, Plus } from 'lucide-react';
import SkillCard from '@/components/SkillCard';
import SkillDetailModal from '@/components/SkillDetailModal';
import SubmitSkillModal from '@/components/SubmitSkillModal';
import { Skill } from '@/data/mockSkills';

export default function Home() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal states
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);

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
    setSelectedSkill(skill);
  };

  const handleSubmitSuccess = (newSkill: Skill) => {
    setSkills(prev => [newSkill, ...prev]);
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
              <div className="relative w-full max-w-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={16} className="text-zinc-400" />
                </div>
                <input
                  type="text"
                  placeholder="搜索技能..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-zinc-100 dark:bg-zinc-900 border-transparent focus:bg-white dark:focus:bg-zinc-950 border focus:border-zinc-300 dark:focus:border-zinc-700 text-sm md:text-base rounded-full text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 dark:focus:ring-white/10 transition-all"
                />
              </div>
              <button
                onClick={() => setIsSubmitModalOpen(true)}
                className="shrink-0 flex items-center justify-center gap-2 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-white text-white dark:text-zinc-900 px-4 py-2 rounded-full text-sm font-medium transition-colors"
              >
                <Plus size={16} />
                <span className="hidden sm:inline">Submit Skill</span>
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
    </div>
  );
}

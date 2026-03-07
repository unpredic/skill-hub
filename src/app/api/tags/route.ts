import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { PromptSkill } from '@/data/promptSkills';

const PROMPTS_FILE = path.join(process.cwd(), 'prompts.json');

const getStoredPrompts = (): PromptSkill[] => {
    if (!fs.existsSync(PROMPTS_FILE)) {
        return [];
    }
    try {
        const data = fs.readFileSync(PROMPTS_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (err) {
        console.error('Error reading prompts.json', err);
        return [];
    }
};

export async function GET() {
    try {
        const prompts = getStoredPrompts();
        // 提取所有的 tag 并去重，过滤空值
        const extractedTags = prompts
            .map(p => p.tag)
            .filter(tag => tag && typeof tag === 'string' && tag.trim() !== '');

        // 将系统默认标签和提取出的历史标签合并去重
        const defaultTags = ['Rules', 'Workflows'];
        const allTags = Array.from(new Set([...defaultTags, ...extractedTags]));

        return NextResponse.json(allTags);
    } catch (error) {
        console.error('Failed to get tags:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

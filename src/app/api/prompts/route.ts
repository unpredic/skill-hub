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

const savePrompts = (prompts: PromptSkill[]) => {
    fs.writeFileSync(PROMPTS_FILE, JSON.stringify(prompts, null, 2));
};

export async function GET() {
    const stored = getStoredPrompts();
    return NextResponse.json(stored);
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { title, description, content, tag } = body;

        if (!title || !content) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const newPrompt: PromptSkill = {
            id: `p${Date.now()}`,
            title,
            description: description || '',
            content,
            tag,
            uploader: 'InnerNetUser', // In a real app, this comes from auth session
            iconName: 'Sparkles',
            views: 0, // 初始化浏览量
            createdAt: new Date().toISOString().split('T')[0]
        };

        const stored = getStoredPrompts();
        stored.unshift(newPrompt);
        savePrompts(stored);

        return NextResponse.json(newPrompt, { status: 201 });
    } catch (error) {
        console.error('Failed to save prompt:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

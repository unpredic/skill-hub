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

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    const { id } = params;

    // 检查是否需要增加浏览量（通过查询参数控制）
    const url = new URL(request.url);
    const incrementView = url.searchParams.get('incrementView') !== 'false';

    const stored = getStoredPrompts();
    const promptIndex = stored.findIndex(p => p.id === id);

    if (promptIndex === -1) {
        return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
    }

    // 只在需要时增加浏览量
    if (incrementView) {
        if (!stored[promptIndex].views) {
            stored[promptIndex].views = 0;
        }
        stored[promptIndex].views += 1;
        savePrompts(stored);
    }

    return NextResponse.json(stored[promptIndex]);
}

export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;
        const body = await request.json();
        const { title, description, content, iconName, tag } = body;

        const stored = getStoredPrompts();
        const promptIndex = stored.findIndex(p => p.id === id);

        if (promptIndex === -1) {
            return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
        }

        // 更新内容
        stored[promptIndex] = {
            ...stored[promptIndex],
            title: title || stored[promptIndex].title,
            description: description !== undefined ? description : stored[promptIndex].description,
            content: content || stored[promptIndex].content,
            iconName: iconName || stored[promptIndex].iconName,
            tag: tag !== undefined ? tag : stored[promptIndex].tag,
            updatedAt: new Date().toISOString().split('T')[0]
        };

        savePrompts(stored);
        return NextResponse.json(stored[promptIndex]);
    } catch (error) {
        console.error('Failed to update prompt:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = params;
        const stored = getStoredPrompts();
        const promptIndex = stored.findIndex(p => p.id === id);

        if (promptIndex === -1) {
            return NextResponse.json({ error: 'Prompt not found' }, { status: 404 });
        }

        stored.splice(promptIndex, 1);
        savePrompts(stored);

        return NextResponse.json({ message: 'Prompt deleted successfully' });
    } catch (error) {
        console.error('Failed to delete prompt:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

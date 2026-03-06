import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { PromptSkill } from '@/data/promptSkills';

const PROMPTS_FILE = path.join(process.cwd(), 'prompts.json');

export async function POST(request: Request) {
    try {
        const { ids } = await request.json();

        if (!ids || !Array.isArray(ids)) {
            return NextResponse.json({ error: 'Invalid IDs' }, { status: 400 });
        }

        if (!fs.existsSync(PROMPTS_FILE)) {
            return NextResponse.json({ error: 'Prompts file not found' }, { status: 404 });
        }

        const data = fs.readFileSync(PROMPTS_FILE, 'utf-8');
        let prompts: PromptSkill[] = JSON.parse(data);

        const initialLength = prompts.length;
        prompts = prompts.filter(prompt => !ids.includes(prompt.id));

        if (prompts.length === initialLength) {
            return NextResponse.json({ message: 'No prompts were deleted' }, { status: 200 });
        }

        fs.writeFileSync(PROMPTS_FILE, JSON.stringify(prompts, null, 2));

        return NextResponse.json({
            message: `成功删除 ${initialLength - prompts.length} 个提示词`,
            deletedCount: initialLength - prompts.length
        });
    } catch (error) {
        console.error('Failed to batch delete prompts:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

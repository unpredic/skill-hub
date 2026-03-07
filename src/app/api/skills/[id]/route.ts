import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Skill } from '@/data/mockSkills';

const SKILLS_FILE = path.join(process.cwd(), 'skills.json');

const getStoredSkills = (): Skill[] => {
    if (!fs.existsSync(SKILLS_FILE)) {
        return [];
    }
    try {
        const data = fs.readFileSync(SKILLS_FILE, 'utf-8');
        return JSON.parse(data);
    } catch {
        console.error('Error reading skills.json');
        return [];
    }
};

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    const { id } = params;
    
    // 检查是否需要增加浏览量（通过查询参数控制）
    const url = new URL(request.url);
    const incrementView = url.searchParams.get('incrementView') !== 'false';

    const stored = getStoredSkills();
    const skillIndex = stored.findIndex(s => s.id === id);

    if (skillIndex === -1) {
        return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
    }

    // 只在需要时增加浏览量
    if (incrementView) {
        if (!stored[skillIndex].views) {
            stored[skillIndex].views = 0;
        }
        stored[skillIndex].views += 1;
        saveSkills(stored);
    }

    return NextResponse.json(stored[skillIndex]);
}

const saveSkills = (skills: Skill[]) => {
    fs.writeFileSync(SKILLS_FILE, JSON.stringify(skills, null, 2));
};

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    const { id } = params;
    const stored = getStoredSkills();
    const skillIndex = stored.findIndex(s => s.id === id);

    if (skillIndex === -1) {
        return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
    }

    // 从数据库记录移除
    stored.splice(skillIndex, 1);
    saveSkills(stored);

    // 同步清理专属缓存目录（若存在）避免无用残留
    try {
        const cacheDir = path.join(process.cwd(), '.cloned_skills', id);
        if (fs.existsSync(cacheDir)) {
            fs.rmSync(cacheDir, { recursive: true, force: true });
        }
    } catch (err) {
        console.error('Failed to cleanup skill cloned cache during deletion:', err);
    }

    return NextResponse.json({ message: 'Skill deleted successfully' });
}

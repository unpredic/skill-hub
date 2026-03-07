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
    } catch (err) {
        console.error('Error reading skills.json', err);
        return [];
    }
};

const saveSkills = (skills: Skill[]) => {
    fs.writeFileSync(SKILLS_FILE, JSON.stringify(skills, null, 2));
};

export async function GET() {
    const stored = getStoredSkills();
    return NextResponse.json(stored);
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { gitLabUrl, title, description, targetApps } = body;

        // Validate
        if (!gitLabUrl) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Auto-generate title from URL if not provided
        let finalTitle = title;
        if (!finalTitle || finalTitle.trim() === '') {
            const parts = gitLabUrl.replace(/\.git$/, '').split('/');
            finalTitle = parts[parts.length - 1] || 'Untitled Skill';
        }

        const newSkill: Skill = {
            id: `skill-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
            gitLabUrl,
            title: finalTitle,
            description: description || gitLabUrl,
            targetApps,
            uploader: 'InnerNetUser', // In a real app, this comes from auth session
            iconName: 'Package', // Default icon
            downloads: 0,
            views: 0 // 初始化浏览量
        };

        const stored = getStoredSkills();
        stored.unshift(newSkill);
        saveSkills(stored);

        return NextResponse.json(newSkill, { status: 201 });
    } catch (error) {
        console.error('Failed to save skill:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

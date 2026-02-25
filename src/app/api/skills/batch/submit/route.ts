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

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { skills } = body;

        if (!skills || !Array.isArray(skills) || skills.length === 0) {
            return NextResponse.json({ error: 'Missing or invalid skills data' }, { status: 400 });
        }

        const stored = getStoredSkills();
        const newSkills: Skill[] = [];

        for (const item of skills) {
            const { gitLabUrl, title, description, path, targetApps } = item;

            if (!gitLabUrl || !title) {
                continue;
            }

            const newSkill: Skill = {
                id: `skill-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
                gitLabUrl,
                title,
                description: description || gitLabUrl,
                path: path || '/',
                targetApps: targetApps || [],
                uploader: 'InnerNetUser',
                iconName: 'Package',
                downloads: 0
            };

            newSkills.push(newSkill);
        }

        // Add new skills to the beginning
        stored.unshift(...newSkills);
        saveSkills(stored);

        return NextResponse.json({ added: newSkills }, { status: 201 });
    } catch (error) {
        console.error('Failed to save batch skills:', error);
        return NextResponse.json({ error: '服务器内部错误' }, { status: 500 });
    }
}

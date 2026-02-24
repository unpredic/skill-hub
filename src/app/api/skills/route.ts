import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { mockSkills, Skill } from '@/data/mockSkills';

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
    // Ensure that mockSkills are also returned for preview purposes if requested, 
    // but to prevent duplicates, we only return stored + mock if stored doesn't contain them.
    // Actually, just returning stored followed by mock is fine for this demo.
    const storedIds = new Set(stored.map(s => s.id));
    const uniqueMocks = mockSkills.filter(s => !storedIds.has(s.id));

    return NextResponse.json([...stored, ...uniqueMocks]);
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
            description: description || 'No description provided.',
            targetApps,
            uploader: 'InnerNetUser', // In a real app, this comes from auth session
            iconName: 'Package', // Default icon
            downloads: 0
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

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

const saveSkills = (skills: Skill[]) => {
    fs.writeFileSync(SKILLS_FILE, JSON.stringify(skills, null, 2));
};

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { ids } = body;

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return NextResponse.json({ error: 'Missing or invalid skill IDs' }, { status: 400 });
        }

        const stored = getStoredSkills();
        const initialCount = stored.length;

        // Filter out the skills to be deleted
        const updatedSkills = stored.filter(skill => !ids.includes(skill.id));

        if (updatedSkills.length === initialCount) {
            return NextResponse.json({ message: 'No skills found to delete' });
        }

        // Save updated skills list
        saveSkills(updatedSkills);

        // Cleanup cache directories for deleted skills
        const cacheBaseDir = path.join(process.cwd(), '.cloned_skills');
        const results = {
            deletedCount: initialCount - updatedSkills.length,
            cleanupErrors: [] as string[]
        };

        for (const id of ids) {
            try {
                const cacheDir = path.join(cacheBaseDir, id);
                if (fs.existsSync(cacheDir)) {
                    fs.rmSync(cacheDir, { recursive: true, force: true });
                }
            } catch (err) {
                console.error(`Failed to cleanup cache for ${id}:`, err);
                results.cleanupErrors.push(id);
            }
        }

        return NextResponse.json({
            message: `Successfully deleted ${results.deletedCount} skills`,
            results
        });

    } catch (error) {
        console.error('Batch delete error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import util from 'util';
import fs from 'fs';
import path from 'path';

const execPromise = util.promisify(exec);

const findSkillFiles = (dir: string, fileList: string[] = []): string[] => {
    const files = fs.readdirSync(dir);

    for (const file of files) {
        // Skip .git and node_modules directories
        if (file === '.git' || file === 'node_modules') continue;

        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isDirectory()) {
            findSkillFiles(filePath, fileList);
        } else if (file === 'SKILL.md') {
            fileList.push(filePath);
        }
    }

    return fileList;
};

const parseSkillYaml = (content: string) => {
    // Extract block between ---
    const yamlMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!yamlMatch) return null;

    const yamlContent = yamlMatch[1];

    const nameMatch = yamlContent.match(/name:\s*(.+)/);
    const descMatch = yamlContent.match(/description:\s*(.+)/);

    if (!nameMatch) return null;

    return {
        name: nameMatch[1].trim() || '',
        description: descMatch ? descMatch[1].trim() : ''
    };
};

export async function POST(request: Request) {
    let tempDir = '';
    try {
        const body = await request.json();
        const { url } = body;

        if (!url) {
            return NextResponse.json({ error: 'Git URL is required' }, { status: 400 });
        }

        const cloneBaseDir = path.join(process.cwd(), '.cloned_skills');
        if (!fs.existsSync(cloneBaseDir)) {
            fs.mkdirSync(cloneBaseDir, { recursive: true });
        }

        const tempFolderName = `batch-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
        tempDir = path.join(cloneBaseDir, tempFolderName);

        // Clone the repository
        try {
            let cloneUrl = url;
            const token = process.env.GITLAB_PRIVATE_TOKEN;

            if (token && (url.includes('gitlab') || url.includes('git'))) {
                // If it's an HTTP/HTTPS URL and doesn't already have credentials, inject the token
                if (url.startsWith('http://') || url.startsWith('https://')) {
                    const urlObj = new URL(url);
                    if (!urlObj.username) {
                        urlObj.username = 'oauth2';
                        urlObj.password = token;
                        cloneUrl = urlObj.toString();
                    }
                }
            }

            await execPromise(`git clone ${cloneUrl} "${tempDir}"`);
        } catch (execError) {
            console.error('Git clone failed:', execError);
            return NextResponse.json({ error: '无法克隆该仓库，请检查链接或权限' }, { status: 500 });
        }

        // Find all SKILL.md files
        const skillFiles = findSkillFiles(tempDir);

        const detectedSkills = [];

        for (const file of skillFiles) {
            try {
                const content = fs.readFileSync(file, 'utf-8');
                const parsed = parseSkillYaml(content);

                if (parsed && parsed.name) {
                    // Normalize relative path for UI or reference
                    const relativePath = path.relative(tempDir, path.dirname(file)).replace(/\\/g, '/');

                    detectedSkills.push({
                        name: parsed.name,
                        description: parsed.description,
                        path: relativePath === '' ? '/' : `/${relativePath}`
                    });
                }
            } catch (err) {
                console.error(`Error reading or parsing ${file}:`, err);
            }
        }

        return NextResponse.json({ skills: detectedSkills });
    } catch (error) {
        console.error('Batch detect error:', error);
        return NextResponse.json({ error: '服务器内部错误' }, { status: 500 });
    } finally {
        // Clean up temp directory
        if (tempDir && fs.existsSync(tempDir)) {
            try {
                fs.rmSync(tempDir, { recursive: true, force: true });
            } catch (cleanupError) {
                console.error('Failed to clean up temp dir:', tempDir, cleanupError);
            }
        }
    }
}

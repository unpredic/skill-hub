import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import util from 'util';
import { Skill } from '@/data/mockSkills';

const execPromise = util.promisify(exec);
const SKILLS_FILE = path.join(process.cwd(), 'skills.json');

const getStoredSkills = (): Skill[] => {
    if (!fs.existsSync(SKILLS_FILE)) {
        return [];
    }
    try {
        const data = fs.readFileSync(SKILLS_FILE, 'utf-8');
        return JSON.parse(data);
    } catch {
        return [];
    }
};

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    const { id } = params;

    // 1. 获取技能数据，得到 gitLabUrl
    const allSkills = getStoredSkills();

    // 我们在这里仅依靠全量已保存到 skills.json 里的真实技能

    const skill = allSkills.find(s => s.id === id);

    if (!skill) {
        return NextResponse.json({ error: 'Skill not found' }, { status: 404 });
    }

    if (!skill.gitLabUrl) {
        return NextResponse.json({ readme: null });
    }

    // 2. 准备永久缓存的专门克隆目录
    const cacheBaseDir = path.join(process.cwd(), '.cloned_skills');
    if (!fs.existsSync(cacheBaseDir)) {
        fs.mkdirSync(cacheBaseDir, { recursive: true });
    }

    const tempDirName = id; // 直接用 id 做目录名进行持久化缓存
    const tempDirPath = path.join(cacheBaseDir, tempDirName);
    const gitOptions = {
        timeout: 15000,
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0' }
    };

    try {
        if (fs.existsSync(tempDirPath) && fs.existsSync(path.join(tempDirPath, '.git'))) {
            // 如果目录和 Git 仓库已存在，执行 git pull
            const pullCommand = `git pull`;
            await execPromise(pullCommand, {
                cwd: tempDirPath,
                ...gitOptions
            });
        } else {
            // 如果不存在，执行浅克隆
            // 但如果目录存在却不是一个 git 仓库（比如之前拉取失败残留），先清空
            if (fs.existsSync(tempDirPath)) {
                fs.rmSync(tempDirPath, { recursive: true, force: true });
            }

            let cloneUrl = skill.gitLabUrl;
            const token = process.env.GITLAB_PRIVATE_TOKEN;

            if (token && (cloneUrl.includes('gitlab') || cloneUrl.includes('git'))) {
                if (cloneUrl.startsWith('http://') || cloneUrl.startsWith('https://')) {
                    try {
                        const urlObj = new URL(cloneUrl);
                        if (!urlObj.username) {
                            urlObj.username = 'oauth2';
                            urlObj.password = token;
                            cloneUrl = urlObj.toString();
                        }
                    } catch {
                        console.error('Invalid URL for token injection:', cloneUrl);
                    }
                }
            }

            const cloneCommand = `git clone --depth 1 ${cloneUrl} ${tempDirName}`;
            await execPromise(cloneCommand, {
                cwd: cacheBaseDir,
                ...gitOptions
            });
        }

        // 3. 寻找 Markdown 文档。
        // 如果 skill 对象中带有 path，则说明是从批量导入来的子技能，应直接去该相对目录寻找 SKILL.md
        const basePath = skill.path ? path.join(tempDirPath, skill.path) : tempDirPath;
        const candidateFiles = ['SKILL.MD', 'SKILL.md', 'skill.md', 'README.md', 'readme.md'];
        let readmeContent = null;

        for (const file of candidateFiles) {
            const filePath = path.join(basePath, file);
            if (fs.existsSync(filePath)) {
                const content = fs.readFileSync(filePath, 'utf-8');
                // 移除 YAML Frontmatter (开头处的 --- 到 --- 之间的内容)
                readmeContent = content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
                break;
            }
        }

        // 4. (已移除) 原来在使用完毕后会清理临时目录，现在改为永久缓存。

        return NextResponse.json({ readme: readmeContent });
    } catch (error) {
        console.error('Failed to pull or read repository for skill:', id, error);

        // 克隆失败（可能是网络、无权限），由于我们想持久化缓存，这里只清理非完整的破损目录
        // 如果 `.git` 尚未生成说明 clone 被打断，则予以删除以防下次卡死在 pull 阶段
        if (fs.existsSync(tempDirPath) && !fs.existsSync(path.join(tempDirPath, '.git'))) {
            try {
                fs.rmSync(tempDirPath, { recursive: true, force: true });
            } catch (cleanupError) {
                console.error('Failed to clean up broken temp dir:', cleanupError);
            }
        }

        // 容错返回 null 或者默认 readme
        const fallbackReadme = skill.readme || null;
        return NextResponse.json({
            readme: fallbackReadme,
            error: 'Failed to fetch external readme. Using fallback if available.'
        });
    }
}

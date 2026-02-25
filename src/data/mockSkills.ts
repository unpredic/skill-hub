export interface Skill {
    id: string;
    gitLabUrl: string;
    title: string;
    description: string;
    targetApps: string[]; // e.g. "Claude Code", "Cline", "OpenCode"
    uploader: string;
    iconName?: string;
    downloads?: number;
    readme?: string;
    path?: string; // The relative path inside the repository where the SKILL.md is located
}

export const mockSkills: Skill[] = [];

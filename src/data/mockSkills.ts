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
}

export const mockSkills: Skill[] = [];

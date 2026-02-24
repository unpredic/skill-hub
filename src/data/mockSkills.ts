export interface Skill {
    id: string;
    gitLabUrl: string;
    title: string;
    description: string;
    targetApps: string[]; // e.g. "Claude Code", "Cline", "OpenCode"
    uploader: string;
    iconName?: string;
    downloads?: number;
}

export const mockSkills: Skill[] = [
    {
        id: "1",
        gitLabUrl: "https://gitlab.example.com/ai-skills/claude-react-helper",
        title: "React Component Generator",
        description: "Automatically scaffolds functional React components with Tailwind CSS using best practices.",
        targetApps: ["Claude Code", "Cline"],
        uploader: "yuuki",
        iconName: "Code2",
        downloads: 120
    },
    {
        id: "2",
        gitLabUrl: "https://gitlab.example.com/ai-skills/python-data-analyzer",
        title: "Data Analysis Script Generator",
        description: "Generates robust Python scripts for data cleaning and exploratory data analysis using Pandas.",
        targetApps: ["Claude Code", "OpenCode"],
        uploader: "alex",
        iconName: "Database",
        downloads: 85
    },
    {
        id: "3",
        gitLabUrl: "https://gitlab.example.com/ai-skills/docker-compose-wizard",
        title: "Docker Compose Wizard",
        description: "Creates complex multi-container docker-compose setups with sensible defaults for Next.js, Postgres and Redis.",
        targetApps: ["Cline", "OpenCode"],
        uploader: "devops-team",
        iconName: "Container",
        downloads: 300
    },
    {
        id: "4",
        gitLabUrl: "https://gitlab.example.com/ai-skills/vue3-composition-api",
        title: "Vue 3 Composition Helper",
        description: "Assists in writing Vue 3 components using the Composition API and Script Setup syntax.",
        targetApps: ["Claude Code"],
        uploader: "sarah",
        iconName: "FileCode2",
        downloads: 42
    }
];

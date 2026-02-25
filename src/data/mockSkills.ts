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

const defaultReadme = `
# Overview

This skill provides an automated solution for your development environment. It seamlessly integrates into your existing workflow, ensuring high-quality and consistent outputs.

## Features

- ⚡️ **High Performance**: Optimized for speed and low latency.
- 🛠️ **Customizable**: Tweak the configurations to match your exact needs.
- 📦 **Zero Dependencies**: Lightweight and easy to install.

# Code

Here's a quick example of how it operates under the hood:

\`\`\`typescript
import { AutomationSkill } from './skill';

const skill = new AutomationSkill({
  target: 'app',
  mode: 'strict'
});

async function run() {
  await skill.initialize();
  const result = await skill.execute();
  console.log('Result:', result);
}

run();
\`\`\`

# Installation Guide

1. Click the **Install** button to copy the installation command.
2. Open your terminal in your desired directory (Global or Project-specific).
3. Paste and run the command.
4. The skill will be ready to use in your target application.
`;

export const mockSkills: Skill[] = [
    {
        id: "1",
        gitLabUrl: "https://gitlab.example.com/ai-skills/claude-react-helper",
        title: "React Component Generator",
        description: "Automatically scaffolds functional React components with Tailwind CSS using best practices.",
        targetApps: ["Claude Code", "Cline"],
        uploader: "yuuki",
        iconName: "Code2",
        downloads: 120,
        readme: defaultReadme
    },
    {
        id: "2",
        gitLabUrl: "https://gitlab.example.com/ai-skills/python-data-analyzer",
        title: "Data Analysis Script Generator",
        description: "Generates robust Python scripts for data cleaning and exploratory data analysis using Pandas.",
        targetApps: ["Claude Code", "OpenCode"],
        uploader: "alex",
        iconName: "Database",
        downloads: 85,
        readme: defaultReadme
    },
    {
        id: "3",
        gitLabUrl: "https://gitlab.example.com/ai-skills/docker-compose-wizard",
        title: "Docker Compose Wizard",
        description: "Creates complex multi-container docker-compose setups with sensible defaults for Next.js, Postgres and Redis.",
        targetApps: ["Cline", "OpenCode"],
        uploader: "devops-team",
        iconName: "Container",
        downloads: 300,
        readme: defaultReadme
    },
    {
        id: "4",
        gitLabUrl: "https://gitlab.example.com/ai-skills/vue3-composition-api",
        title: "Vue 3 Composition Helper",
        description: "Assists in writing Vue 3 components using the Composition API and Script Setup syntax.",
        targetApps: ["Claude Code"],
        uploader: "sarah",
        iconName: "FileCode2",
        downloads: 42,
        readme: defaultReadme
    }
];

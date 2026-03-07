export interface PromptSkill {
    id: string;
    title: string;
    description: string;
    content: string;
    uploader: string;
    iconName?: string;
    tag?: string;
    views?: number; // 浏览量
    createdAt: string;
    updatedAt?: string;
}

export const mockPrompts: PromptSkill[] = [
    {
        id: 'p1',
        title: '代码审查专家',
        description: '提供深度的代码逻辑分析、性能优化建议及安全性检查。',
        content: '你是一位资深的软件架构师，请对以下代码进行严格审查：\n1. 识别潜在的逻辑漏洞\n2. 寻找性能瓶颈\n3. 检查是否符合最佳实践...',
        uploader: 'Yuuki',
        iconName: 'ShieldCheck',
        tag: 'Rules',
        createdAt: '2024-03-05'
    },
    {
        id: 'p2',
        title: 'SQL 优化助手',
        description: '帮助优化复杂的 SQL 查询语句，提高查询效率。',
        content: '你是一位数据库专家，请分析以下 SQL 语句并提供优化建议，包括索引建议和结构调整：',
        uploader: 'System',
        iconName: 'Database',
        tag: 'Workflows',
        createdAt: '2024-03-04'
    },
    {
        id: 'p3',
        title: '周报生成器',
        description: '将琐碎的任务记录转化为结构化、专业职场风格的周报。',
        content: '请根据我提供的本周工作事项，生成一份专业且简洁的周报。要求：\n- 分为“工作内容”、“产出价值”和“下周计划”三部分...',
        uploader: 'Alice',
        iconName: 'ClipboardList',
        tag: 'Other',
        createdAt: '2024-03-06'
    }
];

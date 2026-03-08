# Inner-Skill-Hub

Inner-Skill-Hub 是一个基于 Next.js 14 和 Tailwind CSS 开发的现代、极简内网技能与提示词（Prompt）仓库共享系统。它为用户提供直观的技能与提示词分类、搜索、一键获取安装代码/内容复制、以及提交自有内网 GitLab 项目的功能。

## 🌟 功能特性
- **优雅的界面交互**：现代、极简、具有科技感的自适应响应式布局设计，支持技能与提示词（Prompt）双模块。
- **智能安装指南与内容提取**：针对技能模块，提供不同系统及平台的一键克隆构建命令；针对提示词模块，提供一键复制功能。
- **自动抓取机制**：提交阶段支持向内网 GitLab 发起鉴权请求，自动补全项目仓库名称及简介。
- **灵活的存储**：直接基于本地 `skills.json` 和 `prompts.json` 的轻量化数据持久化机制。

---

## 🚀 启动与部署

### 方式一：Docker 一键部署（推荐）
系统支持使用 Docker 进行单点部署运行，适合在服务器持续提供服务。

1. **环境准备**：确保宿主机已安装 Docker 及 docker-compose。
2. **根目录启动**:
```bash
# 后台启动服务并进行打包构建
docker-compose up -d --build
```
> **注意**：`skills.json` 和 `prompts.json` 自动挂载到当前工作目录下的对应文件内，即使容器重启，用户提供的新技能与提示词数据也不会丢失。

### 方式二：本地开发
启动前端开发服务器：
```bash
npm install
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 即可在浏览器实时预览。

---

## ⚙️ 环境变量
在使用自动提取 GitLab 仓库信息前，请配置如下环境变量：

| 变量名 | 必填 | 默认 | 描述 |
| :--- | :---: | :--- | :--- |
| `GITLAB_PRIVATE_TOKEN` | 否 | 无 | 用于访问公司内部/私人 GitLab API 接口的私有 Token。配置后可支持 URL 自动抓取 Description 数据；若未配置将自动降级。 |

可以同级目录下创建 `.env.local` 并在其中声明：
```env
GITLAB_PRIVATE_TOKEN="your_personal_access_token"
```

---

## 📂 项目结构
主要涉及的目录说明：
- `src/app/page.tsx`：全局首页列表渲染及分类。
- `src/app/prompt/`：提示词模块相关页面与详情视图。
- `src/components/`：基础业务封装组件（技能卡、提示词卡、智能交互弹窗等）。
- `src/app/api/skills` 与 `src/app/api/prompts`：负责获取及追加持久数据 (`skills.json` 和 `prompts.json`) 的入口 API。
- `src/app/api/skills/fetch-info`：调用外部 GitLab 解析仓库信息的 API。


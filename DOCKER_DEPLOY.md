# Inner-Skill-Hub 内网 Docker 部署指南

本文档介绍如何在内网环境下使用 Docker 快速部署 **Inner-Skill-Hub**。

## 📋 部署前准备

1.  **宿主机环境**：
    *   已安装 `Docker` (20.10+)
    *   已安装 `Docker Compose` (1.29+ 或使用 Docker CLI 自带的 `compose` 插件)
2.  **网络要求**：
    *   能够访问企业内部 GitLab 实例（用于自动抓取 README 和批量导入技能）。
3.  **准备数据文件**：
    *   在部署目录下创建一个初始的 `skills.json` 和 `prompts.json`（如果没有的话），内容均为：
        ```json
        []
        ```

## 🚀 部署步骤

### 方式一：标准在线部署（适用于有网环境）

1.  **配置环境变量**：在项目根目录下创建一个 `.env` 文件，配置 `GITLAB_PRIVATE_TOKEN`。
2.  **启动**：执行 `docker-compose up -d --build`。

### 方式二：离线打包部署（适用于无网内网环境）

如果您的内网服务器无法访问互联网，请在**有网的机器上**先完成打包。

#### 1. 在有网机器上打包镜像
```bash
# 进入项目根目录执行构建
docker build -t inner-skill-hub:latest .

# 将镜像导出为 tar 包
docker save -o inner-skill-hub.tar inner-skill-hub:latest
```

#### 2. 将文件拷贝至内网服务器
将以下文件通过 U 盘或其他方式拷贝到内网服务器的同一目录下：
*   `inner-skill-hub.tar` (镜像包)
*   `docker-compose.yml` (编排文件)
*   `skills.json` 与 `prompts.json` (初始数据)
*   `.env` (环境变量配置)

#### 3. 在内网服务器上加载与启动
```bash
# 加载镜像
docker load -i inner-skill-hub.tar

# 修改 docker-compose.yml 禁用 build 逻辑
# 将 docker-compose.yml 中的 build 字段注释掉，直接拉取 image
```
> [!TIP]
> **内网离线版 docker-compose.yml 示例**：
> ```yaml
> services:
>   inner-skill-hub:
>     image: inner-skill-hub:latest # 直接指定本地已 load 的镜像
>     container_name: inner-skill-hub
>     ports:
>       - "3000:3000"
>     volumes:
>       - ./skills.json:/app/skills.json
>       - ./prompts.json:/app/prompts.json
>     environment:
>       - NODE_ENV=production
>       - GITLAB_PRIVATE_TOKEN=${GITLAB_PRIVATE_TOKEN:-}
>     restart: unless-stopped
> ```

```bash
# 启动服务
docker-compose up -d
```

---

## ⚙️ 核心配置说明

### 端口映射
*   默认映射宿主机的 `3000` 端口到容器的 `3000` 端口。如果您需要更改端口，请修改 `docker-compose.yml` 中的 `ports` 部分。

### 数据持久化
*   系统使用 `volumes` 将宿主机的 `skills.json` 和 `prompts.json` 挂载到容器内的 `/app/skills.json` 和 `/app/prompts.json`。
*   **注意**：所有新增、删除或修改的技能及提示词信息都会直接写入相应的 JSON 文件。请定期备份宿主机上的 `skills.json` 和 `prompts.json`。

### GitLab 自动同步
*   如果您配置了 `GITLAB_PRIVATE_TOKEN`，系统在渲染技能详情页时，会尝试异步拉取并缓存对应的 `README.md` 内容供用户查看。
*   缓存目录位于容器内的 `.cloned_skills`，目前默认为容器生命周期内有效（若需跨重启持久化缓存，可额外挂载该目录）。

## 🛠️ 常见问题

**Q: 容器启动失败，提示无法读取 skills.json 或 prompts.json？**
A: 请确保宿主机上的 `skills.json` 和 `prompts.json` 文件具有写权限。如果是 root 用户创建的文件，可能需要执行 `chmod 666 skills.json prompts.json`。

**Q: 内网环境下无法解析 GitLab 域名？**
A: 请检查宿主机的 `/etc/hosts` 或 DNS 配置，并确保 Docker 容器能够继承这些配置。

---

## 📅 更新日志
*   **2026-02-25**: 
    - 针对内网批量导入功能进行了优化。
    - 安装命令默认选择 Linux 版本。
    - 支持从多技能仓库中仅安装特定子目录下的技能。

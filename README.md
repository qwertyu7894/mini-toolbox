# 🧰 迷你工具箱 (Mini Toolbox)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16.2-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)](https://www.prisma.io)
[![shadcn/ui](https://img.shields.io/badge/shadcn/ui-latest-000?logo=shadcnui)](https://ui.shadcn.com)

> 低维护但很"完整"的迷你工具箱 — 番茄钟、待办、二维码生成、颜色与对比度检查。

**在线体验：** [qwertyu7894.github.io/mini-toolbox](https://github.com/qwertyu7894/mini-toolbox)（或自行部署到 Vercel）

---

## ✨ 功能一览

| 工具 | 说明 |
|------|------|
| ⏱ **番茄钟** | 专注计时 + 休息提醒，历史记录可回溯 |
| ✓ **待办清单** | 轻量待办管理，支持本地保存与云同步 |
| ▦ **二维码生成** | 文本 / 链接生成二维码；支持视频上传 → 生成播放页二维码 |
| ◼ **颜色与对比度** | 取色、配色方案、WCAG 对比度检查 |

**双模式：** 未登录 → 本地存储 (localStorage) / 已登录 → 云同步 (API + 数据库)

---

## 🛠 技术栈

| 层 | 技术 |
|---|---|
| 框架 | [Next.js 16](https://nextjs.org) |
| UI | [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org/) + [Tailwind CSS 4](https://tailwindcss.com) |
| 组件库 | [shadcn/ui](https://ui.shadcn.com) (手动安装) |
| 图标 | [lucide-react](https://lucide.dev) |
| 数据库 ORM | [Prisma 7](https://www.prisma.io) |
| 数据库 | SQLite (本地) / PostgreSQL (线上) |
| 认证 | [NextAuth v4](https://next-auth.js.org) (GitHub OAuth) |

---

## 🚀 快速开始（本地开发）

### 前置条件

- Node.js 18+
- npm

### 步骤

```bash
# 1. 克隆仓库
git clone https://github.com/qwertyu7894/mini-toolbox.git
cd mini-toolbox

# 2. 安装依赖
npm install

# 3. 生成 Prisma Client 并初始化 SQLite 数据库
npm run prisma:generate
npx prisma migrate dev --name init

# 4. 启动开发服务器
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 即可使用。

### 启用 GitHub 登录（可选）

```bash
cp .env.example .env.local
```

在 `.env.local` 中填写：

| 变量 | 说明 |
|---|---|
| `AUTH_GITHUB_ID` | GitHub OAuth App ID |
| `AUTH_GITHUB_SECRET` | GitHub OAuth App Secret |
| `AUTH_SECRET` | NextAuth 加密密钥（可用 `openssl rand -base64 32` 生成） |

然后访问 `/sign-in` 登录。

---

## 🌐 部署到 Vercel + PostgreSQL

Vercel 不适合使用本地 SQLite（磁盘非持久化），线上建议搭配 PostgreSQL。

### 1) 准备数据库

推荐 [Neon](https://neon.tech) 或 [Supabase](https://supabase.com) 创建免费 PostgreSQL 实例，获取 `DATABASE_URL`。

### 2) 生成 Postgres schema

项目包含两份 Prisma schema：

- `prisma/schema.prisma` — SQLite（本地开发）
- `prisma/schema.postgres.prisma` — PostgreSQL（线上）

部署时执行：

```bash
npm run prisma:generate:pg
npm run prisma:migrate:pg
```

### 3) Vercel 环境变量

在 Vercel 项目设置中配置：

- `DATABASE_URL` — PostgreSQL 连接串
- `AUTH_SECRET`
- `AUTH_GITHUB_ID`
- `AUTH_GITHUB_SECRET`

---

## 📁 项目结构

```
├── app/
│   ├── layout.tsx          # 根布局
│   ├── page.tsx            # 首页
│   ├── globals.css         # 全局样式
│   ├── sign-in/page.tsx    # 登录页
│   ├── settings/page.tsx   # 设置页
│   ├── tools/
│   │   ├── page.tsx        # 工具箱列表
│   │   ├── todos/          # 待办清单
│   │   ├── pomodoro/       # 番茄钟
│   │   ├── qr/             # 二维码生成
│   │   └── color/          # 颜色与对比度
│   └── api/                # REST API 路由
├── components/
│   ├── ui/                 # shadcn/ui 组件
│   ├── site-header.tsx     # 顶栏导航
│   ├── container.tsx       # 布局容器
│   └── tool-card.tsx       # 工具卡片
├── lib/
│   ├── db.ts               # Prisma 客户端单例
│   ├── auth-server.ts      # 服务端认证工具
│   ├── constants.ts        # 共享常量
│   └── tools.tsx           # 工具注册配置
└── prisma/
    └── schema.prisma       # 数据模型
```

---

## 📄 开源协议

本项目基于 [MIT 协议](LICENSE) 开源。

---

## 🤝 贡献

欢迎提交 Issue 或 PR！如果有新工具的想法或改进建议，直接开 issue 讨论。

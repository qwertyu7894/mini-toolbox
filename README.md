# 迷你工具箱（Next.js + Prisma + NextAuth）

一个低维护但很完整的练手全栈站：番茄钟、待办、二维码生成、颜色/对比度检查。未登录也能用；登录后启用云同步（API + 数据库）。

## 本地运行（SQLite，零配置）

1. 安装依赖

```bash
npm install
```

2. 生成 Prisma Client + 初始化数据库

```bash
npm run prisma:generate
npx prisma migrate dev --name init
```

3. 启动开发服务器

```bash
npm run dev
```

默认数据库是本地 SQLite 文件 `dev.db`（由 `prisma.config.ts` 的默认值提供）。

## 登录（GitHub OAuth）

把 `.env.example` 复制为 `.env.local` 并填写：

- `AUTH_GITHUB_ID`
- `AUTH_GITHUB_SECRET`
- `AUTH_SECRET`

然后访问 `/sign-in` 登录。

## 云同步 API

登录后这些页面会自动从 API 拉取并写回数据库：

- `/tools/todos` → `/api/todos`
- `/tools/pomodoro` → `/api/pomodoro/sessions`
- `/tools/qr` → `/api/qr`
- `/tools/color` → `/api/color/palette`

## 部署到 Vercel + Postgres（推荐）

Vercel 不适合使用本地磁盘 SQLite，所以线上建议使用 Postgres（Neon / Supabase）。

### 1) 准备 Postgres

创建数据库后拿到 `DATABASE_URL`（形如 `postgresql://...`）。

### 2) 生成并迁移（Postgres schema）

本项目包含两份 schema：

- `prisma/schema.prisma`：SQLite（本地开发）
- `prisma/schema.postgres.prisma`：Postgres（线上部署）

在 CI / 部署环境（或本地临时）执行：

```bash
npm run prisma:generate:pg
npm run prisma:migrate:pg
```

### 3) Vercel 环境变量

在 Vercel 项目里配置（至少）：

- `DATABASE_URL`：你的 Postgres 连接串
- `AUTH_SECRET`
- `AUTH_GITHUB_ID`
- `AUTH_GITHUB_SECRET`

然后部署即可。

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

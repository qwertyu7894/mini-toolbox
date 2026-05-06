# 迷你工具箱 — AI 接手指南

> 低维护但功能完整的迷你工具箱：番茄钟、待办清单、二维码生成、颜色对比度检查。

## 项目概览

Next.js 16 + React 19 + Tailwind CSS 4 + shadcn/ui + Prisma 7 + SQLite/PostgreSQL。

所有工具支持 **未登录 → localStorage** 和 **已登录 → API 云同步** 双模式。

## ⚠️ 重要陷阱（一定要看）

### Next.js 16 不是你想的那样

- `params` 在服务端组件和 API 路由中都是 **Promise**，必须 `await params`
- 文件结构、API 约定与 Next.js 14/15 有差异
- 写代码前先看 `node_modules/next/dist/docs/` 里的相关指南，注意废弃警告

### Prisma 7

- SQLite schema: `prisma/schema.prisma`
- PostgreSQL schema: `prisma/schema.postgres.prisma`
- 两份 schema 用不同 Prisma 配置文件切换（`prisma.config.ts` / `prisma.postgres.config.ts`）

### 认证

- 使用 NextAuth v4（不是 Auth.js v5）
- 服务端获取用户用 `lib/auth-server.ts` 的 `getCurrentUser()` / `requireAuth()`
- 页面端通过 `useSession().status === "authenticated"` 切换本地/云模式

## 项目结构要点

```
E:\xm/
├── app/
│   ├── tools/{id}/page.tsx    # 各工具页面
│   ├── api/{id}/route.ts      # 各工具 API
│   ├── v/[id]/page.tsx        # 视频播放页
│   └── settings/page.tsx      # 设置页（TODO）
├── components/
│   ├── ui/                    # shadcn/ui 原始组件，不做二次封装
│   ├── site-header.tsx        # 顶栏导航
│   ├── container.tsx          # 布局容器
│   └── providers.tsx          # SessionProvider 等
├── lib/
│   ├── db.ts                  # Prisma 客户端单例
│   ├── auth-server.ts         # 服务端认证
│   ├── local-storage.ts       # localStorage 读写（key 前缀 "mini-toolbox:"）
│   └── tools.tsx              # 工具注册表（加新工具改这里）
└── prisma/
    └── schema.prisma          # SQLite 数据模型
```

## 代码风格

- 文件路径别名 `@/` → `E:\xm/`
- 命名导出，不用 default export（页面组件除外）
- shadcn/ui 组件直接 import 用，不封装
- Tailwind CSS v4：用 `@tailwindcss/postcss` 插件

## 待办

- [ ] 全局暗色模式切换
- [ ] 设置页功能完善
- [ ] UI 优化

## 开发命令

```bash
npm run dev    # 启动开发服务器
npm run build  # 生产构建
npm run lint   # ESLint
```

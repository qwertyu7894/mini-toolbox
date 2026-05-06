# 迷你工具箱 (Mini Toolbox)

> 低维护、但很"完整"的迷你工具箱 — 番茄钟、待办、二维码生成、颜色与对比度检查。

## 技术栈

| 层 | 技术 |
|---|---|
| 框架 | Next.js 16 |
| UI | React 19, TypeScript, Tailwind CSS 4 |
| 组件库 | shadcn/ui (手动安装, 位于 `@/components/ui/`) |
| 图标 | lucide-react |
| 数据库 ORM | Prisma 7 |
| 数据库 | SQLite (默认) / PostgreSQL (可选) |
| 认证 | NextAuth v4 (`next-auth`) |
| 样式工具 | class-variance-authority, clsx, tailwind-merge |

## 项目结构

```
E:\xm/
├── app/
│   ├── layout.tsx          # 根布局 (SiteHeader + Providers)
│   ├── page.tsx            # 首页
│   ├── globals.css         # 全局样式
│   ├── sign-in/page.tsx    # 登录页
│   ├── settings/page.tsx   # 设置页
│   ├── tools/
│   │   ├── page.tsx        # 工具箱列表
│   │   ├── todos/page.tsx  # 待办清单
│   │   ├── pomodoro/page.tsx # 番茄钟
│   │   ├── qr/page.tsx     # 二维码生成
│   │   └── color/page.tsx  # 颜色与对比度
│   └── api/
│       ├── auth/[...nextauth]/route.ts  # NextAuth 路由
│       ├── todos/route.ts               # 待办 CRUD
│       ├── todos/[id]/route.ts          # 单条待办操作
│       ├── pomodoro/sessions/route.ts   # 番茄钟会话
│       ├── qr/route.ts                  # 二维码 API
│       └── color/palette/route.ts       # 调色板 API
├── components/
│   ├── container.tsx       # 布局容器组件
│   ├── providers.tsx       # SessionProvider 等
│   ├── site-header.tsx     # 顶栏
│   ├── tool-card.tsx       # 工具卡片组件
│   └── ui/                 # shadcn/ui 原始组件
├── lib/
│   ├── db.ts              # Prisma 客户端单例
│   ├── auth-server.ts     # 服务端认证工具函数
│   ├── local-storage.ts   # 本地存储读写 (readJson/writeJson)
│   ├── tools.tsx          # 工具定义配置
│   └── utils.ts           # cn() 工具函数
├── prisma/
│   └── schema.prisma      # 数据模型
└── public/                # 静态资源
```

## 数据模型 (Prisma)

- **User** — NextAuth 用户，关联所有业务数据
- **Account / Session / VerificationToken** — NextAuth 标准表
- **TodoList / TodoItem** — 待办清单（一对多）
- **PomodoroSession** — 番茄钟历史 (mode: string, seconds: int, startedAt, endedAt)
- **SavedQr** — 二维码历史记录
- **ColorPalette** — 颜色调色板 (colors: JSON)

## 关键约定

### 本地优先 / 云同步可选

每个工具都支持 **未登录 → 本地存储** 和 **已登录 → 云同步** 两种模式：

```
未登录 → localStorage (通过 readJson/writeJson, key 前缀 "mini-toolbox:")
已登录 → fetch API → Prisma → SQLite/PostgreSQL
```

切换逻辑在页面中通过 `useSession().status === "authenticated"` 判断。

### 工具注册

所有工具在 `lib/tools.tsx` 的 `tools` 数组中注册，自动生成首页卡片和 `/tools` 列表页。添加新工具三步：

1. `lib/tools.tsx` 中添加 `ToolId` 和 `ToolDefinition`
2. `app/tools/{id}/page.tsx` 创建页面
3. 如需服务端 API：`app/api/{id}/route.ts`

### 代码风格

- 文件路径别名: `@/` 映射到 `E:\xm/`
- 命名导出，不使用 default export（页面组件除外）
- shadcn/ui 组件不做二次封装，直接 import 用
- Tailwind CSS v4: 使用 `@tailwindcss/postcss` 插件

## 数据库

```bash
# SQLite（默认）
pnpm prisma:generate
pnpm prisma:migrate

# PostgreSQL（可选，需要额外配置）
pnpm prisma:generate:pg
pnpm prisma:migrate:pg
```

当前 schema 使用 SQLite provider。PostgreSQL 适配器已安装但需手动配置。

## 开发

```bash
pnpm dev       # 启动开发服务器
pnpm build     # 生产构建
pnpm lint      # ESLint 检查
```

## ⚠️ Next.js 版本说明

参考 `AGENTS.md`：
> **This is NOT the Next.js you know.** 当前使用的是 Next.js 16.2.4，API、约定、文件结构可能与旧版本不同。写代码前先阅读 `node_modules/next/dist/docs/` 中的相关指南，注意废弃警告。

import type { ReactNode } from "react";

export type ToolId = "pomodoro" | "todos" | "qr" | "color";

export type ToolDefinition = {
  id: ToolId;
  name: string;
  description: string;
  href: `/tools/${ToolId}`;
  badge?: string;
  icon: ReactNode;
};

function Icon({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex size-9 items-center justify-center rounded-lg border bg-card text-foreground">
      <span className="text-base font-semibold leading-none">{children}</span>
    </span>
  );
}

export const tools: ToolDefinition[] = [
  {
    id: "pomodoro",
    name: "番茄钟",
    description: "专注计时 + 休息提醒（可保存历史）",
    href: "/tools/pomodoro",
    icon: <Icon>⏱</Icon>,
  },
  {
    id: "todos",
    name: "待办清单",
    description: "轻量待办，支持本地保存与云同步（登录后）",
    href: "/tools/todos",
    icon: <Icon>✓</Icon>,
  },
  {
    id: "qr",
    name: "二维码生成",
    description: "把链接/文本变成二维码，支持最近记录",
    href: "/tools/qr",
    icon: <Icon>▦</Icon>,
  },
  {
    id: "color",
    name: "颜色与对比度",
    description: "取色、配色、对比度检查（WCAG）",
    href: "/tools/color",
    icon: <Icon>◼</Icon>,
  },
];


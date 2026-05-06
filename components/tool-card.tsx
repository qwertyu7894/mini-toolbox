import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ToolDefinition } from "@/lib/tools";

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  return (
    <Link href={tool.href} className="group block">
      <Card className="h-full transition-colors group-hover:border-foreground/30">
        <CardHeader className="flex flex-row items-start gap-3 space-y-0">
          {tool.icon}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <CardTitle className="truncate text-base">{tool.name}</CardTitle>
              {tool.badge ? (
                <Badge variant="secondary" className="shrink-0">
                  {tool.badge}
                </Badge>
              ) : null}
            </div>
            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
              {tool.description}
            </p>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-sm text-foreground/70">打开工具 →</div>
        </CardContent>
      </Card>
    </Link>
  );
}


import { Container } from "@/components/container";
import { ToolCard } from "@/components/tool-card";
import { tools } from "@/lib/tools";

export default function ToolsPage() {
  return (
    <div className="py-10">
      <Container>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">工具箱</h1>
            <p className="mt-1 text-muted-foreground">
              一组可随时扩展的小工具。未登录也能用，登录后可云同步。
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </Container>
    </div>
  );
}


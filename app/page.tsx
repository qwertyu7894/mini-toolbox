import Link from "next/link";
import { Container } from "@/components/container";
import { ToolCard } from "@/components/tool-card";
import { buttonVariants } from "@/components/ui/button";
import { tools } from "@/lib/tools";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <div className="py-10">
      <Container>
        <div className="flex flex-col gap-6">
          <section className="rounded-2xl border bg-card p-6">
            <h1 className="text-balance text-3xl font-semibold tracking-tight">
              一个低维护、但很“完整”的迷你工具箱
            </h1>
            <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">
              这是一组日常小工具的集合：番茄钟、待办、二维码生成、颜色与对比度检查。
              后续会加入登录与云同步，让你跨设备也能继续用。
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/tools"
                className={cn(buttonVariants({ variant: "default" }))}
              >
                进入工具箱
              </Link>
              <Link
                href="/tools/todos"
                className={cn(buttonVariants({ variant: "secondary" }))}
              >
                从待办开始
              </Link>
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-end justify-between gap-3">
              <h2 className="text-lg font-semibold">工具</h2>
              <Link
                href="/tools"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                查看全部 →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {tools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </section>
        </div>
      </Container>
    </div>
  );
}

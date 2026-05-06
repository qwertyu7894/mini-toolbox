"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { readJson, writeJson } from "@/lib/local-storage";
import { cn } from "@/lib/utils";

type Todo = {
  id: string;
  title: string;
  done: boolean;
  createdAt: string;
};

const KEY = "mini-toolbox:todos:v1";

type Filter = "all" | "active" | "done";

export default function TodosPage() {
  const { status } = useSession();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const cloud = status === "authenticated";

  useEffect(() => {
    if (!cloud) {
      setTodos(readJson<Todo[]>(KEY, []));
      return;
    }

    let cancelled = false;
    (async () => {
      const res = await fetch("/api/todos", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { items?: Todo[] };
      if (!cancelled && Array.isArray(data.items)) setTodos(data.items);
    })();
    return () => {
      cancelled = true;
    };
  }, [cloud]);

  useEffect(() => {
    if (!cloud) writeJson(KEY, todos);
  }, [todos, cloud]);

  const filtered = useMemo(() => {
    if (filter === "active") return todos.filter((t) => !t.done);
    if (filter === "done") return todos.filter((t) => t.done);
    return todos;
  }, [todos, filter]);

  const stats = useMemo(() => {
    const done = todos.filter((t) => t.done).length;
    return { total: todos.length, done, active: todos.length - done };
  }, [todos]);

  async function add() {
    const trimmed = title.trim();
    if (!trimmed) return;
    if (cloud) {
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title: trimmed }),
      });
      if (res.ok) {
        const data = (await res.json()) as { item?: Todo };
        if (data.item) setTodos((prev) => [data.item!, ...prev]);
        setTitle("");
      }
      return;
    }

    setTodos((prev) => [
      {
        id: crypto.randomUUID(),
        title: trimmed,
        done: false,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setTitle("");
  }

  async function toggle(id: string) {
    const current = todos.find((t) => t.id === id);
    if (!current) return;

    if (cloud) {
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
      );
      const res = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ done: !current.done }),
      });
      if (!res.ok) {
        setTodos((prev) =>
          prev.map((t) => (t.id === id ? { ...t, done: current.done } : t))
        );
      }
      return;
    }

    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  }

  async function remove(id: string) {
    if (cloud) {
      const prev = todos;
      setTodos((p) => p.filter((t) => t.id !== id));
      const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
      if (!res.ok) setTodos(prev);
      return;
    }
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }

  async function clearDone() {
    const doneIds = todos.filter((t) => t.done).map((t) => t.id);
    if (doneIds.length === 0) return;

    if (cloud) {
      const prev = todos;
      setTodos((p) => p.filter((t) => !t.done));
      const results = await Promise.allSettled(
        doneIds.map((id) => fetch(`/api/todos/${id}`, { method: "DELETE" }))
      );
      const ok = results.every(
        (r) => r.status === "fulfilled" && r.value.ok
      );
      if (!ok) setTodos(prev);
      return;
    }

    setTodos((prev) => prev.filter((t) => !t.done));
  }

  return (
    <div className="py-10">
      <Container>
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">待办清单</h1>
            <p className="mt-1 text-muted-foreground">
              {cloud ? "已启用云同步（登录态）" : "未登录：使用本地保存"}
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle>我的待办</CardTitle>
                <div className="text-sm text-muted-foreground">
                  {stats.active} 未完成 / {stats.done} 已完成
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col gap-3">
                  <div className="flex gap-2">
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="输入待办…"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") add();
                      }}
                    />
                    <Button onClick={add}>添加</Button>
                  </div>

                  <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
                    <TabsList>
                      <TabsTrigger value="all">全部</TabsTrigger>
                      <TabsTrigger value="active">未完成</TabsTrigger>
                      <TabsTrigger value="done">已完成</TabsTrigger>
                    </TabsList>
                  </Tabs>

                  <div className="divide-y rounded-lg border">
                    {filtered.length === 0 ? (
                      <div className="p-4 text-sm text-muted-foreground">
                        {todos.length === 0
                          ? "还没有待办。先添加一条吧。"
                          : "这个筛选条件下没有内容。"}
                      </div>
                    ) : (
                      filtered.map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between gap-3 p-3"
                        >
                          <button
                            type="button"
                            onClick={() => toggle(t.id)}
                            className="flex min-w-0 flex-1 items-start gap-3 text-left"
                          >
                            <span
                              className={cn(
                                "mt-0.5 inline-flex size-5 items-center justify-center rounded border text-xs",
                                t.done
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-muted-foreground/30 bg-background"
                              )}
                              aria-hidden
                            >
                              {t.done ? "✓" : ""}
                            </span>
                            <span
                              className={cn(
                                "min-w-0 flex-1 break-words",
                                t.done && "text-muted-foreground line-through"
                              )}
                            >
                              {t.title}
                            </span>
                          </button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => remove(t.id)}
                          >
                            删除
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>操作</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={clearDone}
                  disabled={stats.done === 0}
                >
                  清除已完成
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setTodos([])}
                  disabled={stats.total === 0}
                >
                  清空全部
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}


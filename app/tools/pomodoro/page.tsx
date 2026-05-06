"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { readJson, writeJson } from "@/lib/local-storage";
import { cn } from "@/lib/utils";

type Mode = "focus" | "break";

type PomodoroHistoryItem = {
  id: string;
  mode: Mode;
  startedAt: string;
  endedAt: string;
  seconds: number;
};

const HISTORY_KEY = "mini-toolbox:pomodoro:history:v1";

function pad2(n: number) {
  return n.toString().padStart(2, "0");
}

function formatClock(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${pad2(mm)}:${pad2(ss)}`;
}

export default function PomodoroPage() {
  const { status } = useSession();
  const cloud = status === "authenticated";
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [mode, setMode] = useState<Mode>("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [history, setHistory] = useState<PomodoroHistoryItem[]>([]);
  const startedAtRef = useRef<Date | null>(null);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (!cloud) {
      setHistory(readJson<PomodoroHistoryItem[]>(HISTORY_KEY, []));
      return;
    }

    let cancelled = false;
    (async () => {
      const res = await fetch("/api/pomodoro/sessions", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { items?: PomodoroHistoryItem[] };
      if (!cancelled && Array.isArray(data.items)) setHistory(data.items);
    })();
    return () => {
      cancelled = true;
    };
  }, [cloud]);

  const durationSeconds = useMemo(() => {
    return (mode === "focus" ? focusMinutes : breakMinutes) * 60;
  }, [mode, focusMinutes, breakMinutes]);

  useEffect(() => {
    if (!running) return;
    if (tickRef.current) window.clearInterval(tickRef.current);
    tickRef.current = window.setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
      tickRef.current = null;
    };
  }, [running]);

  useEffect(() => {
    if (!running) return;
    if (secondsLeft > 0) return;

    setRunning(false);
    const endedAt = new Date();
    const startedAt = startedAtRef.current ?? new Date(endedAt.getTime() - durationSeconds * 1000);
    const item: PomodoroHistoryItem = {
      id: crypto.randomUUID(),
      mode,
      startedAt: startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      seconds: durationSeconds,
    };
    setHistory((prev) => {
      const next = [item, ...prev].slice(0, 50);
      if (!cloud) writeJson(HISTORY_KEY, next);
      return next;
    });
    startedAtRef.current = null;

    if (cloud) {
      void fetch("/api/pomodoro/sessions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          mode: item.mode,
          seconds: item.seconds,
          startedAt: item.startedAt,
          endedAt: item.endedAt,
        }),
      });
    }
  }, [secondsLeft, running, mode, durationSeconds, cloud]);

  function resetTimer(nextMode: Mode = mode) {
    setRunning(false);
    setMode(nextMode);
    const nextSeconds = (nextMode === "focus" ? focusMinutes : breakMinutes) * 60;
    setSecondsLeft(nextSeconds);
    startedAtRef.current = null;
  }

  function start() {
    if (secondsLeft <= 0) resetTimer(mode);
    startedAtRef.current = new Date();
    setRunning(true);
  }

  function toggleMode() {
    resetTimer(mode === "focus" ? "break" : "focus");
  }

  function clearHistory() {
    writeJson(HISTORY_KEY, []);
    setHistory([]);
  }

  const progress = useMemo(() => {
    const total = Math.max(1, durationSeconds);
    const left = Math.max(0, secondsLeft);
    return 1 - left / total;
  }, [secondsLeft, durationSeconds]);

  return (
    <div className="py-10">
      <Container>
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">番茄钟</h1>
            <p className="mt-1 text-muted-foreground">
              专注与休息交替。{cloud ? "已启用云同步（登录态）" : "未登录：使用本地保存"}
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex h-6 items-center rounded-full border px-2 text-xs",
                      mode === "focus"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    )}
                  >
                    {mode === "focus" ? "专注" : "休息"}
                  </span>
                  <span>计时</span>
                </CardTitle>
                <Button variant="secondary" size="sm" onClick={toggleMode}>
                  切换到{mode === "focus" ? "休息" : "专注"}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center gap-4 py-4">
                  <div className="text-6xl font-semibold tabular-nums tracking-tight">
                    {formatClock(secondsLeft)}
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full transition-[width] duration-300",
                        mode === "focus" ? "bg-primary" : "bg-secondary"
                      )}
                      style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {running ? (
                      <Button variant="secondary" onClick={() => setRunning(false)}>
                        暂停
                      </Button>
                    ) : (
                      <Button onClick={start}>开始</Button>
                    )}
                    <Button variant="outline" onClick={() => resetTimer(mode)}>
                      重置
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setSecondsLeft((s) => Math.max(0, s - 60))}
                    >
                      -1 分钟
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setSecondsLeft((s) => s + 60)}
                    >
                      +1 分钟
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>参数</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  <div className="text-sm text-muted-foreground">专注（分钟）</div>
                  <Input
                    type="number"
                    min={1}
                    value={focusMinutes}
                    onChange={(e) => {
                      const v = Math.max(1, Number(e.target.value || 25));
                      setFocusMinutes(v);
                      if (mode === "focus" && !running) setSecondsLeft(v * 60);
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <div className="text-sm text-muted-foreground">休息（分钟）</div>
                  <Input
                    type="number"
                    min={1}
                    value={breakMinutes}
                    onChange={(e) => {
                      const v = Math.max(1, Number(e.target.value || 5));
                      setBreakMinutes(v);
                      if (mode === "break" && !running) setSecondsLeft(v * 60);
                    }}
                  />
                </div>
                <Button variant="outline" onClick={clearHistory}>
                  清空历史
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>最近历史</CardTitle>
              <div className="text-sm text-muted-foreground">最多保存 50 条</div>
            </CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <div className="text-sm text-muted-foreground">
                  还没有记录。完成一次专注/休息后会自动保存。
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>类型</TableHead>
                      <TableHead>开始</TableHead>
                      <TableHead>结束</TableHead>
                      <TableHead className="text-right">时长</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.map((h) => (
                      <TableRow key={h.id}>
                        <TableCell>{h.mode === "focus" ? "专注" : "休息"}</TableCell>
                        <TableCell>
                          {new Date(h.startedAt).toLocaleString()}
                        </TableCell>
                        <TableCell>{new Date(h.endedAt).toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                          {Math.round(h.seconds / 60)} 分钟
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </Container>
    </div>
  );
}


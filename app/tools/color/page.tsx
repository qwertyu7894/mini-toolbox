"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { readJson, writeJson } from "@/lib/local-storage";
import { cn } from "@/lib/utils";
import { contrastRatio, hexToRgb, normalizeHex, wcagLevel } from "@/lib/color";

type PaletteItem = { id: string; hex: string; createdAt: string };
const PALETTE_KEY = "mini-toolbox:color:palette:v1";

export default function ColorPage() {
  const { status } = useSession();
  const cloud = status === "authenticated";
  const [fg, setFg] = useState("#111827");
  const [bg, setBg] = useState("#ffffff");
  const [palette, setPalette] = useState<PaletteItem[]>([]);

  useEffect(() => {
    if (!cloud) {
      setPalette(readJson<PaletteItem[]>(PALETTE_KEY, []));
      return;
    }
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/color/palette", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { palette?: { colors?: unknown } | null };
      const colors = data.palette?.colors;
      if (!cancelled && Array.isArray(colors) && colors.every((c) => typeof c === "string")) {
        setPalette(
          (colors as string[]).map((hex) => ({
            id: crypto.randomUUID(),
            hex,
            createdAt: new Date().toISOString(),
          }))
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cloud]);

  useEffect(() => {
    if (!cloud) {
      writeJson(PALETTE_KEY, palette);
      return;
    }

    const colors = palette.map((p) => p.hex);
    const t = window.setTimeout(() => {
      void fetch("/api/color/palette", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ colors }),
      });
    }, 400);
    return () => window.clearTimeout(t);
  }, [palette, cloud]);

  const analysis = useMemo(() => {
    const fgRgb = hexToRgb(fg);
    const bgRgb = hexToRgb(bg);
    if (!fgRgb || !bgRgb) return null;
    const ratio = contrastRatio(fgRgb, bgRgb);
    return wcagLevel(ratio);
  }, [fg, bg]);

  const fgNorm = useMemo(() => normalizeHex(fg), [fg]);
  const bgNorm = useMemo(() => normalizeHex(bg), [bg]);

  function addToPalette(hex: string) {
    const n = normalizeHex(hex);
    if (!n) return;
    setPalette((prev) => {
      if (prev.some((p) => p.hex === n)) return prev;
      const item: PaletteItem = {
        id: crypto.randomUUID(),
        hex: n,
        createdAt: new Date().toISOString(),
      };
      return [item, ...prev].slice(0, 40);
    });
  }

  return (
    <div className="py-10">
      <Container>
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">颜色与对比度</h1>
            <p className="mt-1 text-muted-foreground">
              输入前景/背景色，计算 WCAG 对比度；并可保存常用调色板（{cloud ? "云同步" : "本地保存"}）。
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>对比度检查</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground">前景色</div>
                    <div className="flex gap-2">
                      <Input
                        value={fg}
                        onChange={(e) => setFg(e.target.value)}
                        placeholder="#111827"
                      />
                      <Button
                        variant="outline"
                        onClick={() => addToPalette(fg)}
                        disabled={!fgNorm}
                      >
                        收藏
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-muted-foreground">背景色</div>
                    <div className="flex gap-2">
                      <Input
                        value={bg}
                        onChange={(e) => setBg(e.target.value)}
                        placeholder="#ffffff"
                      />
                      <Button
                        variant="outline"
                        onClick={() => addToPalette(bg)}
                        disabled={!bgNorm}
                      >
                        收藏
                      </Button>
                    </div>
                  </div>
                </div>

                <div
                  className="rounded-2xl border p-6"
                  style={{
                    color: fgNorm ?? undefined,
                    background: bgNorm ?? undefined,
                  }}
                >
                  <div className="text-sm opacity-80">预览</div>
                  <div className="mt-1 text-2xl font-semibold tracking-tight">
                    The quick brown fox jumps over the lazy dog.
                  </div>
                  <div className="mt-2 text-sm opacity-80">
                    小字 / 正文 / 标题都可以在这里大致感受可读性。
                  </div>
                </div>

                {analysis ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Card>
                      <CardHeader className="py-4">
                        <CardTitle className="text-base">对比度</CardTitle>
                      </CardHeader>
                      <CardContent className="pb-4">
                        <div className="text-3xl font-semibold tabular-nums">
                          {analysis.ratio}:1
                        </div>
                        <div className="mt-1 text-sm text-muted-foreground">
                          越高越清晰。推荐正文 ≥ 4.5。
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="py-4">
                        <CardTitle className="text-base">WCAG 结果</CardTitle>
                      </CardHeader>
                      <CardContent className="pb-4">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className={cn("rounded-md border px-2 py-1", analysis.AA_normal ? "border-primary/40 bg-primary/10" : "border-muted")}>
                            AA 正文：{analysis.AA_normal ? "通过" : "未通过"}
                          </div>
                          <div className={cn("rounded-md border px-2 py-1", analysis.AA_large ? "border-primary/40 bg-primary/10" : "border-muted")}>
                            AA 大字：{analysis.AA_large ? "通过" : "未通过"}
                          </div>
                          <div className={cn("rounded-md border px-2 py-1", analysis.AAA_normal ? "border-primary/40 bg-primary/10" : "border-muted")}>
                            AAA 正文：{analysis.AAA_normal ? "通过" : "未通过"}
                          </div>
                          <div className={cn("rounded-md border px-2 py-1", analysis.AAA_large ? "border-primary/40 bg-primary/10" : "border-muted")}>
                            AAA 大字：{analysis.AAA_large ? "通过" : "未通过"}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <div className="rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
                    请输入合法的十六进制颜色（例如 `#fff` 或 `#ffffff`）。
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle>调色板</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setPalette([])}
                  disabled={palette.length === 0}
                >
                  清空
                </Button>
              </CardHeader>
              <CardContent>
                {palette.length === 0 ? (
                  <div className="text-sm text-muted-foreground">
                    暂无收藏。输入颜色后点“收藏”即可加入调色板。
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>颜色</TableHead>
                        <TableHead className="text-right">操作</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {palette.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell className="py-2">
                            <button
                              type="button"
                              className="flex items-center gap-2 text-left"
                              onClick={() => setFg(p.hex)}
                            >
                              <span
                                className="inline-flex size-5 rounded border"
                                style={{ background: p.hex }}
                                aria-hidden
                              />
                              <span className="font-mono text-sm">{p.hex}</span>
                            </button>
                          </TableCell>
                          <TableCell className="py-2 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={async () => {
                                try {
                                  await navigator.clipboard.writeText(p.hex);
                                } catch {
                                  // ignore
                                }
                              }}
                            >
                              复制
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}


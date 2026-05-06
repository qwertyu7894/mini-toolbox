"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useSession } from "next-auth/react";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { readJson, writeJson } from "@/lib/local-storage";
import { cn } from "@/lib/utils";

type QrMode = "text" | "video";

type RecentItem = {
  id: string;
  text: string;
  createdAt: string;
  type?: QrMode;
};

const RECENT_KEY = "mini-toolbox:qr:recent:v1";

const QR_OPTIONS = { margin: 1, errorCorrectionLevel: "M" as const };

function generateId() {
  try {
    return crypto.randomUUID();
  } catch {
    return Math.random().toString(36).slice(2, 10);
  }
}

export default function QrPage() {
  const { status } = useSession();
  const cloud = status === "authenticated";
  const [mode, setMode] = useState<QrMode>("text");

  const [text, setText] = useState("");
  const [size, setSize] = useState(256);
  const [dataUrl, setDataUrl] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [recent, setRecent] = useState<RecentItem[]>([]);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoName, setVideoName] = useState("");
  const [videoId, setVideoId] = useState("");

  useEffect(() => {
    if (!cloud) {
      setRecent(readJson<RecentItem[]>(RECENT_KEY, []));
      return;
    }
    let cancelled = false;
    (async () => {
      const res = await fetch("/api/qr", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { items?: RecentItem[] };
      if (!cancelled && Array.isArray(data.items)) setRecent(data.items);
    })();
    return () => {
      cancelled = true;
    };
  }, [cloud]);

  const canGenerate = text.trim().length > 0;

  function resetOutput() {
    setError("");
    setDataUrl("");
  }

  async function encodeQr(value: string, width: number) {
    return QRCode.toDataURL(value, { ...QR_OPTIONS, width });
  }

  async function generate(overrideText?: string) {
    const value = (overrideText ?? text).trim();
    if (!value) return;
    resetOutput();
    setVideoUrl("");
    setVideoName("");
    try {
      const url = await encodeQr(value, size);
      setDataUrl(url);
      saveRecent(value, "text");
    } catch (e) {
      setError(e instanceof Error ? e.message : "生成失败");
      setDataUrl("");
    }
  }

  async function handleUpload() {
    if (!videoFile) return;
    resetOutput();
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("video", videoFile);

      const res = await fetch("/api/qr/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || "上传失败");
      }

      const data = (await res.json()) as { id: string; url: string; name: string };
      setVideoUrl(data.url);
      setVideoName(data.name);
      setVideoId(data.id);

      const qrUrl = `${window.location.origin}/v/${data.id}`;
      const qrDataUrl = await encodeQr(qrUrl, size);
      setDataUrl(qrDataUrl);

      saveRecent(data.name, "video");
    } catch (e) {
      setError(e instanceof Error ? e.message : "上传失败");
      setDataUrl("");
    } finally {
      setUploading(false);
    }
  }

  async function saveRecent(displayText: string, type: QrMode) {
    if (cloud) {
      const res = await fetch("/api/qr", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: displayText }),
      });
      if (res.ok) {
        const data = (await res.json()) as { item?: RecentItem };
        if (data.item?.text) {
          const { text: t, id, createdAt } = data.item;
          setRecent((prev) =>
            [
              { id, text: t, createdAt, type },
              ...prev.filter((p) => p.text !== t),
            ].slice(0, 20)
          );
        }
      }
    } else {
      setRecent((prev) => {
        const item: RecentItem = {
          id: generateId(),
          text: displayText,
          createdAt: new Date().toISOString(),
          type,
        };
        const next = [item, ...prev.filter((p) => p.text !== displayText)].slice(
          0,
          20
        );
        writeJson(RECENT_KEY, next);
        return next;
      });
    }
  }

  function useRecent(item: RecentItem) {
    if (item.type === "video") {
      setMode("video");
      return;
    }
    setMode("text");
    setText(item.text);
    generate(item.text);
  }

  async function clearRecent() {
    if (cloud) {
      try {
        await fetch("/api/qr", { method: "DELETE" });
      } catch {
        // ignore
      }
    } else {
      writeJson(RECENT_KEY, []);
    }
    setRecent([]);
  }

  function switchMode(m: QrMode) {
    setMode(m);
    resetOutput();
  }

  function resetVideo() {
    setVideoFile(null);
    setVideoUrl("");
    setVideoName("");
    setVideoId("");
    resetOutput();
  }

  const fileSizeOk = videoFile && videoFile.size <= 50 * 1024 * 1024;
  const fileSizeError =
    videoFile && videoFile.size > 50 * 1024 * 1024
      ? "文件过大（最大 50MB）"
      : "";

  const qrContentForCopy = videoId
    ? `${window.location.origin}/v/${videoId}`
    : text.trim();

  return (
    <div className="py-10">
      <Container>
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">二维码生成</h1>
            <p className="mt-1 text-muted-foreground">
              输入文本生成二维码，或上传视频生成播放页面的二维码。
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center gap-2 space-y-0">
                <CardTitle>生成</CardTitle>
                <div className="ml-auto flex gap-1 rounded-lg border p-0.5">
                  <button
                    type="button"
                    onClick={() => switchMode("text")}
                    className={cn(
                      "rounded-md px-3 py-1 text-sm transition-colors",
                      mode === "text"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    文本
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode("video")}
                    className={cn(
                      "rounded-md px-3 py-1 text-sm transition-colors",
                      mode === "video"
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    视频
                  </button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {mode === "text" ? (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <div className="text-sm text-muted-foreground">
                          尺寸（px）
                        </div>
                        <Input
                          type="number"
                          min={128}
                          max={1024}
                          value={size}
                          onChange={(e) =>
                            setSize(
                              Math.max(
                                128,
                                Math.min(1024, Number(e.target.value || 256))
                              )
                            )
                          }
                        />
                      </div>
                      <div className="flex items-end gap-2">
                        <Button
                          className="w-full"
                          onClick={() => generate()}
                          disabled={!canGenerate}
                        >
                          生成
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setText("");
                            setDataUrl("");
                            setError("");
                          }}
                        >
                          清空
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">内容</div>
                      <Textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="例如：https://example.com"
                        className="min-h-28"
                      />
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">
                        上传视频
                      </div>
                      <label
                        htmlFor="video-upload"
                        className={cn(
                          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 transition-colors",
                          "hover:border-foreground/30",
                          uploading && "pointer-events-none opacity-50"
                        )}
                      >
                        <svg
                          className="size-8 text-muted-foreground"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={1.5}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5"
                          />
                        </svg>
                        <div className="text-sm text-muted-foreground">
                          {videoFile
                            ? videoFile.name
                            : "点击选择视频文件（最大 50MB）"}
                        </div>
                        {videoFile && (
                          <div className="text-xs text-muted-foreground">
                            {(videoFile.size / 1024 / 1024).toFixed(1)} MB
                          </div>
                        )}
                      </label>
                      <input
                        id="video-upload"
                        type="file"
                        accept="video/*"
                        className="hidden"
                        disabled={uploading}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            setVideoFile(f);
                            setError("");
                          }
                        }}
                      />
                    </div>

                    {fileSizeError && (
                      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                        {fileSizeError}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button
                        onClick={handleUpload}
                        disabled={!fileSizeOk || uploading}
                      >
                        {uploading ? "上传中…" : "上传并生成二维码"}
                      </Button>
                      {videoUrl && (
                        <Button variant="outline" onClick={resetVideo}>
                          重新选择
                        </Button>
                      )}
                    </div>

                    {uploading && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <div className="size-4 animate-spin rounded-full border-2 border-foreground/20 border-t-foreground" />
                        正在上传…
                      </div>
                    )}

                    {videoUrl && (
                      <div className="overflow-hidden rounded-lg border bg-black">
                        <video
                          src={videoUrl}
                          controls
                          className="max-h-64 w-full"
                          playsInline
                          preload="metadata"
                        />
                      </div>
                    )}
                  </div>
                )}

                {error && (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                    {error}
                  </div>
                )}

                <div className="flex flex-col items-center gap-3 rounded-xl border bg-card p-6">
                  {dataUrl ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={dataUrl}
                        alt="QR code"
                        className="h-auto w-full max-w-[320px] rounded-lg border"
                      />
                      <div className="flex flex-wrap gap-2">
                        <a
                          className="inline-flex text-sm underline underline-offset-4"
                          href={dataUrl}
                          download="qrcode.png"
                        >
                          下载 PNG
                        </a>
                        <button
                          type="button"
                          className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(
                                qrContentForCopy
                              );
                            } catch {
                              // ignore
                            }
                          }}
                        >
                          复制内容
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="text-sm text-muted-foreground">
                      生成后会在这里显示二维码预览。
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle>最近</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearRecent}
                  disabled={recent.length === 0}
                >
                  清空
                </Button>
              </CardHeader>
              <CardContent>
                {recent.length === 0 ? (
                  <div className="text-sm text-muted-foreground">
                    还没有记录。
                  </div>
                ) : (
                  <div className="space-y-2">
                    {recent.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => useRecent(r)}
                        className="w-full rounded-lg border bg-card p-2 text-left text-sm hover:border-foreground/30"
                      >
                        <div className="flex items-start gap-2">
                          {r.type === "video" && (
                            <span className="mt-0.5 shrink-0 text-xs">🎬</span>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="line-clamp-2 break-all">
                              {r.text}
                            </div>
                            <div className="mt-1 text-xs text-muted-foreground">
                              {new Date(r.createdAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}

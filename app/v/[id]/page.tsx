import { notFound } from "next/navigation";
import { readdir } from "fs/promises";
import Link from "next/link";
import { UPLOADS_DIR, UPLOADS_URL_PREFIX } from "@/lib/constants";

export default async function VideoPlayPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let files: string[];
  try {
    files = await readdir(UPLOADS_DIR);
  } catch {
    notFound();
  }

  const filename = files.find((f) => f.startsWith(id)) ?? null;
  if (!filename) notFound();

  const videoUrl = `${UPLOADS_URL_PREFIX}${filename}`;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-12 max-w-4xl items-center px-4">
          <Link href="/" className="text-sm font-medium hover:underline">
            ← 迷你工具箱
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          <div className="overflow-hidden rounded-xl border bg-black">
            <video
              src={videoUrl}
              controls
              className="w-full"
              style={{ maxHeight: "80vh" }}
              playsInline
            >
              <p>您的浏览器不支持视频播放。</p>
            </video>
          </div>
        </div>
      </main>
    </div>
  );
}

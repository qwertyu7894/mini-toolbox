import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { randomUUID } from "node:crypto";
import { requireUserEmail } from "@/lib/auth-server";
import { UPLOADS_DIR, UPLOADS_URL_PREFIX, UPLOAD_MAX_SIZE } from "@/lib/constants";

export async function POST(req: Request) {
  const authed = await requireUserEmail();
  if (!authed) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("video") as File | null;

    if (!file) {
      return NextResponse.json({ error: "请选择视频文件" }, { status: 400 });
    }

    if (!file.type.startsWith("video/")) {
      return NextResponse.json({ error: "仅支持视频文件" }, { status: 400 });
    }

    if (file.size > UPLOAD_MAX_SIZE) {
      return NextResponse.json({ error: "文件过大（最大 50MB）" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.includes(".") ? "." + file.name.split(".").pop()! : ".mp4";
    const id = randomUUID();
    const filename = `${id}${ext}`;

    await mkdir(UPLOADS_DIR, { recursive: true });
    await writeFile(`${UPLOADS_DIR}/${filename}`, buffer);

    return NextResponse.json({
      id,
      url: `${UPLOADS_URL_PREFIX}${filename}`,
      name: file.name,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "上传失败" },
      { status: 500 }
    );
  }
}

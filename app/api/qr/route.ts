import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUserEmail, getOrCreateUser } from "@/lib/auth-server";

export async function GET() {
  const authed = await requireUserEmail();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getOrCreateUser(authed.email);

  const items = await prisma.savedQr.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return NextResponse.json({
    items: items.map((i) => ({
      id: i.id,
      text: i.text,
      createdAt: i.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: Request) {
  const authed = await requireUserEmail();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as null | { text?: string };
  const text = body?.text?.trim();
  if (!text) return NextResponse.json({ error: "Missing text" }, { status: 400 });

  const user = await getOrCreateUser(authed.email);

  const item = await prisma.savedQr.create({
    data: { userId: user.id, text },
  });

  return NextResponse.json({
    item: { id: item.id, text: item.text, createdAt: item.createdAt.toISOString() },
  });
}

export async function DELETE() {
  const authed = await requireUserEmail();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getOrCreateUser(authed.email);

  await prisma.savedQr.deleteMany({ where: { userId: user.id } });

  return NextResponse.json({ ok: true });
}


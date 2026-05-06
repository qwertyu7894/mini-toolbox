import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUserEmail, getOrCreateUser } from "@/lib/auth-server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireUserEmail();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = (await req.json().catch(() => null)) as
    | null
    | { title?: string; done?: boolean };

  const user = await getOrCreateUser(authed.email);

  const item = await prisma.todoItem.findUnique({
    where: { id },
    include: { list: true },
  });
  if (!item || item.list.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const updated = await prisma.todoItem.update({
    where: { id },
    data: {
      title: body?.title?.trim() ? body.title.trim() : undefined,
      done: typeof body?.done === "boolean" ? body.done : undefined,
    },
  });

  return NextResponse.json({
    item: {
      id: updated.id,
      title: updated.title,
      done: updated.done,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    },
  });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireUserEmail();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const user = await getOrCreateUser(authed.email);

  const item = await prisma.todoItem.findUnique({
    where: { id },
    include: { list: true },
  });
  if (!item || item.list.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.todoItem.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}


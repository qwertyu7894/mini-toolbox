import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUserEmail, getOrCreateUser } from "@/lib/auth-server";

export async function GET() {
  const authed = await requireUserEmail();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getOrCreateUser(authed.email);

  let list = await prisma.todoList.findFirst({
    where: { userId: user.id, name: "默认" },
    include: { items: { orderBy: { createdAt: "desc" } } },
  });

  if (!list) {
    list = await prisma.todoList.create({
      data: { userId: user.id, name: "默认" },
      include: { items: true },
    });
  }

  return NextResponse.json({
    list: { id: list.id, name: list.name },
    items: list.items.map((i) => ({
      id: i.id,
      title: i.title,
      done: i.done,
      createdAt: i.createdAt.toISOString(),
      updatedAt: i.updatedAt.toISOString(),
    })),
  });
}

export async function POST(req: Request) {
  const authed = await requireUserEmail();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as null | { title?: string };
  const title = body?.title?.trim();
  if (!title) return NextResponse.json({ error: "Missing title" }, { status: 400 });

  const user = await getOrCreateUser(authed.email);

  let list = await prisma.todoList.findFirst({
    where: { userId: user.id, name: "默认" },
  });
  if (!list) {
    list = await prisma.todoList.create({
      data: { userId: user.id, name: "默认" },
    });
  }

  const item = await prisma.todoItem.create({
    data: { listId: list.id, title },
  });

  return NextResponse.json({
    item: {
      id: item.id,
      title: item.title,
      done: item.done,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    },
  });
}


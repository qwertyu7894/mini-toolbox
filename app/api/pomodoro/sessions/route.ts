import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUserEmail, getOrCreateUser } from "@/lib/auth-server";

export async function GET() {
  const authed = await requireUserEmail();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getOrCreateUser(authed.email);

  const items = await prisma.pomodoroSession.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({
    items: items.map((s) => ({
      id: s.id,
      mode: s.mode,
      seconds: s.seconds,
      startedAt: s.startedAt.toISOString(),
      endedAt: s.endedAt.toISOString(),
      createdAt: s.createdAt.toISOString(),
    })),
  });
}

export async function POST(req: Request) {
  const authed = await requireUserEmail();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as
    | null
    | {
        mode?: string;
        seconds?: number;
        startedAt?: string;
        endedAt?: string;
      };

  const mode = body?.mode === "focus" || body?.mode === "break" ? body.mode : null;
  const seconds = typeof body?.seconds === "number" ? Math.floor(body.seconds) : null;
  if (!mode || !seconds || seconds <= 0) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
  const startedAt = body?.startedAt ? new Date(body.startedAt) : null;
  const endedAt = body?.endedAt ? new Date(body.endedAt) : null;
  if (!startedAt || !endedAt || Number.isNaN(startedAt.getTime()) || Number.isNaN(endedAt.getTime())) {
    return NextResponse.json({ error: "Invalid timestamps" }, { status: 400 });
  }

  const user = await getOrCreateUser(authed.email);

  const item = await prisma.pomodoroSession.create({
    data: {
      userId: user.id,
      mode,
      seconds,
      startedAt,
      endedAt,
    },
  });

  return NextResponse.json({
    item: {
      id: item.id,
      mode: item.mode,
      seconds: item.seconds,
      startedAt: item.startedAt.toISOString(),
      endedAt: item.endedAt.toISOString(),
      createdAt: item.createdAt.toISOString(),
    },
  });
}


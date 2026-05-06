import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUserEmail, getOrCreateUser } from "@/lib/auth-server";

type ColorsPayload = { colors?: unknown };

export async function GET() {
  const authed = await requireUserEmail();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getOrCreateUser(authed.email);

  const palette = await prisma.colorPalette.findFirst({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({
    palette: palette
      ? {
          id: palette.id,
          name: palette.name,
          colors: palette.colors,
          updatedAt: palette.updatedAt.toISOString(),
        }
      : null,
  });
}

export async function PUT(req: Request) {
  const authed = await requireUserEmail();
  if (!authed) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as ColorsPayload | null;
  const colors = body?.colors;
  if (!Array.isArray(colors) || !colors.every((c) => typeof c === "string")) {
    return NextResponse.json({ error: "Invalid colors" }, { status: 400 });
  }

  const user = await getOrCreateUser(authed.email);

  const existing = await prisma.colorPalette.findFirst({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
  });

  const saved = existing
    ? await prisma.colorPalette.update({
        where: { id: existing.id },
        data: { colors },
      })
    : await prisma.colorPalette.create({
        data: { userId: user.id, colors },
      });

  return NextResponse.json({
    palette: {
      id: saved.id,
      name: saved.name,
      colors: saved.colors,
      updatedAt: saved.updatedAt.toISOString(),
    },
  });
}


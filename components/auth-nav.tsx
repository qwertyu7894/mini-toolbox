"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AuthNav() {
  const { status } = useSession();

  if (status === "loading") {
    return (
      <div className="h-7 w-24 animate-pulse rounded-md border bg-muted/40" />
    );
  }

  if (status === "authenticated") {
    return (
      <button
        type="button"
        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        onClick={() => signOut({ callbackUrl: "/" })}
      >
        退出登录
      </button>
    );
  }

  return (
    <Link
      href="/sign-in"
      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
    >
      登录
    </Link>
  );
}


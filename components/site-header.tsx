"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Container } from "@/components/container";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { AuthNav } from "@/components/auth-nav";

const nav = [
  { href: "/", label: "主页" },
  { href: "/tools", label: "工具箱" },
  { href: "/settings", label: "设置" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <Container className="flex h-14 items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <Link href="/" className="font-semibold tracking-tight">
            迷你工具箱
          </Link>
          <nav className="hidden items-center gap-1 sm:flex">
            {nav.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-md px-2 py-1 text-sm text-muted-foreground hover:text-foreground",
                    active && "text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/tools"
            className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
          >
            打开工具
          </Link>
          <AuthNav />
        </div>
      </Container>
    </header>
  );
}


"use client";

import { signIn } from "next-auth/react";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SignInPage() {
  return (
    <div className="py-10">
      <Container className="max-w-xl">
        <Card>
          <CardHeader>
            <CardTitle>登录</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              登录后将启用云同步（下一步接 Prisma + 数据库后生效）。
            </p>
            <div className="rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
              提示：请先把 <span className="font-mono">.env.example</span>{" "}
              复制为 <span className="font-mono">.env.local</span> 并填好{" "}
              <span className="font-mono">AUTH_GITHUB_ID</span> /{" "}
              <span className="font-mono">AUTH_GITHUB_SECRET</span>，否则登录会失败。
            </div>
            <Button
              className="w-full"
              onClick={() => signIn("github", { callbackUrl: "/" })}
            >
              使用 GitHub 登录
            </Button>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}


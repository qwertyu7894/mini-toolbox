import Link from "next/link";
import { Container } from "@/components/container";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div className="py-10">
      <Container>
        <h1 className="text-2xl font-semibold tracking-tight">设置</h1>
        <p className="mt-1 text-muted-foreground">
          这里之后会放登录、云同步、导入导出等功能。
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>账户</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              认证（NextAuth）会在下一步接入。
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>开发</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              先从 <Link className="underline" href="/tools">工具箱</Link>{" "}
              挑一个工具开始用。
            </CardContent>
          </Card>
        </div>
      </Container>
    </div>
  );
}


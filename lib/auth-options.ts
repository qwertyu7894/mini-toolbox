import type { NextAuthOptions } from "next-auth";
import GitHubProvider from "next-auth/providers/github";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  providers: [
    GitHubProvider({
      clientId: process.env.AUTH_GITHUB_ID || "missing-auth-github-id",
      clientSecret:
        process.env.AUTH_GITHUB_SECRET || "missing-auth-github-secret",
    }),
  ],
  secret: process.env.AUTH_SECRET,
};


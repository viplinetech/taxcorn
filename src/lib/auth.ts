import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { checkRateLimit } from "@/lib/rate-limit";

type Role = "USER" | "SUPPORT" | "ADMIN";

function getIpFromHeaders(headers: Record<string, unknown> | undefined): string | undefined {
  const raw = headers?.["x-forwarded-for"];
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === "string" ? value.split(",")[0]?.trim() : undefined;
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
    maxAge: 30 * 60,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;
        const ipAddress = getIpFromHeaders(req?.headers);

        // Brute-force protection: at most 5 attempts per email per 15 minutes,
        // regardless of source IP (an attacker trying one account from many IPs is
        // still stopped, since this is keyed by the account being targeted).
        const limit = checkRateLimit(`login:${credentials.email}`, { max: 5, windowMs: 15 * 60 * 1000 });
        if (!limit.allowed) {
          throw new Error("Too many login attempts. Please try again in a few minutes.");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });
        if (!user?.passwordHash) return null;

        const bcrypt = await import("bcryptjs");
        const isValid = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );
        if (!isValid) {
          await logAudit({
            userId: user.id,
            action: "LOGIN_FAILED",
            endpoint: "/api/auth/callback/credentials",
            responseCode: 401,
            ipAddress,
          });
          return null;
        }

        await logAudit({
          userId: user.id,
          action: "LOGIN_SUCCESS",
          endpoint: "/api/auth/callback/credentials",
          responseCode: 200,
          ipAddress,
        });

        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = ((user as { role?: Role }).role ?? "USER") as Role;
      } else if (token.id && !token.role) {
        // Google sign-in and existing sessions minted before `role` existed on the
        // token: look the role up once so the staff console guard stays accurate
        // without forcing every user to log out and back in.
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { role: true },
        });
        token.role = (dbUser?.role ?? "USER") as Role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role ?? "USER";
      }
      return session;
    },
  },
};

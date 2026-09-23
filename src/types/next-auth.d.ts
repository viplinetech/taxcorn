import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "USER" | "SUPPORT" | "ADMIN";
    } & DefaultSession["user"];
  }
  interface User {
    role?: "USER" | "SUPPORT" | "ADMIN";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role?: "USER" | "SUPPORT" | "ADMIN";
  }
}

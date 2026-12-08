import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { connectDB } from "@/lib/mongodb";
import { loginSchema } from "@/lib/validations/auth";
import User from "@/models/User";
import type { UserRole } from "@/types";

class AdminRequiredError extends CredentialsSignin {
  code = "admin_required";
}

class UseAdminPortalError extends CredentialsSignin {
  code = "use_admin_portal";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        portal: { label: "Portal", type: "text" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const portal = credentials?.portal === "admin" ? "admin" : "user";
        const email = parsed.data.email.toLowerCase();
        await connectDB();

        const user = await User.findOne({ email }).select("+password");
        if (!user || !user.password) {
          return null;
        }

        const isValid = await bcrypt.compare(parsed.data.password, user.password);
        if (!isValid) {
          return null;
        }

        if (portal === "admin" && user.role !== "ADMIN") {
          throw new AdminRequiredError();
        }

        if (portal === "user" && user.role === "ADMIN") {
          throw new UseAdminPortalError();
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image ?? undefined,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    jwt({ token, user }) {
      if (user) {
        token.id = user.id ?? token.id;
        token.role = (user.role as UserRole) ?? token.role ?? "USER";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? "";
        session.user.role = (token.role as UserRole) ?? "USER";
      }
      return session;
    },
  },
});

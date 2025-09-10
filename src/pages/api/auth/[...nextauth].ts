import NextAuth, { NextAuthOptions, Account } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { redirect } from "next/dist/server/api-utils";


const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  providers: [
    CredentialsProvider({
      type: "credentials",
      credentials: {},
      async authorize(credentials, req) {
        const { username, password } = credentials as {
          username: string;
          password: string;
        };

        const arr = { username: username, password: password };

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/login`, {
          method: "POST",
          body: JSON.stringify(arr),
          headers: { "Content-Type": "application/json" },
        });
        let json = await res.json();

        if (json.token == null) {
          // window.location.href = "/login";
          // return null;
          // return ;
          throw new Error("credentials invalid");
          // throw `/Configuration`;
        }
        return json;
      },
    }),
  ],
  secret: "secret",
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        // token.accessToken = account.access_token;
        token.accessToken = user?.token;
        token.user = user;
      }
      return token;
    },
    async session({ session, token, user }) {
      session.accessToken = token.accessToken;
      session.user = token.user;
      return session;
    },
    async redirect({ url }) {
      return url.startsWith("/index") ? url : "/";

    },
  },
  pages: {
    signIn: "/login",
    error: "/api/auth/error",
    signOut: "/",
  },
};

export default NextAuth(authOptions);

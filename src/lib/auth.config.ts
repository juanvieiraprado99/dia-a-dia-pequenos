import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  providers: [],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnAuthRoutes =
        nextUrl.pathname.startsWith("/login") ||
        nextUrl.pathname.startsWith("/signup");
      const isOnboardingRoute = nextUrl.pathname.startsWith("/onboarding");
      const isFamiliaRoute = nextUrl.pathname.startsWith("/familia");
      const isPublicRoute = nextUrl.pathname === "/";

      if (isOnAuthRoutes) {
        if (isLoggedIn) return Response.redirect(new URL("/home", nextUrl));
        return true;
      }

      if (isOnboardingRoute || isFamiliaRoute) {
        if (!isLoggedIn) return false;
        return true;
      }

      if (isPublicRoute) {
        if (isLoggedIn) return Response.redirect(new URL("/home", nextUrl));
        return true;
      }

      // Se não for rota pública e não estiver logado, redireciona
      if (!isLoggedIn) return false;
      
      // Checagem de Onboarding (família) pode ser feita aqui ou no layout
      return true;
    },
  },
} satisfies NextAuthConfig;

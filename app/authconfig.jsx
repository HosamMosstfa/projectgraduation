// Shared NextAuth configuration. This file must stay edge-safe:
// it is imported by middleware, so it cannot touch the database.
export const authConfig = {
  providers: [],
  pages: { signIn: "/login" },
  trustHost: true,
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = user.username;
        token.img = user.img;
        token.isAdmin = !!user.isAdmin;
      }
      return token;
    },
    session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.username = token.username;
        session.user.img = token.img;
        session.user.isAdmin = !!token.isAdmin;
      }
      return session;
    },
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname;
      const loggedIn = !!auth?.user;
      const isAdmin = !!auth?.user?.isAdmin;
      const roleHome = isAdmin ? "/dashboard" : "/account";

      // The landing page is public for everyone. It is the first
      // page a visitor sees and never bounces to the login page.
      if (path === "/") return true;

      // Signed-in users have no business on the auth pages; send
      // each role to its own home instead of a generic page.
      if (path === "/login" || path === "/register") {
        if (loggedIn) {
          return Response.redirect(new URL(roleHome, request.nextUrl));
        }
        return true;
      }

      // Dashboard: administrators only. A signed-in client is sent
      // to their account page with an explanation, not into a
      // login loop. Returning false for a guest makes NextAuth
      // redirect to /login with a callbackUrl back here.
      if (path.startsWith("/dashboard")) {
        if (!loggedIn) {
          return Response.redirect(
            new URL(
              `/login?callbackUrl=${encodeURIComponent(path)}`,
              request.nextUrl
            )
          );
        }
        if (!isAdmin) {
          return Response.redirect(
            new URL("/account?notice=admin-only", request.nextUrl)
          );
        }
        return true;
      }

      // Account page: any signed-in user.
      if (path.startsWith("/account")) {
        if (!loggedIn) {
          return Response.redirect(
            new URL("/login?callbackUrl=%2Faccount", request.nextUrl)
          );
        }
        return true;
      }

      return true;
    },
  },
};

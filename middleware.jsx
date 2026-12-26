import NextAuth from "next-auth";
import { authConfig } from "./app/authconfig.jsx";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|.*\\.png|.*\\.svg|.*\\.jpg|.*\\.(?:ico|jpeg|webp|avif|gif|txt|xml|webmanifest)).*)"],
};

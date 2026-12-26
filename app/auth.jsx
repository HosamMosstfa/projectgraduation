import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "./authconfig.jsx";
import { connectToDB } from "./lib/utils.jsx";
import { User } from "./lib/models.jsx";

const escapeRegExp = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Owner bootstrap: when the database has no administrator at all,
// the earliest created account is the project owner. Promoting it
// on its first successful sign-in means the owner is never locked
// out of the dashboard after registering as a regular client, and
// nobody has to edit the database by hand. Once any administrator
// exists this never runs again.
async function promoteOwnerIfNoAdmin(user) {
  if (user.isAdmin) return user;
  const adminCount = await User.countDocuments({ isAdmin: true });
  if (adminCount > 0) return user;
  const earliest = await User.findOne().sort({ createdAt: 1 }).select("_id");
  if (earliest && String(earliest._id) === String(user._id)) {
    user.isAdmin = true;
    await user.save();
  }
  return user;
}

async function login(credentials) {
  const username = String(credentials?.username || "").trim();
  const password = String(credentials?.password || "");
  if (!username || !password) return null;

  await connectToDB();
  const user = await User.findOne({
    username: { $regex: new RegExp(`^${escapeRegExp(username)}$`, "i") },
  });
  if (!user || user.isActive === false) return null;

  const passwordCorrect = await bcrypt.compare(password, user.password);
  if (!passwordCorrect) return null;

  await promoteOwnerIfNoAdmin(user);

  // Return a plain object, never the Mongoose document, so no
  // password hash or internal fields reach the session token.
  return {
    id: String(user._id),
    username: user.username,
    email: user.email,
    img: user.img || null,
    isAdmin: !!user.isAdmin,
  };
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    CredentialsProvider({
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          return await login(credentials);
        } catch (error) {
          console.error("Login failed:", error?.message || error);
          return null;
        }
      },
    }),
  ],
});

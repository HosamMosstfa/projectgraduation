import mongoose from "mongoose";
import { t } from "./i18n.jsx";
import { getLang } from "./prefs.jsx";

// One cached connection for the whole server process, surviving
// hot reloads in development through the global object.
const cached =
  global.mongooseCache || (global.mongooseCache = { conn: null, promise: null });

export async function connectToDB() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI || process.env.MONGO;
  if (!uri) {
    throw new Error(t(getLang(), "errors.dbNotConfigured"));
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        dbName: process.env.MONGODB_DB || "smartpool",
        serverSelectionTimeoutMS: 8000,
      })
      .then(async (connection) => {
        await ensureCollections(connection);
        return connection;
      })
      .catch((error) => {
        // Reset the cache so the next request retries instead of
        // reusing a poisoned failed promise forever. The real
        // cause goes to the server log; the visitor sees guidance.
        cached.promise = null;
        cached.conn = null;
        console.error("MongoDB connection failed:", error?.message || error);
        throw new Error(t(getLang(), "errors.dbConnectFailed"));
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

// First connection creates the two collections and their unique
// indexes, so a brand-new Atlas cluster works with no manual setup.
async function ensureCollections(connection) {
  const db = connection.connection.db;
  const names = (await db.listCollections().toArray()).map((c) => c.name);
  for (const name of ["users", "products"]) {
    if (!names.includes(name)) await db.createCollection(name);
  }
  await db.collection("users").createIndex({ username: 1 }, { unique: true });
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  try {
    await db.collection("products").createIndex({ title: 1 }, { unique: true });
  } catch (error) {
    if (error.code !== 86) throw error;
  }
}

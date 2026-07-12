// Root-level Vercel serverless entry for the Express API.
//
// This mirrors backend/api/index.ts but lives at the repository root so the
// deployment works even when Vercel's "Root Directory" is left at the repo root
// (the monorepo root). Vercel exposes serverless functions under /api/*, and the
// root vercel.json rewrites every incoming path here. Vercel preserves the
// original request URL, so Express still sees the real "/api/v1/..." paths and
// its existing routing works unchanged. Nothing here calls app.listen(); Vercel
// owns the HTTP server and invokes this handler per request.
//
// Backend dependencies (express, mongoose, ...) resolve from the root
// node_modules because npm workspaces hoist them there.
import '../backend/src/config/env'; // load env before any module reads process.env
import mongoose from 'mongoose';
import app from '../backend/src/app';
import { connectDB } from '../backend/src/config/db';

// Serverless functions stay "warm" between requests, so reuse a single Mongo
// connection across invocations instead of reconnecting every time. The promise
// is memoized so concurrent cold-start requests share one connect() call.
let dbReady: Promise<void> | null = null;
const ensureDb = (): Promise<void> => {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!dbReady) dbReady = connectDB();
  return dbReady;
};

export default async function handler(req: any, res: any) {
  await ensureDb();
  // An Express app is itself a (req, res) handler — delegate to it.
  return (app as any)(req, res);
}

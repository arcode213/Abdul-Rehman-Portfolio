// Vercel serverless entry for the Express API.
//
// Vercel exposes serverless functions under /api/*. backend/vercel.json rewrites
// every incoming path to this single function, and Vercel preserves the original
// request URL — so Express still sees the real "/api/v1/..." paths and its
// existing routing works unchanged. Nothing here calls app.listen(); Vercel owns
// the HTTP server and simply invokes this handler per request.
import '../src/config/env'; // load env before any module reads process.env
import mongoose from 'mongoose';
import app from '../src/app';
import { connectDB } from '../src/config/db';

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

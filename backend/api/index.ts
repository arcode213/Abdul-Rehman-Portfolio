// Vercel serverless entry for the Express API (used when Root Directory = backend).
//
// Vercel exposes serverless functions under /api/*. backend/vercel.json rewrites
// every incoming path to this single function, and Vercel preserves the original
// request URL — so Express still sees the real "/api/v1/..." paths and its
// existing routing works unchanged. Nothing here calls app.listen(); Vercel owns
// the HTTP server and simply invokes this handler per request.
//
// All backend imports are performed lazily INSIDE the handler and wrapped in a
// try/catch so a load-time failure returns a readable 500 body instead of an
// opaque FUNCTION_INVOCATION_FAILED crash. Remove the debug body once fixed.

// Memoized across warm invocations so we reuse one Mongo connection.
let dbReady: Promise<void> | null = null;

export default async function handler(req: any, res: any) {
  try {
    await import('../src/config/env'); // load env before anything reads it
    const mongoose = (await import('mongoose')).default;
    const { default: app } = await import('../src/app');
    const { connectDB } = await import('../src/config/db');

    if (mongoose.connection.readyState !== 1) {
      if (!dbReady) dbReady = connectDB();
      await dbReady;
    }

    // An Express app is itself a (req, res) handler — delegate to it.
    return (app as any)(req, res);
  } catch (err: any) {
    console.error('FUNCTION CRASH:', err);
    if (!res.headersSent) {
      res.status(500).json({
        error: 'Serverless function crashed',
        message: err?.message ?? String(err),
        stack: (err?.stack ?? '').split('\n').slice(0, 8),
      });
    }
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { CACHE_TAGS } from '@/lib/api';

// Secret-guarded on-demand revalidation. The backend calls this whenever CMS
// content changes so the public site reflects edits immediately instead of
// waiting for the time-based ISR window.
export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;

  // If no secret is configured, refuse rather than expose an open endpoint.
  if (!secret) {
    return NextResponse.json({ revalidated: false, message: 'Revalidation is not configured.' }, { status: 501 });
  }

  const provided = req.headers.get('x-revalidate-secret') || req.nextUrl.searchParams.get('secret');
  if (provided !== secret) {
    return NextResponse.json({ revalidated: false, message: 'Invalid secret.' }, { status: 401 });
  }

  let tags: string[] = [];
  try {
    const body = await req.json().catch(() => ({}));
    if (Array.isArray(body?.tags)) tags = body.tags;
    else if (typeof body?.tag === 'string') tags = [body.tag];
  } catch {
    /* no body — fall through to validation below */
  }

  const allowed = new Set(Object.values(CACHE_TAGS));
  const valid = tags.filter((t) => allowed.has(t as any));

  if (valid.length === 0) {
    return NextResponse.json({ revalidated: false, message: 'No valid tags supplied.' }, { status: 400 });
  }

  valid.forEach((tag) => revalidateTag(tag));

  return NextResponse.json({ revalidated: true, tags: valid, now: Date.now() });
}

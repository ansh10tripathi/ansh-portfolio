import { NextResponse } from 'next/server';
import { fetchGitHubStats } from '@/lib/github';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(await fetchGitHubStats(), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'GitHub profile unavailable' }, { status: 503 });
  }
}

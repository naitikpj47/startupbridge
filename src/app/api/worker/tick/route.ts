import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { allowRequest, WORKER_TICK_LIMIT } from "@/lib/server/rateLimit";
import { runWorker } from "@/lib/jobs";

/** Queued jobs run here — a dedicated worker invocation, not a data
 * route: it takes no input, returns no data, and just drains a small
 * batch. The intake UI kicks it after enqueueing; scheduled automation
 * (Phase 6) can hit it too. */
export const maxDuration = 60;

let draining = false;

/**
 * Vercel Cron calls with GET. Only the scheduler may drain this way — a
 * stray GET from a crawler or link preview must not spend AI credits on
 * queued jobs. Vercel sends CRON_SECRET as a bearer token when it is
 * set; without it, the cron user agent is the signal.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const fromCron = secret
    ? request.headers.get("authorization") === `Bearer ${secret}`
    : (request.headers.get("user-agent") ?? "").startsWith("vercel-cron");
  if (!fromCron) {
    return NextResponse.json({ error: "Use POST." }, { status: 405 });
  }
  return POST(request);
}

export async function POST(request: Request) {
  if (!(await allowRequest(request, WORKER_TICK_LIMIT))) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  if (draining) return NextResponse.json({ status: "already-running" });

  draining = true;
  try {
    const sb = createSupabaseAdminClient();
    // Bounded drain: at most 3 jobs per tick keeps well inside the
    // function budget; anything left is picked up by the next tick.
    await runWorker(sb, { drain: true, maxJobs: 3, waitForBackoff: false });
    return NextResponse.json({ status: "ok" });
  } finally {
    draining = false;
  }
}

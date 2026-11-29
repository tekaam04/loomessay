// Written with Claude Code
// GET /api/cron/reminders, run once a day by Vercel Cron (vercel.json), and
// by hand for testing. Vercel sends `Authorization: Bearer $CRON_SECRET`;
// anything else gets 401. The job itself is in api/_lib/reminders.ts.
//
// By hand (same secret), with optional query parameters:
//   ?dry=1          work out who would get an email, send and log nothing
//   ?now=<ISO date> run as if it were that moment (to test a future deadline)
//   ?user=<uuid>    only that student
import { runReminders } from '../_lib/reminders.js';
import { env, json } from '../_lib/server.js';

export async function GET(request: Request): Promise<Response> {
  if (request.headers.get('authorization') !== `Bearer ${env('CRON_SECRET')}`) {
    return json(401, { message: 'Unauthorized' });
  }
  const url = new URL(request.url);
  const nowParam = url.searchParams.get('now');
  const now = nowParam ? new Date(nowParam) : new Date();
  if (Number.isNaN(now.getTime())) return json(400, { message: 'now must be an ISO date' });
  try {
    const run = await runReminders({
      now,
      dryRun: url.searchParams.get('dry') === '1',
      userId: url.searchParams.get('user') ?? undefined,
    });
    return json(200, run);
  } catch (e) {
    console.error('[reminders] job failed', e);
    return json(500, { message: e instanceof Error ? e.message : 'Reminder job failed' });
  }
}

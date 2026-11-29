// Written with Claude Code
// Runs the daily reminder job by hand (BUILD_GUIDE section 15a), with the
// same code as the Vercel Cron route. Reads .env.local (service role key,
// Resend key). Examples:
//   npm run reminders:run -- --dry-run
//   npm run reminders:run
//   npm run reminders:run -- --now=2026-12-26T12:00:00Z --user=<uuid>
import { runReminders } from '../api/_lib/reminders.js';

const arg = (name: string) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);

const now = arg('now') ? new Date(arg('now')!) : new Date();
if (Number.isNaN(now.getTime())) {
  console.error('--now must be an ISO date, like 2026-12-26T12:00:00Z');
  process.exit(1);
}
const run = await runReminders({
  now,
  dryRun: process.argv.includes('--dry-run'),
  userId: arg('user'),
});
console.log(JSON.stringify(run, null, 2));
process.exit(run.results.some((r) => r.status === 'failed') ? 1 : 0);

// Written with Claude Code
// GET /api/cron/reminders, run once a day by Vercel Cron (vercel.json).
// Vercel sends `Authorization: Bearer $CRON_SECRET`; anything else gets 401.
// For now this is a dry run: it finds every student with email reminders on
// whose school deadline is exactly `remind_days_before` days away in their own
// time zone (and not yet in reminders_sent), and only logs what it would send.
import { closesText } from '../../emails/format.js';
import { admin, daysBetween, env, json, localDate, studentSchools } from '../_lib/server.js';

export async function GET(request: Request): Promise<Response> {
  if (request.headers.get('authorization') !== `Bearer ${env('CRON_SECRET')}`) {
    return json(401, { message: 'Unauthorized' });
  }
  const supa = admin();
  const { data: students, error } = await supa
    .from('profiles')
    .select('id, email, first_name, time_zone, city, remind_days_before')
    .eq('email_reminders', true);
  if (error) return json(500, { message: error.message });

  const now = new Date();
  const wouldSend: { userId: string; schools: string[] }[] = [];
  for (const s of students ?? []) {
    const tz = (s.time_zone as string) || 'America/New_York';
    const today = localDate(now, tz);
    const { data: sent } = await supa
      .from('reminders_sent')
      .select('school_id')
      .eq('user_id', s.id)
      .eq('sent_on', today);
    const already = new Set((sent ?? []).map((r) => r.school_id as string));
    const due = (await studentSchools(s.id as string)).filter(
      (sc) =>
        !already.has(sc.id) &&
        daysBetween(today, localDate(new Date(sc.deadlineAt), tz)) === s.remind_days_before,
    );
    if (!due.length) continue;
    const lines = due.map(
      (sc) => `${sc.name} (${closesText(sc.deadlineAt, tz, s.city as string | null)})`,
    );
    console.log(`[reminders dry run] would email user ${s.id}: ${lines.join('; ')}`);
    wouldSend.push({ userId: s.id as string, schools: lines });
  }
  console.log(
    `[reminders dry run] ${wouldSend.length} email(s) would be sent; checked ${students?.length ?? 0} student(s).`,
  );
  return json(200, { dryRun: true, checked: students?.length ?? 0, wouldSend });
}

// Written with Claude Code
// POST /api/reminders/test (BUILD_GUIDE section 15a): sends one test reminder
// to the signed-in user through Resend, using the React Email template.
// Auth: the browser sends its Supabase access token as a Bearer header.
// Limit: 3 per user per hour, counted in public.test_reminders_sent.
import { createElement } from 'react';
import { Resend } from 'resend';
import {
  ReminderEmail,
  reminderText,
  type ReminderEmailProps,
} from '../../emails/ReminderEmail.js';
import { closesText } from '../../emails/format.js';
import { admin, env, json, studentSchools } from '../_lib/server.js';

const LIMIT_PER_HOUR = 3;

export async function POST(request: Request): Promise<Response> {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return json(401, { message: 'Sign in to send a test reminder.' });

  const supa = admin();
  const { data: auth, error: authError } = await supa.auth.getUser(token);
  const user = auth?.user;
  if (authError || !user?.email)
    return json(401, { message: 'Sign in again to send a test reminder.' });

  // Rate limit: count this user's test emails in the last hour.
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { data: recent, error: countError } = await supa
    .from('test_reminders_sent')
    .select('sent_at')
    .eq('user_id', user.id)
    .gte('sent_at', since)
    .order('sent_at', { ascending: true });
  if (countError) return json(500, { message: "Couldn't check your test reminders. Try again." });
  if ((recent ?? []).length >= LIMIT_PER_HOUR) {
    const freeAt = Date.parse(recent![0]!.sent_at) + 60 * 60 * 1000;
    const minutes = Math.max(1, Math.ceil((freeAt - Date.now()) / 60_000));
    return json(429, {
      message: `You can send 3 test reminders an hour. Try again in ${minutes} min.`,
    });
  }

  const { data: profile } = await supa
    .from('profiles')
    .select('first_name, time_zone, city')
    .eq('id', user.id)
    .maybeSingle();
  const timeZone = (profile?.time_zone as string | undefined) ?? 'America/New_York';
  const city = (profile?.city as string | null | undefined) ?? null;

  // Use the student's next three deadlines; a new student sees a sample school.
  const now = new Date().toISOString();
  const upcoming = (await studentSchools(user.id)).filter((s) => s.deadlineAt > now).slice(0, 3);
  const schools = (
    upcoming.length
      ? upcoming
      : [{ name: 'Sample school', deadlineAt: new Date(Date.now() + 7 * 86_400_000).toISOString() }]
  ).map((s) => ({ name: s.name, closes: closesText(s.deadlineAt, timeZone, city) }));

  // Log first so two quick clicks cannot both slip under the limit.
  const { data: logRow, error: logError } = await supa
    .from('test_reminders_sent')
    .insert({ user_id: user.id })
    .select('id')
    .single();
  if (logError) return json(500, { message: "Couldn't send the test reminder. Try again." });

  const props: ReminderEmailProps = {
    firstName: (profile?.first_name as string | undefined) ?? '',
    schools,
    appUrl: env('APP_URL').replace(/\/$/, ''),
    isTest: true,
  };
  const resend = new Resend(env('RESEND_API_KEY'));
  const { data, error } = await resend.emails.send({
    from: env('EMAIL_FROM'),
    to: user.email,
    subject: 'Test reminder from Loom',
    react: createElement(ReminderEmail, props),
    text: reminderText(props),
  });
  if (error) {
    await supa.from('test_reminders_sent').delete().eq('id', logRow.id);
    console.error('Resend error', error);
    return json(502, { message: "Couldn't send the email. Try again in a minute." });
  }
  return json(200, { ok: true, id: data?.id, to: user.email });
}

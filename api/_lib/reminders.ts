// Written with Claude Code
// The daily deadline reminder job (BUILD_GUIDE section 15a), shared by the
// Vercel Cron route (api/cron/reminders.ts) and the by-hand trigger
// (npm run reminders:run). With the service role key it finds every student
// with email reminders on and a school deadline exactly remind_days_before
// days away in their time zone, skips schools already in reminders_sent, and
// sends one email per student per day through Resend listing those schools,
// their unfinished essays and the local closing time. What was sent is logged
// in reminders_sent before sending (so two runs can't both send), and the log
// rows are removed again if Resend refuses the email.
import { createElement } from 'react';
import { Resend } from 'resend';
import {
  ReminderEmail,
  reminderText,
  type ReminderEmailProps,
} from '../../emails/ReminderEmail.js';
import { closesText } from '../../emails/format.js';
import {
  dueSchools,
  localDate,
  unfinishedEssays,
  type PlanData,
  type PlanSchool,
} from './reminderPlan.js';
import { admin, env, listedDeadline, STUDENT_SCHOOL_SELECT } from './server.js';

export interface ReminderResult {
  userId: string;
  to: string;
  schools: string[];
  status: 'sent' | 'would send' | 'failed';
  error?: string;
}

export interface ReminderRun {
  dryRun: boolean;
  now: string;
  checked: number;
  sent: number;
  results: ReminderResult[];
}

type Row = Record<string, unknown>;

async function must<T>(p: PromiseLike<{ data: T; error: unknown }>): Promise<T> {
  const { data, error } = await p;
  if (error) throw error instanceof Error ? error : new Error(JSON.stringify(error));
  return data;
}

export async function runReminders({
  now = new Date(),
  dryRun = false,
  userId,
}: {
  now?: Date;
  /** Work out what would be sent without sending or logging anything. */
  dryRun?: boolean;
  /** Only this student (for testing by hand). */
  userId?: string;
} = {}): Promise<ReminderRun> {
  const supa = admin();
  let q = supa
    .from('profiles')
    .select('id, email, first_name, time_zone, city, remind_days_before')
    .eq('email_reminders', true)
    .not('email', 'is', null);
  if (userId) q = q.eq('id', userId);
  const students = (await must(q)) as Row[];

  const results: ReminderResult[] = [];
  for (const st of students) {
    const id = st.id as string;
    const to = st.email as string;
    const timeZone = (st.time_zone as string | null) || 'America/New_York';
    const city = (st.city as string | null) ?? null;
    const today = localDate(now, timeZone);
    try {
      const [list, log] = await Promise.all([
        must(
          supa.from('student_schools').select(STUDENT_SCHOOL_SELECT).eq('user_id', id),
        ) as Promise<Row[]>,
        must(supa.from('reminders_sent').select('school_id, sent_on').eq('user_id', id)) as Promise<
          Row[]
        >,
      ]);
      // Each school's deadline is the one for the student's round; a school
      // with no date yet (they haven't typed one) gets no reminder.
      const schools: PlanSchool[] = list
        .flatMap((r) => {
          const s = r.schools as Row | null;
          const deadlineAt = listedDeadline(r);
          if (!s || !deadlineAt) return [];
          return [
            {
              id: s.id as string,
              name: s.name as string,
              application: s.application as PlanSchool['application'],
              inMainEssay: (r.in_main_essay as boolean) ?? true,
              deadlineAt,
            },
          ];
        })
        .sort((a, b) => a.deadlineAt.localeCompare(b.deadlineAt));
      const due = dueSchools(schools, {
        timeZone,
        daysBefore: (st.remind_days_before as number | null) ?? 7,
        now,
        alreadySent: new Set(log.map((l) => l.school_id as string)),
        sentToday: log.some((l) => l.sent_on === today),
      });
      if (!due.length) continue;

      const data = await essayData(
        id,
        due.map((s) => s.id),
      );
      const props: ReminderEmailProps = {
        firstName: (st.first_name as string | null) ?? '',
        schools: due.map((s) => ({
          name: s.name,
          closes: closesText(s.deadlineAt, timeZone, city),
          essays: unfinishedEssays(s, data),
        })),
        appUrl: (process.env.APP_URL || 'https://loomessay.app').replace(/\/$/, ''),
      };
      const names = due.map((s) => s.name);
      if (dryRun) {
        results.push({ userId: id, to, schools: names, status: 'would send' });
        continue;
      }

      // Log first: the primary key (user, school, day) stops a second run from sending too.
      const rows = due.map((s) => ({ user_id: id, school_id: s.id, sent_on: today }));
      const { error: logError } = await supa.from('reminders_sent').insert(rows);
      if (logError) throw new Error(`reminders_sent: ${logError.message}`);

      const resend = new Resend(env('RESEND_API_KEY'));
      const { error } = await resend.emails.send(
        {
          from: env('EMAIL_FROM'),
          to,
          subject:
            due.length === 1
              ? `${due[0]!.name} closes in ${st.remind_days_before ?? 7} days`
              : `${due.length} deadlines in ${st.remind_days_before ?? 7} days`,
          react: createElement(ReminderEmail, props),
          text: reminderText(props),
          headers: { 'List-Unsubscribe': `<${props.appUrl}/profile>` },
        },
        { idempotencyKey: `reminder/${id}/${today}` },
      );
      if (error) {
        await supa
          .from('reminders_sent')
          .delete()
          .eq('user_id', id)
          .eq('sent_on', today)
          .in(
            'school_id',
            due.map((s) => s.id),
          );
        throw new Error(`Resend: ${error.message}`);
      }
      results.push({ userId: id, to, schools: names, status: 'sent' });
    } catch (e) {
      console.error(`[reminders] user ${id} failed`, e);
      results.push({
        userId: id,
        to,
        schools: [],
        status: 'failed',
        error: e instanceof Error ? e.message : String(e),
      });
    }
  }

  const run: ReminderRun = {
    dryRun,
    now: now.toISOString(),
    checked: students.length,
    sent: results.filter((r) => r.status === 'sent').length,
    results,
  };
  console.log(
    `[reminders] ${dryRun ? 'dry run: ' : ''}checked ${run.checked} student(s), ${
      dryRun ? results.length + ' would get' : run.sent + ' sent'
    } an email.`,
  );
  return run;
}

/** Prompts, groups and drafts needed to list each due school's unfinished essays. */
async function essayData(userId: string, schoolIds: string[]): Promise<PlanData> {
  const supa = admin();
  const [prompts, placements, groups, overrides, drafts, main] = await Promise.all([
    must(
      supa
        .from('school_prompts')
        .select('id, school_id, word_limit, added_by')
        .in('school_id', schoolIds),
    ) as Promise<Row[]>,
    must(
      supa.from('prompt_placements').select('prompt_id, group_id').eq('user_id', userId),
    ) as Promise<Row[]>,
    must(
      supa.from('essay_groups').select('id, name, needs_story, position').eq('user_id', userId),
    ) as Promise<Row[]>,
    must(
      supa.from('school_story_override').select('group_id, school_id').eq('user_id', userId),
    ) as Promise<Row[]>,
    must(
      supa.from('essay_drafts').select('group_id, version_key, complete').eq('user_id', userId),
    ) as Promise<Row[]>,
    must(
      supa.from('main_essay').select('word_limit').eq('user_id', userId).maybeSingle(),
    ) as Promise<Row | null>,
  ]);
  return {
    // Seed prompts plus this student's own; never another student's.
    prompts: prompts
      .filter((p) => p.added_by === null || p.added_by === userId)
      .map((p) => ({
        id: p.id as string,
        schoolId: p.school_id as string,
        wordLimit: p.word_limit as number,
      })),
    placements: placements.map((p) => ({
      promptId: p.prompt_id as string,
      groupId: (p.group_id as string | null) ?? null,
    })),
    groups: groups
      .sort((a, b) => (a.position as number) - (b.position as number))
      .map((g) => ({
        id: g.id as string,
        name: g.name as string,
        needsStory: (g.needs_story as boolean) ?? true,
      })),
    overrides: overrides.map((o) => ({
      groupId: o.group_id as string,
      schoolId: o.school_id as string,
    })),
    drafts: drafts.map((d) => ({
      groupId: (d.group_id as string | null) ?? null,
      versionKey: d.version_key as string,
      complete: (d.complete as boolean) ?? false,
    })),
    mainWordLimit: (main?.word_limit as number | undefined) ?? null,
  };
}

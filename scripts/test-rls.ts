// Written with Claude Code
// Checks row level security on the live database (BUILD_GUIDE section 7):
//   npm run db:test-rls
// Everything runs in one transaction that is rolled back, so no test rows stay.
// Two throwaway auth users (A and B) are created; the new-user trigger gives
// each a profile. Then queries run as `authenticated` with each user's JWT claims.
import { randomUUID } from 'node:crypto';
import type { TransactionSql } from 'postgres';
import { db } from './db';

const sql = db();
const A = randomUUID();
const B = randomUUID();
let failures = 0;

function check(name: string, ok: boolean, detail = '') {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

async function as(tx: TransactionSql, uid: string | null) {
  await tx`reset role`;
  if (uid === null) {
    await tx`select set_config('request.jwt.claims', '{"role":"anon"}', true)`;
    await tx`set local role anon`;
  } else {
    const claims = JSON.stringify({ sub: uid, role: 'authenticated' });
    await tx`select set_config('request.jwt.claims', ${claims}, true)`;
    await tx`set local role authenticated`;
  }
}

/** Runs a statement that RLS should reject; true if Postgres refused it. */
async function refused(tx: TransactionSql, run: () => Promise<unknown>) {
  await tx`savepoint probe`;
  try {
    await run();
    await tx`release savepoint probe`;
    return false;
  } catch {
    await tx`rollback to savepoint probe`;
    return true;
  }
}

const ROLLBACK = new Error('rollback');
try {
  await sql.begin(async (tx) => {
    // Two users, as Supabase Auth would create them (Google-style metadata for A).
    await tx`insert into auth.users (id, email, aud, role, raw_user_meta_data)
             values (${A}, ${`rls-a-${A}@example.com`}, 'authenticated', 'authenticated',
                     ${tx.json({ full_name: 'Ana Maria Lopez' })}),
                    (${B}, ${`rls-b-${B}@example.com`}, 'authenticated', 'authenticated', '{}')`;
    const [pa] = await tx`select first_name, last_name from public.profiles where id = ${A}`;
    check(
      'trigger creates profile with name split on last space',
      pa?.first_name === 'Ana Maria' && pa?.last_name === 'Lopez',
      JSON.stringify(pa),
    );
    const [sa] = await tx`select step, done from public.setup_state where user_id = ${A}`;
    check('trigger creates setup_state at step 1', sa?.step === 1 && sa?.done === false);

    // A writes their own rows.
    await as(tx, A);
    const [story] = await tx`insert into public.stories (user_id, title, kind, body, tags)
      values (${A}, 'A private story', 'idea', 'Only A may read this.', array['Family']) returning id`;
    await tx`insert into storage.objects (bucket_id, name, owner_id) values ('story-pictures', ${`${A}/pic.png`}, ${A})`;
    // A adds a school Loom doesn't have, with one prompt, and puts it on their list.
    const [own] =
      await tx`insert into public.schools (name, short_name, application, deadline_at, added_by)
      values ('A Private College', 'A Private College', 'common_app', now() + interval '30 days', ${A}) returning id`;
    const [ownPrompt] =
      await tx`insert into public.school_prompts (school_id, text, word_limit, added_by)
      values (${own!.id}, 'Why us?', 250, ${A}) returning id`;
    await tx`insert into public.student_schools (user_id, school_id) values (${A}, ${own!.id})`;
    check(
      'A can read own added school',
      (await tx`select 1 from public.schools where id = ${own!.id}`).length === 1,
    );
    check(
      'A can read own added prompt',
      (await tx`select 1 from public.school_prompts where id = ${ownPrompt!.id}`).length === 1,
    );
    check(
      'A cannot add a school as B',
      await refused(
        tx,
        () =>
          tx`insert into public.schools (name, short_name, deadline_at, added_by) values ('x', 'x', now(), ${B})`,
      ),
    );
    check(
      'A cannot mark a seed school as theirs',
      (await tx`update public.schools set added_by = ${A} where added_by is null returning id`)
        .length === 0,
    );
    check(
      'A can add own prompts to a seed school',
      !(await refused(
        tx,
        () => tx`insert into public.school_prompts (school_id, text, word_limit, added_by)
          select id, 'Seed school, my prompt', 150, ${A} from public.schools where added_by is null limit 1`,
      )),
    );
    check(
      'A can read own profile',
      (await tx`select 1 from public.profiles where id = ${A}`).length === 1,
    );
    check(
      'A can read own story',
      (await tx`select 1 from public.stories where id = ${story!.id}`).length === 1,
    );

    // B tries to read and change A's rows.
    await as(tx, B);
    check(
      'B cannot read A profile',
      (await tx`select 1 from public.profiles where id = ${A}`).length === 0,
    );
    check(
      'B sees only own profile',
      (await tx`select id from public.profiles`).every((r) => r.id === B),
    );
    check(
      'B cannot read A setup_state',
      (await tx`select 1 from public.setup_state where user_id = ${A}`).length === 0,
    );
    check(
      'B cannot read A story',
      (await tx`select 1 from public.stories where id = ${story!.id}`).length === 0,
    );
    check(
      'B cannot update A profile',
      (await tx`update public.profiles set first_name = 'Hacked' where id = ${A} returning id`)
        .length === 0,
    );
    check(
      'B cannot delete A story',
      (await tx`delete from public.stories where id = ${story!.id} returning id`).length === 0,
    );
    check(
      'B cannot insert a story as A',
      await refused(
        tx,
        () =>
          tx`insert into public.stories (user_id, title, kind, body, tags) values (${A}, 'x', 'idea', 'x', array['x'])`,
      ),
    );
    check(
      'B cannot write reminders_sent',
      await refused(
        tx,
        () =>
          tx`insert into public.reminders_sent (user_id, school_id, sent_on)
         select ${B}, id, current_date from public.schools limit 1`,
      ),
    );
    check(
      'B cannot read the test-email log',
      (await tx`select 1 from public.test_reminders_sent`).length === 0,
    );
    check(
      'B cannot see A picture',
      (await tx`select 1 from storage.objects where name = ${`${A}/pic.png`}`).length === 0,
    );
    check(
      'B cannot upload into A folder',
      await refused(
        tx,
        () =>
          tx`insert into storage.objects (bucket_id, name, owner_id) values ('story-pictures', ${`${A}/evil.png`}, ${B})`,
      ),
    );
    check(
      'B can upload into own folder',
      !(await refused(
        tx,
        () =>
          tx`insert into storage.objects (bucket_id, name, owner_id) values ('story-pictures', ${`${B}/ok.png`}, ${B})`,
      )),
    );
    check('B can read seed schools', (await tx`select 1 from public.schools`).length >= 40);
    check(
      'B cannot see A added school',
      (await tx`select 1 from public.schools where id = ${own!.id}`).length === 0,
    );
    check(
      'B cannot see A added prompts',
      (await tx`select 1 from public.school_prompts where added_by = ${A}`).length === 0,
    );
    check(
      'B cannot edit A added school',
      (await tx`update public.schools set name = 'Hacked' where id = ${own!.id} returning id`)
        .length === 0,
    );
    check(
      'B cannot delete A added school',
      (await tx`delete from public.schools where id = ${own!.id} returning id`).length === 0,
    );
    check(
      'B cannot add prompts to A added school',
      await refused(
        tx,
        () =>
          tx`insert into public.school_prompts (school_id, text, word_limit, added_by) values (${own!.id}, 'x', 100, ${B})`,
      ),
    );
    check(
      'B cannot put A added school on their list',
      await refused(
        tx,
        () => tx`insert into public.student_schools (user_id, school_id) values (${B}, ${own!.id})`,
      ),
    );
    check(
      'B cannot edit seed schools',
      (await tx`update public.schools set name = 'x' returning id`).length === 0,
    );

    // Signed out (anon key only).
    await as(tx, null);
    check('anon can read schools', (await tx`select 1 from public.schools limit 1`).length === 1);
    check(
      'anon sees only seed schools and prompts',
      (await tx`select 1 from public.schools where added_by is not null`).length === 0 &&
        (await tx`select 1 from public.school_prompts where added_by is not null`).length === 0,
    );
    check(
      'anon can read seed prompts',
      (await tx`select 1 from public.school_prompts limit 1`).length === 1,
    );
    check('anon cannot read profiles', (await tx`select 1 from public.profiles`).length === 0);
    check('anon cannot read stories', (await tx`select 1 from public.stories`).length === 0);

    throw ROLLBACK;
  });
} catch (e) {
  if (e !== ROLLBACK) throw e;
} finally {
  await sql.end();
}
console.log(
  failures ? `\n${failures} check(s) failed` : '\nAll RLS checks passed (test rows rolled back).',
);
process.exit(failures ? 1 : 0);

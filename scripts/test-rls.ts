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
      'B cannot edit seed schools',
      (await tx`update public.schools set name = 'x' returning id`).length === 0,
    );

    // Signed out (anon key only).
    await as(tx, null);
    check('anon can read schools', (await tx`select 1 from public.schools limit 1`).length === 1);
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

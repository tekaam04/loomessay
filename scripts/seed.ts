// Written with Claude Code
// Seeds the linked Supabase project (BUILD_GUIDE sections 7 and 17):
//   npm run db:seed
// 1. Creates the demo student's auth user if it does not exist (no password;
//    it is a seeded record, not a real inbox).
// 2. Runs supabase/seed/01_schools.sql (upsert) and 02_demo_student.sql (reset).
import { readFileSync } from 'node:fs';
import { demoProfile } from '../src/lib/mock/demo';
import { admin, db } from './db';

const email = demoProfile.email!;
const supa = admin();

const { data: list, error: listError } = await supa.auth.admin.listUsers({ perPage: 1000 });
if (listError) throw listError;
if (!list.users.some((u) => u.email === email)) {
  const { error } = await supa.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: { given_name: demoProfile.firstName, family_name: demoProfile.lastName },
  });
  if (error) throw error;
  console.log(`Created demo auth user ${email}`);
}

const sql = db();
try {
  for (const file of ['01_schools.sql', '02_demo_student.sql']) {
    await sql.unsafe(readFileSync(new URL(`../supabase/seed/${file}`, import.meta.url), 'utf8'));
    console.log(`Ran ${file}`);
  }
  const [counts] = await sql`
    select (select count(*) from public.schools)::int as schools,
           (select count(*) from public.school_prompts where added_by is null)::int as prompts,
           (select count(*) from public.student_schools s join public.profiles p on p.id = s.user_id
             where p.email = ${email})::int as demo_schools`;
  console.log(counts);
} finally {
  await sql.end();
}

// Written with Claude Code
// Privacy policy (public). Describes what the app actually stores and who
// processes it; keep it in step with supabase/migrations and api/.
import { ExternalLink, TextLink } from '@/components';
import { LegalPage, List, Mail, Section } from './LegalPage';

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy">
      <p>
        Loom (loomessay.app) helps students plan their college application essays. It is a student
        project for CIS 4120 at the University of Pennsylvania. This page explains what Loom stores
        about you, why, and what you can do about it.
      </p>

      <Section heading="What Loom stores">
        <List
          items={[
            <>
              <strong>Your account:</strong> your email address. If you sign in with Google, Google
              shares your name, email address and profile picture. Loom saves your first and last
              name and email to your profile. It does not use your picture.
            </>,
            <>
              <strong>Your profile answers:</strong> city and country, time zone, graduation year
              and start term, whether you are an international applicant, a first-generation student
              or need financial aid, and your reminder settings. Every answer after your name is
              optional.
            </>,
            <>
              <strong>Your essay work:</strong> the schools on your list, prompts you add, how you
              group prompts, your stories (text, tags and any picture you upload), your essay drafts
              and any Google Docs links you paste.
            </>,
            <>
              <strong>Email records:</strong> which deadline reminders and test reminders were sent
              to you and when, so you never get the same reminder twice.
            </>,
          ]}
        />
      </Section>

      <Section heading="What Loom does not do">
        <List
          items={[
            'No ads, no analytics and no tracking cookies.',
            'Loom never sells your data or shares it for advertising.',
            'Loom does not open your Google Drive or Google Docs. A Docs link you paste is only saved so you can open it again.',
            'Your browser stores a sign-in token so you stay signed in. Nothing else is stored for tracking.',
          ]}
        />
      </Section>

      <Section heading="How Loom uses it">
        <List
          items={[
            'To sign you in and show you your own schools, stories and essays.',
            'To show deadlines in your time zone.',
            'To email you sign-in links, and deadline reminders if you turn them on. You can turn reminders off on your Profile at any time.',
          ]}
        />
      </Section>

      <Section heading="Google sign-in">
        <p>
          Loom asks Google only for your basic profile (name and email address) and uses it only to
          create and run your Loom account. Loom’s use of information received from Google follows
          the{' '}
          <ExternalLink href="https://developers.google.com/terms/api-services-user-data-policy">
            Google API Services User Data Policy
          </ExternalLink>
          , including its Limited Use requirements.
        </p>
      </Section>

      <Section heading="Who processes your data">
        <p>Loom uses these services to run. Each one handles your data only to provide its part:</p>
        <List
          items={[
            'Supabase: database, sign-in and picture storage (United States).',
            'Vercel: hosting the website and its server functions.',
            'Resend: delivering sign-in and reminder emails.',
            'Google: sign-in, if you choose “Continue with Google”.',
          ]}
        />
      </Section>

      <Section heading="Who can see your work">
        <p>
          Only you. Every row in the database is locked to your account, and uploaded pictures are
          stored in a private folder only your account can read. The project team can reach the
          database to run and fix the service, and does not read your essays unless you ask for help
          with a problem.
        </p>
      </Section>

      <Section heading="Keeping and deleting your data">
        <p>
          Your data stays while your account exists. To delete your account and everything in it,
          email <Mail /> from the address you sign in with. It is removed within 30 days. You can
          also ask for a copy of your data the same way.
        </p>
      </Section>

      <Section heading="Age">
        <p>Loom is meant for students applying to college. It is not for children under 13.</p>
      </Section>

      <Section heading="Changes and contact">
        <p>
          If this policy changes, the date at the top changes too. Questions: <Mail />. See also the{' '}
          <TextLink to="/terms">Terms of service</TextLink>.
        </p>
      </Section>
    </LegalPage>
  );
}

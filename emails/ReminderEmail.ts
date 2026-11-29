// Written with Claude Code
// React Email template for deadline reminders (BUILD_GUIDE section 15a).
// Used by api/reminders/test.ts and the daily job in api/_lib/reminders.ts.
// Written with createElement (no JSX) because Vercel's function bundler only
// compiles .ts files that api/ imports, not .tsx.
import { createElement as h } from 'react';
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components';

export interface ReminderEmailProps {
  firstName: string;
  /** Each school with its "Closes … your time in …" line and its unfinished essays. */
  schools: { name: string; closes: string; essays?: string[] }[];
  appUrl: string;
  /** Test emails from Profile say so at the top. */
  isTest?: boolean;
}

const colors = {
  teal: '#0f6e6e',
  ink: '#1f2328',
  muted: '#5c6670',
  border: '#e3e6e8',
  bg: '#f7f5f0',
};

const headline = (schools: ReminderEmailProps['schools']) =>
  schools.length === 1
    ? `${schools[0]!.name} is coming up`
    : `${schools.length} deadlines are coming up`;

export function ReminderEmail({ firstName, schools, appUrl, isTest }: ReminderEmailProps) {
  const lead = headline(schools);
  return h(
    Html,
    { lang: 'en' },
    h(Head),
    h(Preview, null, isTest ? `Test reminder: ${lead}` : lead),
    h(
      Body,
      {
        style: {
          backgroundColor: colors.bg,
          fontFamily: 'Inter, Helvetica, Arial, sans-serif',
          color: colors.ink,
        },
      },
      h(
        Container,
        {
          style: {
            backgroundColor: '#ffffff',
            border: `1px solid ${colors.border}`,
            borderRadius: 12,
            padding: 32,
            maxWidth: 520,
          },
        },
        h(
          Text,
          {
            style: {
              color: colors.teal,
              fontFamily: 'Georgia, serif',
              fontSize: 20,
              fontWeight: 600,
              margin: 0,
            },
          },
          'Loom',
        ),
        isTest &&
          h(
            Text,
            { style: { color: colors.muted, fontSize: 13 } },
            'This is a test reminder you asked for on your Profile.',
          ),
        h(
          Heading,
          { as: 'h1', style: { fontFamily: 'Georgia, serif', fontSize: 24, margin: '16px 0 8px' } },
          `Hi ${firstName || 'there'}, ${lead.charAt(0).toLowerCase()}${lead.slice(1)}`,
        ),
        h(
          Section,
          null,
          ...schools.map((s) =>
            h(
              Text,
              { key: s.name, style: { fontSize: 15, margin: '12px 0' } },
              h('strong', null, s.name),
              h('br'),
              h('span', { style: { color: colors.muted } }, s.closes),
              ...(s.essays?.length
                ? [h('br'), h('span', null, `Still to finish: ${s.essays.join(', ')}`)]
                : s.essays
                  ? [h('br'), h('span', null, 'Every essay is marked complete.')]
                  : []),
            ),
          ),
        ),
        h(
          Link,
          {
            href: `${appUrl}/home`,
            style: {
              display: 'inline-block',
              backgroundColor: colors.teal,
              color: '#ffffff',
              borderRadius: 8,
              padding: '12px 20px',
              fontWeight: 600,
              marginTop: 8,
            },
          },
          'Open Loom',
        ),
        h(Hr, { style: { borderColor: colors.border, margin: '28px 0 16px' } }),
        h(
          Text,
          { style: { color: colors.muted, fontSize: 12 } },
          'You get these because email reminders are on. ',
          h(
            Link,
            { href: `${appUrl}/profile`, style: { color: colors.teal } },
            'Unsubscribe: turn reminders off on your Profile',
          ),
          '.',
        ),
      ),
    ),
  );
}

/** Plain-text version of the same email. */
export function reminderText({ firstName, schools, appUrl, isTest }: ReminderEmailProps): string {
  return [
    isTest ? 'This is a test reminder you asked for on your Profile.\n' : '',
    `Hi ${firstName || 'there'},`,
    '',
    'These deadlines are coming up:',
    ...schools.flatMap((s) => [
      `- ${s.name}: ${s.closes}`,
      ...(s.essays?.length
        ? [`  Still to finish: ${s.essays.join(', ')}`]
        : s.essays
          ? ['  Every essay is marked complete.']
          : []),
    ]),
    '',
    `Open Loom: ${appUrl}/home`,
    '',
    `Unsubscribe: turn reminders off on your Profile: ${appUrl}/profile`,
  ].join('\n');
}

export default ReminderEmail;

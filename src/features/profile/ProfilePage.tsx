// Written with Claude Code
// Profile (BUILD_GUIDE section 8): the signed-in user's `profiles` row.
// "Send a test reminder" is temporary (section 15a): it calls api/reminders/test,
// which emails the signed-in user through Resend, at most 3 times an hour.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Page, toast } from '@/components';
import { useUserStore } from '@/app/userStore';
import { demoProfile } from '@/lib/mock';
import { accessToken } from '@/lib/supabase';

const yesNo = (v: boolean | null) => (v == null ? 'Not answered' : v ? 'Yes' : 'No');

async function sendTestReminder(): Promise<string> {
  const token = await accessToken();
  if (!token) return 'Sign in again to send a test reminder.';
  try {
    const res = await fetch('/api/reminders/test', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = (await res.json().catch(() => ({}))) as { message?: string; to?: string };
    if (res.ok) return `Test reminder sent to ${body.to ?? 'your email'}.`;
    return body.message ?? "Couldn't send the test reminder.";
  } catch {
    return "Couldn't reach the server. Try again.";
  }
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const { signOut, set, profile: p } = useUserStore();
  const [sending, setSending] = useState(false);
  const isDemo = p?.email === demoProfile.email;

  const rows: [string, string][] = p
    ? [
        ['Name', `${p.firstName} ${p.lastName}`.trim() || 'Not set'],
        ['Email', p.email ?? 'Not set'],
        ['Applying from', [p.city, p.country].filter(Boolean).join(', ') || 'Not answered'],
        ['Time zone', p.timeZone],
        ['Start college', p.startTerm ?? 'Not answered'],
        ['International applicant', yesNo(p.isInternational)],
        ['First-generation student', yesNo(p.isFirstGen)],
        ['Need financial aid', yesNo(p.needsAid)],
        [
          'Reminders',
          `${p.remindDaysBefore} days before each deadline, email ${p.emailReminders ? 'on' : 'off'}`,
        ],
        ['Warn me when one school hears a story twice', p.warnOnRepeat ? 'On' : 'Off'],
      ]
    : [];

  return (
    <Page title="Profile">
      <Card padded={false} className="mb-6 max-w-2xl">
        <dl className="divide-y divide-border">
          {rows.map(([k, v]) => (
            <div key={k} className="flex gap-6 px-5 py-3">
              <dt className="w-64 text-muted">{k}</dt>
              <dd className="flex-1">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <div className="flex gap-3">
        <Button
          variant="secondary"
          disabled={sending}
          onClick={async () => {
            setSending(true);
            toast(await sendTestReminder());
            setSending(false);
          }}
        >
          {sending ? 'Sending…' : 'Send a test reminder'}
        </Button>
        {isDemo && (
          <Button
            variant="secondary"
            onClick={() => {
              set({ setupStep: 1, setupDone: false });
              navigate('/welcome');
            }}
          >
            Reset demo
          </Button>
        )}
        <Button
          variant="secondary"
          onClick={async () => {
            await signOut();
            navigate('/sign-in');
          }}
        >
          Sign out
        </Button>
      </div>
    </Page>
  );
}

// Written with Claude Code
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, Page } from '@/components';
import { useUserStore } from '@/app/userStore';
import { demoProfile } from '@/lib/mock';

const yesNo = (v: boolean | null) => (v == null ? 'Not answered' : v ? 'Yes' : 'No');

export default function ProfilePage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { signOut, set } = useUserStore();
  const p = demoProfile;
  const isDemo = p.id === 'demo-hiwot' || params.get('demo') === '1';

  const rows: [string, string][] = [
    ['Name', `${p.firstName} ${p.lastName}`],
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
  ];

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
        <Button variant="secondary" disabled title="Comes with email reminders">
          Send a test reminder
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
          onClick={() => {
            signOut();
            navigate('/sign-in');
          }}
        >
          Sign out
        </Button>
      </div>
    </Page>
  );
}

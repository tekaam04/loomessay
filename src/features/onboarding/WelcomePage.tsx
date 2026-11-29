// Written with Claude Code
// Welcome to Loom (BUILD_GUIDE section 9, Figma "Welcome (setup)"): the signed-in
// student's first name and the four setup steps.
import { useNavigate } from 'react-router-dom';
import { Button, Card, CardLabel, Page } from '@/components';
import { cn } from '@/lib/cn';
import { SETUP_STEPS } from '@/app/routes';
import { useUserStore } from '@/app/userStore';

export default function WelcomePage() {
  const navigate = useNavigate();
  const setupStep = useUserStore((s) => s.setupStep);
  const firstName = useUserStore((s) => s.profile?.firstName.trim());
  return (
    <Page
      title="Welcome"
      heading={firstName ? `Welcome to Loom, ${firstName}` : 'Welcome to Loom'}
      subtitle="A few strong essays instead of dozens. About 15 minutes."
    >
      <Card>
        <CardLabel>SET UP IN 4 STEPS</CardLabel>
        <ol className="mb-6 flex flex-col gap-[18px]">
          {SETUP_STEPS.map((s) => (
            <li key={s.step} className="flex items-start gap-3.5">
              <span
                className={cn(
                  'inline-flex size-7 shrink-0 items-center justify-center rounded-full text-13 font-semibold',
                  s.step === setupStep ? 'bg-teal text-white' : 'bg-subtle text-muted-strong',
                )}
              >
                {s.step}
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-16 font-semibold text-ink">{s.welcomeLabel}</span>
                <span className="text-14 text-muted">{s.welcomeHint}</span>
              </span>
            </li>
          ))}
        </ol>
        <Button onClick={() => navigate('/setup/schools')}>Start with my schools</Button>
      </Card>
    </Page>
  );
}

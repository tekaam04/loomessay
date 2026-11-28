// Written with Claude Code
// Pre-setup profile questions, one per screen (BUILD_GUIDE section 8).
// Placeholder fields for now; saving to `profiles` comes in Step 2.
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Button, Placeholder, TagToggle, TextLink, useDocumentTitle } from '@/components';
import { ABOUT_STEP_COUNT } from '@/app/routes';
import { useUserStore } from '@/app/userStore';
import { demoProfile } from '@/lib/mock';

const QUESTIONS = [
  'Your name',
  'Where are you applying from?',
  'When do you start college?',
  'About you',
  'Reminders',
];

const inputClass =
  'h-11 w-full rounded-lg border border-border bg-white px-3 text-14 placeholder:text-muted focus:border-teal';

export default function AboutStepPage() {
  const params = useParams();
  const step = Number(params.step);
  const navigate = useNavigate();
  const finishOnboarding = useUserStore((s) => s.finishOnboarding);
  // Prefilled as if read from Google; an email user would type both.
  const [first, setFirst] = useState(demoProfile.firstName);
  const [last, setLast] = useState(demoProfile.lastName);
  const [about, setAbout] = useState<Record<string, boolean>>({});
  const title = QUESTIONS[step - 1] ?? 'About you';
  useDocumentTitle(title);

  if (!Number.isInteger(step) || step < 1 || step > ABOUT_STEP_COUNT) {
    return <Navigate to="/welcome/about/1" replace />;
  }

  const finish = () => {
    finishOnboarding();
    navigate('/welcome');
  };
  const next = () =>
    step === ABOUT_STEP_COUNT ? finish() : navigate(`/welcome/about/${step + 1}`);
  const canContinue = step !== 1 || (first.trim() !== '' && last.trim() !== '');

  return (
    <div className="rounded-card border border-border bg-white p-10">
      <p className="mb-6 font-serif text-title-sm font-semibold text-teal">Loom</p>
      <div className="mb-6 flex items-center justify-between text-13 text-muted">
        {step > 1 ? <TextLink to={`/welcome/about/${step - 1}`}>Back</TextLink> : <span />}
        <span>
          {step} of {ABOUT_STEP_COUNT}
        </span>
      </div>
      <h1 className="mb-6 font-serif text-title font-semibold">{title}</h1>

      {step === 1 && (
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-13 font-semibold">
            First name
            <input
              className={inputClass}
              value={first}
              onChange={(e) => setFirst(e.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-13 font-semibold">
            Last name
            <input className={inputClass} value={last} onChange={(e) => setLast(e.target.value)} />
          </label>
        </div>
      )}
      {step === 2 && (
        <Placeholder>
          City and country search goes here. Your time zone is set from the city.
        </Placeholder>
      )}
      {step === 3 && (
        <Placeholder>Graduation year and start term (for example Fall 2027).</Placeholder>
      )}
      {step === 4 && (
        <div className="flex flex-wrap gap-2">
          {['International applicant', 'First-generation student', 'Need financial aid'].map(
            (tag) => (
              <TagToggle
                key={tag}
                pressed={!!about[tag]}
                onToggle={(v) => setAbout({ ...about, [tag]: v })}
              >
                {tag}
              </TagToggle>
            ),
          )}
        </div>
      )}
      {step === 5 && (
        <Placeholder>Remind me 7 days before each deadline. Email reminders on or off.</Placeholder>
      )}

      <div className="mt-8 flex items-center gap-4">
        <Button onClick={next} disabled={!canContinue}>
          Continue
        </Button>
        {step > 1 && (
          <button type="button" onClick={next} className="font-semibold text-teal hover:underline">
            Skip for now
          </button>
        )}
        {step === 2 && (
          <button
            type="button"
            onClick={finish}
            className="ml-auto font-semibold text-teal hover:underline"
          >
            Skip the rest
          </button>
        )}
      </div>
    </div>
  );
}

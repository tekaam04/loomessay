// Written with Claude Code
// Dev-only panel to flip the signed-in user's onboarding and setup state (saved
// to Supabase so reloads keep it). Not rendered in production builds.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/components';
import { cn } from '@/lib/cn';
import type { SetupStepNumber } from '@/lib/types';
import { useUserStore, type GuardState } from './userStore';

const presets: { label: string; state: Partial<GuardState> }[] = [
  {
    label: 'Signed out',
    state: { signedIn: false, onboardingDone: false, setupStep: 1, setupDone: false },
  },
  {
    label: 'New user',
    state: { signedIn: true, onboardingDone: false, setupStep: 1, setupDone: false },
  },
  {
    label: 'Mid setup (step 3)',
    state: { signedIn: true, onboardingDone: true, setupStep: 3, setupDone: false },
  },
  {
    label: 'Setup done',
    state: { signedIn: true, onboardingDone: true, setupStep: 4, setupDone: true },
  },
];

export function DevPanel() {
  const [open, setOpen] = useState(false);
  const user = useUserStore();
  const navigate = useNavigate();
  /** Signing in or out goes through Supabase; the other fields are saved rows. */
  const apply = (patch: Partial<GuardState>) => {
    const { signedIn, ...rest } = patch;
    if (signedIn === false)
      return void user.signOut().then(() => {
        navigate('/');
        toast("You're signed out.");
      });
    if (signedIn === true && !user.signedIn) return navigate('/sign-in');
    if (user.signedIn) user.set(rest);
  };

  const check = (key: 'signedIn' | 'onboardingDone' | 'setupDone', label: string) => (
    <label className="flex min-h-9 items-center gap-2">
      <input
        type="checkbox"
        checked={user[key]}
        onChange={(e) => apply({ [key]: e.target.checked })}
        className="size-4 accent-teal"
      />
      {label}
    </label>
  );

  return (
    <div className="fixed right-4 bottom-20 z-50 flex flex-col-reverse items-end text-13">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(
          'block h-hit rounded-full border border-border bg-white px-4 font-semibold shadow-md hover:bg-subtle',
          open && 'bg-subtle',
        )}
      >
        Dev
      </button>
      {open && (
        <div
          className="mb-2 w-64 rounded-xl border border-border bg-white p-4 shadow-xl"
          role="region"
          aria-label="Dev panel"
        >
          <p className="mb-2 font-semibold">Your account (dev only)</p>
          {check('signedIn', 'Signed in')}
          {check('onboardingDone', 'Onboarding done')}
          <label className="flex min-h-9 items-center gap-2">
            Setup step
            <select
              value={user.setupStep}
              onChange={(e) => apply({ setupStep: Number(e.target.value) as SetupStepNumber })}
              className="rounded-md border border-border px-2 py-1"
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          {check('setupDone', 'Setup done')}
          <p className="mt-3 mb-1 font-semibold">Presets</p>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  apply(p.state);
                  if (p.state.signedIn) navigate('/');
                }}
                className="rounded-md border border-border px-2 py-1 hover:bg-subtle"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

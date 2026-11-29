// Written with Claude Code
// Finding your prompts (BUILD_GUIDE section 10, Figma "Finding your prompts"),
// opened by the Main essay step's "Find my prompts". Copies every prompt of the
// student's schools into prompt_placements (Not grouped), shows the three-line
// progress card, then opens Prompt groups on its own, in under 3 seconds.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, IconCheck, Page } from '@/components';
import { useStudentData, useStudentStore } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';
import { plural } from '@/lib/schoolSearch';

/** Time each line stays before the next ticks, so the steps can be read. */
export const FINDING_STEP_MS = 450;

type Found = { schools: number; prompts: number };

export default function FindingPromptsPage() {
  const navigate = useNavigate();
  const { ready } = useStudentData();
  const reachSetupStep = useUserStore((s) => s.reachSetupStep);
  const findPrompts = useStudentStore((s) => s.findPrompts);
  const [found, setFound] = useState<Found | null>(null);
  const [failed, setFailed] = useState(false);
  const [ticks, setTicks] = useState(0);
  const started = useRef(false);

  const run = () => {
    setFailed(false);
    findPrompts()
      .then(setFound)
      .catch((e: unknown) => {
        console.error('Finding prompts failed', e);
        setFailed(true);
      });
  };

  useEffect(() => {
    if (!ready || started.current) return;
    started.current = true;
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // Tick the lines once the prompts are saved, then move on.
  useEffect(() => {
    if (!found) return;
    if (ticks < 3) {
      const t = window.setTimeout(() => setTicks((n) => n + 1), FINDING_STEP_MS);
      return () => window.clearTimeout(t);
    }
    reachSetupStep(3);
    navigate('/setup/prompt-groups', { replace: true });
  }, [found, ticks, navigate, reachSetupStep]);

  const lines = [
    found
      ? `Pulled ${plural(found.prompts, 'prompt')} from ${plural(found.schools, 'school')}`
      : 'Pulling your prompts',
    'Read every word limit',
    'Grouping prompts that ask the same thing',
  ];
  const doneCount = found ? Math.min(ticks + 1, 3) : 0;

  return (
    <Page
      title="Finding your prompts"
      heading={<span className="sr-only">Finding your prompts</span>}
    >
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="w-full max-w-[416px] rounded-card border border-border bg-white px-7 py-6">
          {!failed && (
            <span
              aria-hidden="true"
              className="mb-4 block size-7 animate-spin rounded-full border-[3px] border-teal border-r-transparent"
            />
          )}
          <p className="mb-4 font-serif text-title-sm font-semibold text-ink">
            Finding your prompts
          </p>
          {failed ? (
            <div role="alert" className="flex flex-col items-start gap-3 text-14 text-terracotta">
              Couldn’t save your prompts.
              <Button onClick={run}>Try again</Button>
            </div>
          ) : (
            <ul className="flex flex-col gap-3" aria-live="polite">
              {lines.map((line, i) => {
                const done = i < doneCount;
                return (
                  <li
                    key={i}
                    className={
                      done
                        ? 'flex items-center gap-2 text-14 text-green-text'
                        : 'flex items-center gap-2 text-14 text-muted-strong'
                    }
                  >
                    <span className="inline-flex w-4 justify-center" aria-hidden="true">
                      {done ? <IconCheck size={14} /> : '…'}
                    </span>
                    {line}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </Page>
  );
}

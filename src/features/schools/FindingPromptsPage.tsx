// Written with Claude Code
// Finding your prompts (loading). Moves to Prompt groups on its own (< 3 s).
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Card, Page } from '@/components';
import { useUserStore } from '@/app/userStore';
import { studentPrompts, studentSchools } from '@/lib/mock';

export const FINDING_STEP_MS = 600;

export default function FindingPromptsPage() {
  const navigate = useNavigate();
  const reachSetupStep = useUserStore((s) => s.reachSetupStep);
  const [done, setDone] = useState(0);
  const lines = [
    `Found ${studentSchools().length} schools`,
    `Found ${studentPrompts().length} prompts and their word limits`,
    'Getting your prompt groups ready',
  ];

  useEffect(() => {
    if (done < lines.length) {
      const t = window.setTimeout(() => setDone((d) => d + 1), FINDING_STEP_MS);
      return () => window.clearTimeout(t);
    }
    reachSetupStep(3);
    navigate('/setup/prompt-groups', { replace: true });
  }, [done, lines.length, navigate, reachSetupStep]);

  return (
    <Page title="Finding your prompts">
      <Card className="max-w-md">
        <ul className="flex flex-col gap-3" aria-live="polite">
          {lines.map((line, i) => (
            <li
              key={line}
              className={
                i < done ? 'flex items-center gap-2 text-ink' : 'flex items-center gap-2 text-muted'
              }
            >
              <span className="inline-flex size-5 items-center justify-center">
                {i < done ? <Check size={16} className="text-green" aria-hidden="true" /> : null}
              </span>
              {line}
            </li>
          ))}
        </ul>
      </Card>
    </Page>
  );
}

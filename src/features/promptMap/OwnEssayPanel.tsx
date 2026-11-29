// Written with Claude Code
// "{School}'s own essay" side panel (Figma "Overlay / Add MIT's own essay"):
// Prompt (paste the text) and Word limit, then Add essay. It saves a
// school_prompts row with added_by = the student and drops the new card in Not
// grouped, so it is grouped like any other prompt. Works for own-application
// and taken-out schools.
import { useId, useState } from 'react';
import { Button, SidePanel, fieldLabelClass, textFieldClass } from '@/components';
import { useStudentStore } from '@/app/studentStore';
import { cn } from '@/lib/cn';

const DEFAULT_LIMIT = '250';
const MAX_LIMIT = 2000;

export function OwnEssayPanel({
  school,
  onClose,
}: {
  school: { id: string; shortName: string } | null;
  onClose: () => void;
}) {
  const addOwnEssay = useStudentStore((s) => s.addOwnEssay);
  const [text, setText] = useState('');
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [saving, setSaving] = useState(false);
  const promptId = useId();
  const limitId = useId();

  const close = () => {
    setText('');
    setLimit(DEFAULT_LIMIT);
    onClose();
  };

  const words = Number(limit);
  const valid =
    text.trim().length > 0 && Number.isInteger(words) && words > 0 && words <= MAX_LIMIT;

  const submit = async () => {
    if (!school || !valid || saving) return;
    setSaving(true);
    const ok = await addOwnEssay(school.id, text, words);
    setSaving(false);
    if (ok) close();
  };

  return (
    <SidePanel
      open={!!school}
      onClose={close}
      title={school ? `${school.shortName}’s own essay` : ''}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!valid || saving}>
            Add essay
          </Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <div className="flex flex-col gap-2">
          <label htmlFor={promptId} className={fieldLabelClass}>
            Prompt
          </label>
          <textarea
            id={promptId}
            value={text}
            rows={4}
            onChange={(e) => setText(e.target.value)}
            placeholder={school ? `Paste the prompt from ${school.shortName}’s application` : ''}
            className={cn(textFieldClass, 'h-auto resize-y py-2.5 focus:py-[9px]')}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={limitId} className={fieldLabelClass}>
            Word limit
          </label>
          <input
            id={limitId}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_LIMIT}
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            className={textFieldClass}
          />
        </div>
        <button type="submit" hidden aria-hidden tabIndex={-1} />
      </form>
    </SidePanel>
  );
}

// Written with Claude Code
// "Can't find your school?" (BUILD_GUIDE section 10). One dialog, three uses:
// - new:     add a school Loom doesn't have (name prefilled from the search);
// - edit:    change a school the student added;
// - prompts: add the student's own prompts to a seed school Loom has none for
//            (name, deadline and Common App switch filled in and locked).
// No instruction text. Prompts save with added_by = the student, so only they
// see them.
import { useId, useState } from 'react';
import { Button, Dialog, Switch, TagToggle, fieldLabelClass, textFieldClass } from '@/components';
import { cn } from '@/lib/cn';
import {
  WORD_LIMIT_MAX,
  canSaveDraft,
  draftFromSchool,
  draftProblems,
  emptyPrompt,
  newSchoolDraft,
  type AddedSchoolDraft,
  type PromptDraft,
} from '@/lib/addedSchools';
import { useStudentStore } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';

export type SchoolDialogMode =
  | { kind: 'new'; name: string }
  | { kind: 'edit'; schoolId: string }
  | { kind: 'prompts'; schoolId: string };

/** The starting draft for each use of the dialog. */
function initialDraft(mode: SchoolDialogMode, userId: string | null): AddedSchoolDraft {
  if (mode.kind === 'new') return newSchoolDraft(mode.name);
  const { catalog, prompts, list } = useStudentStore.getState();
  const school = catalog.find((s) => s.id === mode.schoolId)!;
  const mine = prompts
    .filter((p) => p.schoolId === mode.schoolId && p.addedBy === userId)
    .map((p) => ({ id: p.id, text: p.text, wordLimit: p.wordLimit }));
  const noSupplement = list.find((s) => s.schoolId === mode.schoolId)?.noSupplement ?? false;
  return draftFromSchool(school, mine, noSupplement);
}

const titleFor = (mode: SchoolDialogMode, name: string) =>
  mode.kind === 'new'
    ? 'Add a school'
    : mode.kind === 'edit'
      ? `Edit ${name}`
      : `${name}’s prompts`;

export function SchoolDialog({
  mode,
  onClose,
  onAdded,
}: {
  /** null = closed. */
  mode: SchoolDialogMode | null;
  onClose: () => void;
  /** After a new school is saved. */
  onAdded?: (schoolId: string) => void;
}) {
  if (!mode) return null;
  return (
    <SchoolDialogBody
      // A fresh draft each time the dialog opens for a school.
      key={mode.kind === 'new' ? `new-${mode.name}` : `${mode.kind}-${mode.schoolId}`}
      mode={mode}
      onClose={onClose}
      onAdded={onAdded}
    />
  );
}

function SchoolDialogBody({
  mode,
  onClose,
  onAdded,
}: {
  mode: SchoolDialogMode;
  onClose: () => void;
  onAdded?: (schoolId: string) => void;
}) {
  const ids = useId();
  const userId = useUserStore((s) => s.userId);
  const saveAddedSchool = useStudentStore((s) => s.saveAddedSchool);
  const saveSchoolPrompts = useStudentStore((s) => s.saveSchoolPrompts);
  const [draft, setDraft] = useState<AddedSchoolDraft>(() => initialDraft(mode, userId));
  const [saving, setSaving] = useState(false);
  const locked = mode.kind === 'prompts';
  const problems = draftProblems(draft);
  // Locked fields read grey (the shared field style sets a white background).
  const fieldClass = locked
    ? cn(textFieldClass.replace('bg-white', 'bg-subtle'), 'text-muted-strong')
    : textFieldClass;

  const set = (patch: Partial<AddedSchoolDraft>) => setDraft({ ...draft, ...patch });
  const setPrompt = (i: number, patch: Partial<PromptDraft>) =>
    set({ prompts: draft.prompts.map((p, j) => (j === i ? { ...p, ...patch } : p)) });

  const save = async () => {
    if (!canSaveDraft(draft) || saving) return;
    setSaving(true);
    if (mode.kind === 'new') {
      const id = await saveAddedSchool(draft);
      setSaving(false);
      if (id) {
        onAdded?.(id);
        onClose();
      }
    } else {
      const ok = await saveSchoolPrompts(mode.schoolId, draft);
      setSaving(false);
      if (ok) onClose();
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={titleFor(mode, draft.name)}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => void save()} disabled={!canSaveDraft(draft) || saving}>
            {saving ? 'Saving…' : mode.kind === 'new' ? 'Add school' : 'Save'}
          </Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <label className={cn(fieldLabelClass, 'flex flex-col gap-1.5')}>
          School name
          <input
            className={fieldClass}
            value={draft.name}
            readOnly={locked}
            aria-readonly={locked}
            data-autofocus={locked ? undefined : true}
            onChange={(e) => set({ name: e.target.value })}
          />
        </label>

        <fieldset className="flex flex-col gap-1.5">
          <legend className={cn(fieldLabelClass, 'mb-1.5')}>Deadline</legend>
          <div className="flex items-center gap-3">
            <label className="flex-1">
              <input
                type="date"
                aria-label="Deadline date"
                className={fieldClass}
                value={draft.date}
                readOnly={locked}
                onChange={(e) => set({ date: e.target.value })}
              />
            </label>
            <label className="flex items-center gap-2 text-14 text-muted-strong">
              <input
                type="time"
                aria-label="Deadline time"
                className={cn(fieldClass, 'w-32')}
                value={draft.time}
                readOnly={locked}
                onChange={(e) => set({ time: e.target.value })}
              />
              Eastern
            </label>
          </div>
        </fieldset>

        <Switch
          checked={draft.commonApp}
          onChange={(commonApp) => set({ commonApp })}
          label="Uses the Common App"
          disabled={locked}
        />

        <fieldset className="flex flex-col gap-3">
          <legend className={cn(fieldLabelClass, 'mb-1')}>Prompts</legend>
          {!draft.noSupplement &&
            draft.prompts.map((p, i) => {
              const err = problems.prompts[i];
              return (
                <div key={i} className="flex flex-col gap-1.5 rounded-lg border border-border p-3">
                  <label htmlFor={`${ids}-text-${i}`} className="sr-only">
                    Prompt {i + 1}
                  </label>
                  <textarea
                    id={`${ids}-text-${i}`}
                    rows={3}
                    value={p.text}
                    data-autofocus={locked && i === 0 ? true : undefined}
                    onChange={(e) => setPrompt(i, { text: e.target.value })}
                    placeholder="Paste the prompt"
                    className="w-full resize-y rounded-lg border border-muted bg-white px-3 py-2 text-14 text-ink outline-none placeholder:text-muted focus:border-2 focus:border-teal"
                  />
                  <div className="flex items-center gap-2">
                    <label className="flex items-center gap-2 text-14 text-ink">
                      <input
                        type="number"
                        aria-label={`Prompt ${i + 1} word limit`}
                        inputMode="numeric"
                        min={1}
                        max={WORD_LIMIT_MAX}
                        value={p.wordLimit}
                        aria-invalid={!!err}
                        onChange={(e) => setPrompt(i, { wordLimit: e.target.value })}
                        className={cn(textFieldClass.replace('w-full', 'w-24'), 'text-center')}
                      />
                      words
                    </label>
                    {draft.prompts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => set({ prompts: draft.prompts.filter((_, j) => j !== i) })}
                        className="ml-auto min-h-hit px-1 text-13 text-muted hover:text-terracotta hover:underline"
                      >
                        Remove prompt
                      </button>
                    )}
                  </div>
                  {err && <p className="text-13 text-terracotta">{err}</p>}
                </div>
              );
            })}
          <div className="flex flex-wrap items-center gap-3">
            {!draft.noSupplement && (
              <button
                type="button"
                onClick={() => set({ prompts: [...draft.prompts, emptyPrompt()] })}
                className="min-h-hit text-14 font-semibold text-teal hover:text-teal-dark hover:underline"
              >
                + Add another prompt
              </button>
            )}
            <TagToggle
              pressed={draft.noSupplement}
              onToggle={(noSupplement) => set({ noSupplement })}
            >
              No supplement
            </TagToggle>
          </div>
        </fieldset>
        {/* Enter in a field submits (the visible button is in the footer). */}
        <button type="submit" hidden />
      </form>
    </Dialog>
  );
}

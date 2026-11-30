// Written with Claude Code
// Step 1: Add schools (BUILD_GUIDE section 10; Figma "Add schools (empty)",
// "(typing)", "(Penn added)", "(18 added)"). Search or paste a list; the list
// is sorted by deadline with Remove (Undo). Saved to student_schools.
// "Can't find your school?" adds a school only this student sees; a school Loom
// has no prompts for shows "Add its prompts" until the student adds them.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Dialog, IconCheck, Page, StatusChip } from '@/components';
import { StepBar, type StepMode } from '@/app/StepBar';
import { useUserStore } from '@/app/userStore';
import { listSchools, useStudentData, useStudentStore } from '@/app/studentStore';
import { linkClasses } from '@/components/linkClasses';
import { cn } from '@/lib/cn';
import { plural } from '@/lib/schoolSearch';
import { formatDeadlineDate } from '@/lib/timezone';
import { promptState } from '@/lib/addedSchools';
import { removeConfirmText, schoolDraftCount } from '@/lib/schoolRemoval';
import { SchoolDialog, type SchoolDialogMode } from './SchoolDialog';
import { PasteListDialog } from './PasteListDialog';
import { SchoolSearch } from './SchoolSearch';

export default function AddSchoolsPage({ mode }: { mode: StepMode }) {
  const navigate = useNavigate();
  const { ready } = useStudentData();
  const reachSetupStep = useUserStore((s) => s.reachSetupStep);
  const timeZone = useUserStore((s) => s.profile?.timeZone ?? 'America/New_York');
  const catalog = useStudentStore((s) => s.catalog);
  const studentList = useStudentStore((s) => s.list);
  const addSchools = useStudentStore((s) => s.addSchools);
  const removeSchool = useStudentStore((s) => s.removeSchool);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [added, setAdded] = useState<number | null>(null);
  const [dialog, setDialog] = useState<SchoolDialogMode | null>(null);
  /** A school with drafts waiting for "Remove" to be confirmed. */
  const [confirming, setConfirming] = useState<{ id: string; name: string; text: string } | null>(
    null,
  );
  const drafts = useStudentStore((s) => s.drafts);
  /** Remove at once (Undo in the toast), or ask first when the school has drafts. */
  const askRemove = (id: string, name: string) => {
    const text = removeConfirmText(name, schoolDraftCount(drafts, id));
    if (text) setConfirming({ id, name, text });
    else removeSchool(id);
  };
  const userId = useUserStore((s) => s.userId);

  const list = listSchools({ catalog, list: studentList });
  const onList = new Set(studentList.map((s) => s.schoolId));
  const promptCount = list.reduce((n, s) => n + s.promptCount, 0);
  const counts = `${plural(list.length, 'school')}, ${plural(promptCount, 'prompt')}`;

  return (
    <Page
      title={mode === 'edit' ? 'Edit setup: Schools' : 'Add schools'}
      heading="Which schools are you applying to?"
      bottomBar={
        <StepBar
          mode={mode}
          status={list.length ? counts : undefined}
          action={{
            label: 'Continue to main essay',
            onClick: () => {
              reachSetupStep(2);
              navigate('/setup/main-essay');
            },
            disabled: list.length === 0,
          }}
        />
      }
    >
      {!ready ? (
        <p role="status" className="text-14 text-muted">
          Loading your schools…
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <SchoolSearch
              catalog={catalog}
              onList={onList}
              timeZone={timeZone}
              placeholder={
                list.length ? 'Add another school' : 'Type a school name, like Penn or Rice'
              }
              onAdd={(s) => {
                addSchools([s.id]);
                setAdded(null);
              }}
              onAddYourself={(name) => setDialog({ kind: 'new', name })}
            />
            <div className="flex flex-wrap gap-x-5">
              <button
                type="button"
                onClick={() => setPasteOpen(true)}
                className={cn(linkClasses, 'min-h-hit text-13 font-semibold')}
              >
                Paste a list instead
              </button>
              <button
                type="button"
                onClick={() => setDialog({ kind: 'new', name: '' })}
                className={cn(linkClasses, 'min-h-hit text-13 font-semibold')}
              >
                Can’t find your school?
              </button>
            </div>
          </div>

          {added !== null && (
            <p
              role="status"
              className="rounded-[10px] bg-green-fill px-4 py-2.5 text-14 font-semibold text-green-text"
            >
              {plural(added, 'school')} added
            </p>
          )}

          {list.length === 0 ? (
            <Card className="py-5 text-center text-16 font-semibold text-ink">No schools yet</Card>
          ) : (
            <Card padded={false}>
              <p className="px-5 py-3 text-13 font-semibold text-muted-strong">
                {plural(list.length, 'school')}, {plural(promptCount, 'prompt')} found
                {list.length > 1 && ', sorted by deadline'}
              </p>
              <ul aria-label="Your schools">
                {list.map((s) => {
                  const own = !!userId && s.addedBy === userId;
                  const row = studentList.find((x) => x.schoolId === s.id);
                  const state = promptState(s, s.promptCount, row?.noSupplement ?? false);
                  return (
                    <li
                      key={s.id}
                      className="flex items-center gap-4 border-t border-border px-5 py-3 hover:bg-paper"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-[15px] font-semibold text-ink">
                            {s.shortName}
                          </span>
                          {own && <StatusChip tone="teal">Added by you</StatusChip>}
                        </span>
                        {s.name !== s.shortName && (
                          <span className="block truncate text-13 text-muted">{s.name}</span>
                        )}
                      </span>
                      <span className="w-[90px] text-14 text-muted-strong">
                        Due {formatDeadlineDate(s.deadlineAt, timeZone)}
                      </span>
                      {state.kind === 'add-prompts' ? (
                        <button
                          type="button"
                          onClick={() => setDialog({ kind: 'prompts', schoolId: s.id })}
                          className="min-h-9 rounded-xl border border-dashed border-teal px-3 text-12 font-semibold text-teal hover:bg-teal-tint"
                        >
                          Add its prompts
                        </button>
                      ) : state.kind === 'count' ? (
                        <StatusChip tone="green" icon={IconCheck}>
                          {plural(state.count, 'prompt')}
                        </StatusChip>
                      ) : (
                        <StatusChip>No supplement</StatusChip>
                      )}
                      {(own || s.needsStudentPrompts) && state.kind !== 'add-prompts' && (
                        <button
                          type="button"
                          aria-label={`Edit ${s.shortName}`}
                          onClick={() =>
                            setDialog({ kind: own ? 'edit' : 'prompts', schoolId: s.id })
                          }
                          className="h-hit rounded-md px-1 text-13 text-teal hover:underline"
                        >
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove ${s.shortName}`}
                        onClick={() => askRemove(s.id, s.shortName)}
                        className="h-hit rounded-md px-1 text-13 text-muted hover:text-terracotta hover:underline"
                      >
                        Remove
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
        </div>
      )}

      <PasteListDialog
        open={pasteOpen}
        onClose={() => setPasteOpen(false)}
        catalog={catalog}
        onList={onList}
        onAdd={(schools) => setAdded(addSchools(schools.map((s) => s.id)))}
      />
      <SchoolDialog mode={dialog} onClose={() => setDialog(null)} onAdded={() => setAdded(null)} />
      <Dialog
        open={!!confirming}
        onClose={() => setConfirming(null)}
        title={confirming ? `Remove ${confirming.name}?` : ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirming(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (confirming) removeSchool(confirming.id);
                setConfirming(null);
              }}
            >
              Remove
            </Button>
          </>
        }
      >
        <p className="text-14 text-ink">{confirming?.text}</p>
      </Dialog>
    </Page>
  );
}

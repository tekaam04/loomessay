// Written with Claude Code
// "Paste a list instead" (BUILD_GUIDE section 10, Figma "Overlay / Paste a
// school list"): one school per line, "N schools recognized", and every name
// that matched no school listed so the student can fix or search it.
import { useId, useMemo, useState } from 'react';
import { Button, Dialog } from '@/components';
import { parseSchoolList, plural } from '@/lib/schoolSearch';
import type { CatalogSchool } from '@/app/studentStore';

export function PasteListDialog({
  open,
  onClose,
  catalog,
  onList,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  catalog: CatalogSchool[];
  onList: Set<string>;
  /** Called with the recognized schools that aren't on the list yet. */
  onAdd: (schools: CatalogSchool[]) => void;
}) {
  const textId = useId();
  const statusId = useId();
  const [text, setText] = useState('');
  const { recognized, unmatched } = useMemo(() => parseSchoolList(catalog, text), [catalog, text]);
  const fresh = recognized.filter((s) => !onList.has(s.id));
  const already = recognized.length - fresh.length;

  const close = () => {
    setText('');
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Paste your school list"
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button
            disabled={fresh.length === 0}
            onClick={() => {
              onAdd(fresh);
              close();
            }}
          >
            {fresh.length ? `Add ${plural(fresh.length, 'school')}` : 'Add schools'}
          </Button>
        </>
      }
    >
      <label htmlFor={textId} className="sr-only">
        Schools, one per line
      </label>
      <textarea
        id={textId}
        data-autofocus
        rows={8}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={'One school per line, like\nDuke\nRice\nUniversity of Pennsylvania'}
        aria-describedby={statusId}
        className="w-full resize-y rounded-lg border-2 border-teal bg-paper px-3 py-2.5 text-14 text-ink outline-none placeholder:text-muted"
      />
      <div id={statusId} aria-live="polite" className="mt-3 flex flex-col gap-2">
        {recognized.length > 0 && (
          <p className="rounded-lg bg-green-fill px-3 py-2 text-13 font-semibold text-green-text">
            {plural(recognized.length, 'school')} recognized
            {already > 0 && `, ${already} already on your list`}
          </p>
        )}
        {unmatched.length > 0 && (
          <div className="rounded-lg bg-marigold-tint px-3 py-2 text-13 text-marigold-text">
            <p className="font-semibold">Not recognized ({unmatched.length}):</p>
            <ul className="mt-1 list-disc pl-5">
              {unmatched.map((n, i) => (
                <li key={`${n}-${i}`}>{n}</li>
              ))}
            </ul>
            <p className="mt-1">Check the spelling, or search for them after adding the rest.</p>
          </div>
        )}
      </div>
    </Dialog>
  );
}

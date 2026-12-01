// Written with Claude Code
// School search box (BUILD_GUIDE section 10, Figma "Add schools (typing)").
// Results appear under the box as you type (local search over the loaded
// schools, well under 200 ms); arrow keys move, Enter adds, Esc closes.
// With no match, the results end with Add "{typed text}" yourself.
import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { StatusChip, textFieldClass } from '@/components';
import { cn } from '@/lib/cn';
import { plural, searchSchools } from '@/lib/schoolSearch';
import { formatDeadlineDate } from '@/lib/timezone';
import type { CatalogSchool } from '@/app/studentStore';

export function SchoolSearch({
  catalog,
  onList,
  timeZone,
  placeholder,
  onAdd,
  onAddYourself,
}: {
  catalog: CatalogSchool[];
  /** Ids already on the student's list (shown as "Added"). */
  onList: Set<string>;
  timeZone: string;
  placeholder: string;
  onAdd: (school: CatalogSchool) => void;
  /** No match: open "Can't find your school?" with the typed name. */
  onAddYourself: (name: string) => void;
}) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const results = useMemo(() => searchSchools(catalog, query, 8), [catalog, query]);
  const showList = open && query.trim() !== '';
  // With no match, the only option is the "Add it yourself" row.
  const yourself = results.length === 0;
  const optionCount = yourself ? 1 : results.length;

  const add = (s: CatalogSchool) => {
    if (!onList.has(s.id)) onAdd(s);
    setQuery('');
    setActive(0);
    inputRef.current?.focus();
  };

  const addYourself = () => {
    onAddYourself(query.trim());
    setQuery('');
    setOpen(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') return setOpen(false);
    if (!showList) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % optionCount);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + optionCount) % optionCount);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (yourself) addYourself();
      else add(results[active]!);
    }
  };

  return (
    <div className="relative">
      <label htmlFor={`${listId}-input`} className="sr-only">
        Search schools
      </label>
      <input
        ref={inputRef}
        id={`${listId}-input`}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList ? `${listId}-${active}` : undefined}
        autoComplete="off"
        className={textFieldClass}
        placeholder={placeholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Schools"
          className="absolute top-full right-0 left-0 z-30 mt-1 overflow-hidden rounded-card border border-border bg-white shadow-lg"
        >
          {yourself && (
            <li
              id={`${listId}-0`}
              role="option"
              aria-selected
              onMouseDown={(e) => {
                e.preventDefault();
                addYourself();
              }}
              className="flex min-h-hit cursor-pointer items-center bg-teal-tint px-4 py-2.5 text-14 font-semibold text-teal-dark"
            >
              Add “{query.trim()}” yourself
            </li>
          )}
          {results.map((s, i) => {
            const added = onList.has(s.id);
            return (
              <li
                key={s.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                aria-disabled={added}
                // mousedown: pick before the input's blur closes the list
                onMouseDown={(e) => {
                  e.preventDefault();
                  add(s);
                }}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  'flex min-h-hit cursor-pointer items-center gap-4 px-4 py-2.5',
                  i === active && 'bg-teal-tint',
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-14 font-semibold text-ink">{s.name}</span>
                  <span className="block text-13 text-muted">
                    {s.city && s.state ? `${s.city}, ${s.state}. ` : ''}
                    {s.promptCount
                      ? plural(s.promptCount, 'prompt')
                      : s.needsStudentPrompts
                        ? 'You add its prompts'
                        : 'No supplement'}
                    {s.deadlineAt ? `, due ${formatDeadlineDate(s.deadlineAt, timeZone)}` : ''}
                  </span>
                </span>
                {s.addedBy && <StatusChip tone="teal">Added by you</StatusChip>}
                {added && <span className="text-13 font-semibold text-green-text">Added</span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// Written with Claude Code
// The schools table on Schools and Essays (By school) (Figma "Schools",
// "Essays (by school)"): filter chips, then one row per school with its
// deadline, prompts, essay groups and how many essays are drafted. The first
// 8 rows show; "+ N more schools" shows the rest. Rows open the school page.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconChevronRight } from '@/components';
import { cn } from '@/lib/cn';
import { formatDeadlineDate } from '@/lib/timezone';
import type { SchoolSummary } from '@/features/essays/useEssays';
import { FilterChips } from './FilterChips';
import { LineBar } from './Progress';

const FIRST_ROWS = 8;

type Filter = 'all' | 'first' | 'not-started';

export function SchoolTable({ schools, timeZone }: { schools: SchoolSummary[]; timeZone: string }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [expanded, setExpanded] = useState(false);
  const day = (s: SchoolSummary) => formatDeadlineDate(s.school.deadlineAt, timeZone);
  const firstDay = schools[0] ? day(schools[0]) : null;
  const notStarted = (s: SchoolSummary) => s.progress.drafted === 0;
  const lists: Record<Filter, SchoolSummary[]> = {
    all: schools,
    first: schools.filter((s) => day(s) === firstDay),
    'not-started': schools.filter(notStarted),
  };
  const list = lists[filter];
  const rows = expanded ? list : list.slice(0, FIRST_ROWS);
  const rest = list.slice(rows.length);
  const restDays = [...new Set(rest.map(day))];

  if (schools.length === 0)
    return (
      <p className="rounded-card border border-dashed border-edge bg-white/60 p-6 text-14 text-muted">
        No schools yet.{' '}
        <Link to="/settings/setup/schools" className="font-semibold text-teal hover:underline">
          Add your schools
        </Link>
      </p>
    );

  return (
    <div className="flex flex-col gap-4">
      <FilterChips<Filter>
        label="Show schools"
        value={filter}
        onChange={(f) => {
          setFilter(f);
          setExpanded(false);
        }}
        options={[
          { value: 'all', label: `All (${lists.all.length})` },
          ...(firstDay
            ? [{ value: 'first' as const, label: `Due ${firstDay} (${lists.first.length})` }]
            : []),
          { value: 'not-started', label: `Not started (${lists['not-started'].length})` },
        ]}
      />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-separate border-spacing-y-2 text-14">
          <thead>
            <tr className="text-left text-12 font-semibold text-muted-strong">
              <th scope="col" className="w-[17%] px-5 font-semibold">
                School
              </th>
              <th scope="col" className="w-[13%] font-semibold">
                Deadline
              </th>
              <th scope="col" className="w-[11%] font-semibold">
                Prompts
              </th>
              <th scope="col" className="font-semibold">
                Essay groups
              </th>
              <th scope="col" className="w-[24%] font-semibold">
                Essays
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr
                key={s.school.id}
                className="group/row [&>td]:border-y [&>td]:border-border [&>td]:bg-white [&>td]:py-3 hover:[&>td]:bg-paper"
              >
                <td className="rounded-l-lg border-l px-5 font-semibold">
                  <Link to={`/schools/${s.school.id}`} className="hover:underline">
                    {s.school.shortName}
                  </Link>
                </td>
                <td className="text-muted-strong">Due {day(s)}</td>
                <td className="text-muted-strong">
                  {s.prompts.length} {s.prompts.length === 1 ? 'prompt' : 'prompts'}
                </td>
                <td>
                  <span className="flex flex-wrap gap-1.5">
                    {s.groups.map((g) => (
                      <span
                        key={g.id}
                        className="rounded-xl bg-subtle px-2 py-0.5 text-12 font-semibold text-muted-strong"
                      >
                        {g.name}
                      </span>
                    ))}
                    {s.groups.length === 0 && (
                      <span className="text-12 text-muted">
                        {s.prompts.length ? 'Not grouped' : 'No supplement'}
                      </span>
                    )}
                  </span>
                </td>
                <td className="rounded-r-lg border-r pr-3">
                  <Link
                    to={`/schools/${s.school.id}`}
                    className="flex items-center gap-4"
                    aria-label={`${s.school.shortName}: ${s.progress.drafted} of ${s.progress.total} drafted`}
                  >
                    <span
                      className={cn(
                        'min-w-[92px] text-muted-strong',
                        s.progress.total > 0 &&
                          s.progress.complete === s.progress.total &&
                          'text-green-text',
                      )}
                    >
                      {s.progress.drafted} of {s.progress.total} drafted
                    </span>
                    <LineBar progress={s.progress} />
                    <IconChevronRight size={16} className="ml-auto text-muted-strong" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rest.length > 0 && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="self-start text-14 font-semibold text-teal hover:text-teal-dark hover:underline"
        >
          + {rest.length} more {rest.length === 1 ? 'school' : 'schools'}
          {restDays.length === 1 ? ` due ${restDays[0]}` : ''}
        </button>
      )}
      {list.length === 0 && <p className="text-14 text-muted">No schools here.</p>}
    </div>
  );
}

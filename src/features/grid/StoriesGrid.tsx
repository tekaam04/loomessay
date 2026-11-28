// Written with Claude Code
// Read-only Stories by school grid from mock data (BUILD_GUIDE section 12).
// Drag to column, cell menus and repeat detection come in Step 6.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GroupDot, StoryPicture, storyTintClass } from '@/components';
import { cn } from '@/lib/cn';
import {
  demoGroupStory,
  demoGroups,
  demoOverrides,
  effectiveStoryId,
  groupsForSchool,
  storyById,
  studentSchools,
} from '@/lib/mock';

const FIRST_ROWS = 8;

export function StoriesGrid({
  schoolHref,
  focusSchoolId,
}: {
  schoolHref: (schoolId: string) => string;
  /** School view: fade every other row and the columns this school doesn't ask for. */
  focusSchoolId?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const all = studentSchools();
  const rows = expanded || focusSchoolId ? all : all.slice(0, FIRST_ROWS);
  const focusGroups = focusSchoolId
    ? new Set(groupsForSchool(focusSchoolId).map((g) => g.id))
    : null;

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white">
      <table className="w-full border-collapse text-13">
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky left-0 z-10 min-w-40 bg-white p-3 text-left font-semibold"
            >
              School
            </th>
            {demoGroups.map((g) => {
              const story = storyById(demoGroupStory[g.id]);
              const differs = demoOverrides.filter((o) => o.groupId === g.id).length;
              return (
                <th
                  key={g.id}
                  scope="col"
                  className={cn(
                    'min-w-32 p-3 text-left align-top font-normal',
                    focusGroups && !focusGroups.has(g.id) && 'opacity-30',
                  )}
                >
                  <span className="flex items-center gap-1.5 font-semibold">
                    <GroupDot colorKey={g.colorKey} />
                    {g.name}
                  </span>
                  <span className="mt-1 flex items-center gap-1.5 text-12 text-muted">
                    {!g.needsStory ? (
                      'no story'
                    ) : story ? (
                      <>
                        <StoryPicture pictureKey={story.pictureKey} variant="glyph" />
                        <span className="truncate">{story.title}</span>
                      </>
                    ) : (
                      'drop a story'
                    )}
                  </span>
                  {differs > 0 && (
                    <span className="text-12 text-muted-strong">{differs} school differs</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((s) => {
            const asks = new Set(groupsForSchool(s.id).map((g) => g.id));
            const faded = focusSchoolId && focusSchoolId !== s.id;
            return (
              <tr
                key={s.id}
                className={cn(
                  'border-t border-border hover:bg-paper',
                  faded && 'opacity-30',
                  focusSchoolId === s.id && 'outline-2 outline-ink',
                )}
              >
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-inherit p-3 text-left font-semibold"
                >
                  <Link to={schoolHref(s.id)} className="hover:underline">
                    {s.shortName}
                  </Link>
                </th>
                {demoGroups.map((g) => {
                  if (!asks.has(g.id)) return <td key={g.id} className="p-2" />;
                  if (!g.needsStory)
                    return (
                      <td key={g.id} className="p-2">
                        <span className="flex h-10 items-center justify-center rounded-md bg-subtle text-12 text-muted-strong">
                          short
                        </span>
                      </td>
                    );
                  const story = storyById(effectiveStoryId(s.id, g.id));
                  const own = demoOverrides.some((o) => o.schoolId === s.id && o.groupId === g.id);
                  return (
                    <td key={g.id} className="p-2">
                      {story ? (
                        <span
                          className={cn(
                            'relative flex h-10 items-center justify-center gap-1 rounded-md',
                            story.pictureKey && storyTintClass[story.pictureKey],
                            own && 'outline-2 outline-ink',
                          )}
                          title={story.title}
                        >
                          {[0, 1, 2].map((i) => (
                            <StoryPicture key={i} pictureKey={story.pictureKey} variant="glyph" />
                          ))}
                          <span className="sr-only">{story.title}</span>
                          {own && (
                            <span className="absolute -top-2 right-1 rounded-full bg-ink px-1.5 text-12 text-white">
                              {s.shortName} only
                            </span>
                          )}
                        </span>
                      ) : (
                        <span className="flex h-10 items-center justify-center rounded-md border border-dashed border-edge text-12 text-muted">
                          needs a story
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      {!focusSchoolId && all.length > FIRST_ROWS && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="h-hit w-full border-t border-border text-13 font-semibold text-teal hover:bg-paper hover:underline"
        >
          {expanded ? 'Show fewer schools' : `+ ${all.length - FIRST_ROWS} more schools`}
        </button>
      )}
    </div>
  );
}

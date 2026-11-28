// Written with Claude Code
// Read-only Stories by school grid from mock data (BUILD_GUIDE section 12).
// The fixed Main essay column comes first: a story cell for main essay
// schools, a sand "own app" cell for own-application schools, nothing for
// taken-out schools. Drag to column, cell menus and repeats come in Step 6.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GroupDot, StoryPicture, storyTintClass } from '@/components';
import { cn } from '@/lib/cn';
import {
  MAIN_GROUP_ID,
  demoGroupStory,
  demoGroups,
  demoMainEssay,
  demoOverrides,
  effectiveStoryId,
  essaysForSchool,
  groupsForSchool,
  mainEssayStatus,
  storyById,
  studentSchools,
} from '@/lib/mock';
import type { Story } from '@/lib/types';

const FIRST_ROWS = 8;

/** Filled cell: light story tint with its picture three times; dark outline when school-only. */
function StoryCell({ story, onlyFor }: { story: Story; onlyFor?: string }) {
  return (
    <span
      className={cn(
        'relative flex h-10 items-center justify-center gap-1 rounded-md',
        story.pictureKey && storyTintClass[story.pictureKey],
        onlyFor && 'outline-2 outline-ink',
      )}
      title={story.title}
    >
      {[0, 1, 2].map((i) => (
        <StoryPicture key={i} pictureKey={story.pictureKey} variant="glyph" />
      ))}
      <span className="sr-only">{story.title}</span>
      {onlyFor && (
        <span className="absolute -top-2 right-1 rounded-full bg-ink px-1.5 text-12 text-white">
          {onlyFor} only
        </span>
      )}
    </span>
  );
}

const EmptyCell = () => (
  <span className="flex h-10 items-center justify-center rounded-md border border-dashed border-edge text-12 text-muted">
    needs a story
  </span>
);

const SandCell = ({ children }: { children: string }) => (
  <span className="flex h-10 items-center justify-center rounded-md bg-subtle text-12 text-muted-strong">
    {children}
  </span>
);

function StoryLine({ story, empty }: { story: Story | undefined; empty: string }) {
  return (
    <span className="mt-1 flex items-center gap-1.5 text-12 text-muted">
      {story ? (
        <>
          <StoryPicture pictureKey={story.pictureKey} variant="glyph" />
          <span className="truncate">{story.title}</span>
        </>
      ) : (
        empty
      )}
    </span>
  );
}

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
    ? new Set(essaysForSchool(focusSchoolId).map((g) => g.id))
    : null;
  const mainStory = storyById(demoMainEssay.storyId);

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
            <th
              scope="col"
              className={cn(
                'min-w-32 border-r border-border p-3 text-left align-top font-normal',
                focusGroups && !focusGroups.has(MAIN_GROUP_ID) && 'opacity-30',
              )}
            >
              <span className="flex items-center gap-1.5 font-semibold">
                Main essay
                <span className="rounded-full border border-ink px-1.5 text-12 font-semibold">
                  Fixed
                </span>
              </span>
              <StoryLine story={mainStory} empty="drop a story" />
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
                  <StoryLine story={story} empty={g.needsStory ? 'drop a story' : 'no story'} />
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
            const main = mainEssayStatus(s.id);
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
                <td className="border-r border-border p-2">
                  {main === 'reads' &&
                    (mainStory ? <StoryCell story={mainStory} /> : <EmptyCell />)}
                  {main === 'own' && <SandCell>own app</SandCell>}
                </td>
                {demoGroups.map((g) => {
                  if (!asks.has(g.id)) return <td key={g.id} className="p-2" />;
                  if (!g.needsStory)
                    return (
                      <td key={g.id} className="p-2">
                        <SandCell>short</SandCell>
                      </td>
                    );
                  const story = storyById(effectiveStoryId(s.id, g.id));
                  const own = demoOverrides.some((o) => o.schoolId === s.id && o.groupId === g.id);
                  return (
                    <td key={g.id} className="p-2">
                      {story ? (
                        <StoryCell story={story} onlyFor={own ? s.shortName : undefined} />
                      ) : (
                        <EmptyCell />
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

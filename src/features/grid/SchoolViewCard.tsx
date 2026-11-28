// Written with Claude Code
// "{School} reads N essays": the sides of the student that school sees
// (BUILD_GUIDE section 14). Tag rows with one dot per essay the school reads.
import { Card, StatusChip } from '@/components';
import { cn } from '@/lib/cn';
import type { School } from '@/lib/types';
import { demoStories, effectiveStoryId, groupsForSchool, storyById } from '@/lib/mock';

export function SchoolViewCard({ school }: { school: School }) {
  const essays = groupsForSchool(school.id).filter((g) => g.needsStory);
  const heard = essays.map((g) => storyById(effectiveStoryId(school.id, g.id)));
  const tags = [...new Set(demoStories.flatMap((s) => s.tags))];

  return (
    <Card className="max-w-xl">
      <h2 className="mb-4 font-serif text-title-sm font-semibold">
        {school.shortName} reads {essays.length} {essays.length === 1 ? 'essay' : 'essays'}
      </h2>
      <ul className="flex flex-col gap-2">
        {tags.map((tag) => {
          const shown = heard.map((s) => !!s?.tags.includes(tag));
          const names = heard.filter((s, i) => s && shown[i]).map((s) => s!.title);
          const hint = demoStories.find((s) => s.tags.includes(tag) && !heard.includes(s));
          return (
            <li key={tag} className="flex items-center gap-3 text-13">
              <span className="w-24 font-semibold">{tag}</span>
              <span
                className="flex gap-1"
                aria-label={`${shown.filter(Boolean).length} of ${essays.length} essays`}
              >
                {shown.map((on, i) => (
                  <span
                    key={i}
                    className={cn('size-2.5 rounded-full border border-teal', on && 'bg-teal')}
                  />
                ))}
              </span>
              {names.length > 0 ? (
                <span className="text-muted">{[...new Set(names)].join(', ')}</span>
              ) : (
                <>
                  <StatusChip tone="marigold">Not shown</StatusChip>
                  {hint && (
                    <span className="text-muted">
                      {hint.title} could show {tag.toLowerCase()} here
                    </span>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

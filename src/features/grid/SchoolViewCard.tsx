// Written with Claude Code
// "{School} reads N essays": the sides of the student that school sees
// (BUILD_GUIDE section 14). Tag rows with one dot per essay the school reads.
// N includes the main essay for main essay schools; its story is named
// "main essay" in the list ("Shop ledger, main essay").
import { Card, StatusChip } from '@/components';
import { cn } from '@/lib/cn';
import type { School } from '@/lib/types';
import {
  MAIN_GROUP_ID,
  demoStories,
  effectiveStoryId,
  essaysForSchool,
  storyById,
} from '@/lib/mock';

export function SchoolViewCard({ school }: { school: School }) {
  const essays = essaysForSchool(school.id).filter((g) => g.needsStory);
  const heard = essays.map((g) => ({
    story: storyById(effectiveStoryId(school.id, g.id)),
    isMain: g.id === MAIN_GROUP_ID,
  }));
  const heardStories = heard.map((h) => h.story);
  const tags = [...new Set(demoStories.flatMap((s) => s.tags))];

  return (
    <Card className="max-w-xl">
      <h2 className="mb-4 font-serif text-title-sm font-semibold">
        {school.shortName} reads {essays.length} {essays.length === 1 ? 'essay' : 'essays'}
      </h2>
      <ul className="flex flex-col gap-2">
        {tags.map((tag) => {
          const shown = heard.map((h) => !!h.story?.tags.includes(tag));
          const names = heard
            .filter((_, i) => shown[i])
            .map((h) => (h.isMain ? 'main essay' : h.story!.title));
          const hint = demoStories.find((s) => s.tags.includes(tag) && !heardStories.includes(s));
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

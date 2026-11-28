// Written with Claude Code
import { IconPlus, StoryPicture } from '@/components';
import { demoGroupStory, demoMainEssay, demoOverrides, demoStories } from '@/lib/mock';
import type { Story } from '@/lib/types';

/** "Main essay: tags", "Full essay: tags", "Idea: tags" or "Not used yet" (no middle dots). */
function storyLine(s: Story, used: boolean) {
  if (s.id === demoMainEssay.storyId) return `Main essay: ${s.tags.join(', ')}`;
  if (!used) return 'Not used yet';
  return `${s.kind === 'essay' ? 'Full essay' : 'Idea'}: ${s.tags.join(', ')}`;
}

export function StoriesList() {
  const used = new Set([...Object.values(demoGroupStory), ...demoOverrides.map((o) => o.storyId)]);
  return (
    <section aria-label="Stories" className="flex flex-col gap-2">
      <h2 className="mb-1 font-semibold">Stories</h2>
      {demoStories.length === 0 && <p className="text-13 text-muted">No stories yet.</p>}
      {demoStories.map((s) => (
        <div
          key={s.id}
          className="flex items-center gap-3 rounded-xl border border-border bg-white p-3"
        >
          <StoryPicture pictureKey={s.pictureKey} pictureUrl={s.pictureUrl} />
          <div className="min-w-0">
            <p className="truncate font-semibold">{s.title}</p>
            <p className="truncate text-12 text-muted">{storyLine(s, used.has(s.id))}</p>
          </div>
        </div>
      ))}
      <button
        type="button"
        className="flex min-h-hit items-center gap-2 rounded-xl border border-dashed border-edge px-3 font-semibold text-teal hover:bg-white"
      >
        <IconPlus size={16} /> Add a story
      </button>
    </section>
  );
}

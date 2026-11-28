// Written with Claude Code
import { Plus } from 'lucide-react';
import { StoryPicture } from '@/components';
import { demoGroupStory, demoOverrides, demoStories } from '@/lib/mock';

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
            <p className="truncate text-12 text-muted">
              {used.has(s.id)
                ? `${s.kind === 'essay' ? 'Full essay' : 'Idea'} · ${s.tags.join(', ')}`
                : 'Not used yet'}
            </p>
          </div>
        </div>
      ))}
      <button
        type="button"
        className="flex min-h-hit items-center gap-2 rounded-xl border border-dashed border-edge px-3 font-semibold text-teal hover:bg-white"
      >
        <Plus size={16} aria-hidden="true" /> Add a story
      </button>
    </section>
  );
}

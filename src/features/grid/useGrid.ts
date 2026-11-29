// Written with Claude Code
// The Stories by school grid, derived from the student store with lib/repeats.
// Recomputed only when one of its inputs changes.
import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { gridInputOf, listSchools, useStudentStore } from '@/app/studentStore';
import { buildGrid } from '@/lib/repeats';

export function useGrid() {
  const s = useStudentStore(
    useShallow((st) => ({
      catalog: st.catalog,
      list: st.list,
      groups: st.groups,
      prompts: st.prompts,
      placements: st.placements,
      mainEssay: st.mainEssay,
      groupStory: st.groupStory,
      overrides: st.overrides,
      stories: st.stories,
    })),
  );
  const schools = useMemo(() => listSchools(s), [s.catalog, s.list]); // eslint-disable-line react-hooks/exhaustive-deps
  const grid = useMemo(
    () => buildGrid(gridInputOf({ ...s, loadedFor: null, loadError: false })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s.catalog, s.list, s.groups, s.prompts, s.placements, s.mainEssay, s.groupStory, s.overrides],
  );
  const storyById = useMemo(() => new Map(s.stories.map((x) => [x.id, x])), [s.stories]);
  return { grid, schools, stories: s.stories, storyById };
}

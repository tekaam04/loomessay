// Written with Claude Code
// Essay data for the Essays page, the pop-ups, the editor and Home, built from
// the student store with lib/essayVersions. Recomputed only when inputs change.
import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { listSchools, useStudentStore } from '@/app/studentStore';
import { useUserStore } from '@/app/userStore';
import { mainEssaySchools, notReadingMainEssay, type NotReadingReason } from '@/lib/mainEssay';
import { MAIN_ESSAY_WORD_LIMIT } from '@/lib/commonApp';
import {
  groupEssays,
  groupStatus,
  mainEssayTab,
  versionTabs,
  type EssayInput,
  type EssayStatus,
  type GroupEssay,
  type VersionTab,
} from '@/lib/essayVersions';
import { schoolsByGroup } from '@/lib/repeats';
import type { EssayGroup } from '@/lib/types';
import type { CatalogSchool } from '@/app/studentStore';

export interface GroupSummary {
  group: EssayGroup;
  essays: GroupEssay[];
  tabs: VersionTab[];
  status: EssayStatus;
  storyId: string | null;
  schoolIds: string[];
}

export interface MainSummary {
  tabs: VersionTab[];
  status: EssayStatus;
  storyId: string | null;
  limit: number;
  commonAppPrompt: number | null;
  readers: CatalogSchool[];
  notReading: { school: CatalogSchool; reason: NotReadingReason }[];
}

export function useEssays() {
  const s = useStudentStore(
    useShallow((st) => ({
      catalog: st.catalog,
      list: st.list,
      groups: st.groups,
      prompts: st.prompts,
      placements: st.placements,
      overrides: st.overrides,
      groupStory: st.groupStory,
      mainEssay: st.mainEssay,
      drafts: st.drafts,
      stories: st.stories,
    })),
  );
  const profile = useUserStore((u) => u.profile);
  const timeZone = profile?.timeZone ?? 'America/New_York';
  const city = profile?.city ?? null;

  return useMemo(() => {
    const schools = listSchools(s);
    const input: EssayInput = {
      schools,
      prompts: s.prompts,
      placements: s.placements,
      overrides: s.overrides,
      drafts: s.drafts,
    };
    const bySchool = schoolsByGroup(s);
    const groups: GroupSummary[] = [...s.groups]
      .sort((a, b) => a.position - b.position)
      .filter((g) => bySchool.has(g.id))
      .map((group) => {
        const tabs = versionTabs(input, group.id);
        const essays = groupEssays(input, group.id);
        return {
          group,
          essays,
          tabs,
          status: groupStatus(input, group.id, tabs),
          storyId: s.groupStory[group.id] ?? null,
          schoolIds: [...new Set(essays.map((e) => e.school.id))],
        };
      });

    const readers = mainEssaySchools(schools, s.list);
    const limit = s.mainEssay?.wordLimit ?? MAIN_ESSAY_WORD_LIMIT;
    const mainTabs = [
      mainEssayTab(
        limit,
        readers.map((r) => r.id),
      ),
    ];
    const main: MainSummary = {
      tabs: mainTabs,
      status: groupStatus(input, null, mainTabs),
      storyId: s.mainEssay?.storyId ?? null,
      limit,
      commonAppPrompt: s.mainEssay?.commonAppPrompt ?? null,
      readers,
      notReading: notReadingMainEssay(schools, s.list),
    };

    const storyById = new Map(s.stories.map((x) => [x.id, x]));
    return { input, schools, groups, main, storyById, timeZone, city, overrides: s.overrides };
  }, [s, timeZone, city]);
}

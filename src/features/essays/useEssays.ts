// Written with Claude Code
// Essay data for the Essays page, the pop-ups, the editor and Home, built from
// the student store with lib/essayVersions. Recomputed only when inputs change.
import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { listSchools, promptsOf, useStudentStore, type VisiblePrompt } from '@/app/studentStore';
import { pickWriteNext, progressOf, type SchoolProgress } from '@/lib/home';
import { formatDeadlineDate } from '@/lib/timezone';
import { useUserStore } from '@/app/userStore';
import { mainEssaySchools, notReadingMainEssay, type NotReadingReason } from '@/lib/mainEssay';
import { MAIN_ESSAY_WORD_LIMIT } from '@/lib/commonApp';
import {
  groupEssays,
  groupStatus,
  mainEssayTab,
  promptStatus as statusOfPrompt,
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
  /** Each essay's status (its version, or its own short answer). */
  promptStatus: Map<string, EssayStatus>;
  /** Soonest deadline among its schools, and how many schools share that day. */
  firstDeadline: string | null;
  dueFirst: number;
}

export interface SchoolSummary {
  school: CatalogSchool;
  /** The school's prompts with their group (null = not grouped) and status. */
  prompts: { prompt: VisiblePrompt; group: EssayGroup | null; status: EssayStatus }[];
  groups: EssayGroup[];
  progress: SchoolProgress;
  readsMain: boolean;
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
        const promptStatus = new Map(
          essays.map((e) => [e.promptId, statusOfPrompt(input, s.groups, e.promptId)]),
        );
        const firstDay = essays[0] && formatDeadlineDate(essays[0].school.deadlineAt, timeZone);
        const statuses = [...promptStatus.values()];
        return {
          group,
          essays,
          tabs,
          // Short answers have no shared draft: their status comes from each answer.
          status: group.needsStory
            ? groupStatus(input, group.id, tabs)
            : statuses.length && statuses.every((x) => x === 'complete')
              ? 'complete'
              : statuses.some((x) => x !== 'not-started')
                ? 'drafting'
                : 'not-started',
          storyId: s.groupStory[group.id] ?? null,
          schoolIds: [...new Set(essays.map((e) => e.school.id))],
          promptStatus,
          firstDeadline: essays[0]?.school.deadlineAt ?? null,
          dueFirst: new Set(
            essays
              .filter((e) => formatDeadlineDate(e.school.deadlineAt, timeZone) === firstDay)
              .map((e) => e.school.id),
          ).size,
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

    const groupById = new Map(s.groups.map((g) => [g.id, g]));
    const readerIds = new Set(readers.map((r) => r.id));
    const schoolSummaries: SchoolSummary[] = schools.map((school) => {
      const prompts = promptsOf(s.prompts, school.id).map((prompt) => {
        const groupId = s.placements.find((p) => p.promptId === prompt.id)?.groupId ?? null;
        return {
          prompt,
          group: (groupId && groupById.get(groupId)) || null,
          status: statusOfPrompt(input, s.groups, prompt.id),
        };
      });
      const groups = [
        ...new Map(prompts.flatMap((p) => (p.group ? [[p.group.id, p.group]] : []))).values(),
      ].sort((a, b) => a.position - b.position);
      return {
        school,
        prompts,
        groups,
        progress: progressOf(prompts.map((p) => p.status)),
        readsMain: readerIds.has(school.id),
      };
    });

    const writeNext = pickWriteNext(
      groups.filter((g) => g.group.needsStory).map((g) => ({ ...g, position: g.group.position })),
    );

    const storyById = new Map(s.stories.map((x) => [x.id, x]));
    return {
      input,
      schools,
      groups,
      main,
      schoolSummaries,
      writeNext,
      storyById,
      timeZone,
      city,
      overrides: s.overrides,
    };
  }, [s, timeZone, city]);
}

// Written with Claude Code
// The data both Prompt groups views read: the student's schools (deadline
// order), their groups, and every prompt of those schools with its placement
// and card text. Built from lib/promptCounts, so the pill, the bottom bar and
// each school's count agree.
import { useMemo } from 'react';
import {
  listSchools,
  useStudentStore,
  type CatalogSchool,
  type Placement,
  type VisiblePrompt,
} from '@/app/studentStore';
import { promptsOnList } from '@/lib/promptCounts';
import { promptOpenItems, type PromptOpenItems } from '@/lib/openItems';
import type { EssayGroup } from '@/lib/types';
import type { CardPrompt } from './PromptCard';

export interface PromptGroupsData {
  schools: CatalogSchool[];
  groups: EssayGroup[];
  /**
   * One placement per prompt of the student's schools, in list order (a prompt
   * with no row yet shows as Not grouped). Every count on the page comes from
   * this list (lib/promptCounts).
   */
  placements: Placement[];
  cards: Map<string, CardPrompt>;
  /** The prompts of each school on the list, seed and student-added alike. */
  promptsBySchool: Map<string, VisiblePrompt[]>;
  /** Not grouped / in 2 groups counts (lib/openItems). */
  open: PromptOpenItems;
}

export function usePromptGroups(): PromptGroupsData {
  const catalog = useStudentStore((s) => s.catalog);
  const list = useStudentStore((s) => s.list);
  const prompts = useStudentStore((s) => s.prompts);
  const allPlacements = useStudentStore((s) => s.placements);
  const storeGroups = useStudentStore((s) => s.groups);

  return useMemo(() => {
    const schools = listSchools({ catalog, list });
    const schoolById = new Map(schools.map((s) => [s.id, s]));
    const listed = promptsOnList(
      schools.map((s) => s.id),
      prompts,
      allPlacements,
    );
    const placements = listed.map((x) => x.placement);
    const cards = new Map<string, CardPrompt>();
    const promptsBySchool = new Map<string, VisiblePrompt[]>(schools.map((s) => [s.id, []]));
    for (const { prompt: p, placement: pl } of listed) {
      promptsBySchool.get(p.schoolId)!.push(p);
      cards.set(p.id, {
        id: p.id,
        schoolName: schoolById.get(p.schoolId)?.shortName ?? '',
        wordLimit: p.wordLimit,
        text: p.text,
        inTwo: !!(pl.groupId && pl.secondGroupId),
      });
    }
    const groups = [...storeGroups].sort((a, b) => a.position - b.position);
    return {
      schools,
      groups,
      placements,
      cards,
      promptsBySchool,
      open: promptOpenItems(placements),
    };
  }, [catalog, list, prompts, allPlacements, storeGroups]);
}

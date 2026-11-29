// Written with Claude Code
// The data both Prompt groups views read: the student's schools (deadline
// order), their groups, and the placements of prompts whose school is on the
// list, with the card text for each.
import { useMemo } from 'react';
import {
  listSchools,
  useStudentStore,
  type CatalogSchool,
  type Placement,
} from '@/app/studentStore';
import { promptOpenItems, type PromptOpenItems } from '@/lib/openItems';
import type { EssayGroup } from '@/lib/types';
import type { CardPrompt } from './PromptCard';

export interface PromptGroupsData {
  schools: CatalogSchool[];
  groups: EssayGroup[];
  /** Placements of prompts on the list, in school deadline order. */
  placements: Placement[];
  cards: Map<string, CardPrompt>;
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
    const order = new Map(schools.map((s, i) => [s.id, i]));
    const promptById = new Map(prompts.map((p) => [p.id, p]));
    const schoolById = new Map(schools.map((s) => [s.id, s]));
    const placements = allPlacements
      .filter((pl) => order.has(promptById.get(pl.promptId)?.schoolId ?? ''))
      .sort(
        (a, b) =>
          order.get(promptById.get(a.promptId)!.schoolId)! -
          order.get(promptById.get(b.promptId)!.schoolId)!,
      );
    const cards = new Map<string, CardPrompt>();
    for (const pl of placements) {
      const p = promptById.get(pl.promptId)!;
      cards.set(p.id, {
        id: p.id,
        schoolName: schoolById.get(p.schoolId)?.shortName ?? '',
        wordLimit: p.wordLimit,
        text: p.text,
        inTwo: !!(pl.groupId && pl.secondGroupId),
      });
    }
    const groups = [...storeGroups].sort((a, b) => a.position - b.position);
    return { schools, groups, placements, cards, open: promptOpenItems(placements) };
  }, [catalog, list, prompts, allPlacements, storeGroups]);
}

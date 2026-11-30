// Written with Claude Code
// The signed-in student's setup data from Supabase (BUILD_GUIDE section 7):
// the schools they can see (seed schools plus the ones they added), every
// prompt they can see (seed plus their own), their student_schools list,
// placements, groups, main_essay row, stories and essay drafts. Row level security decides
// what "can see" means, so nothing here filters by owner. Writes are
// optimistic where they can be: the store changes at once and the row saves in
// the background; a failed save shows a toast with Retry (persist). Stories by
// school, Essays and the editor read from here too.
import { useEffect } from 'react';
import { create } from 'zustand';
import { toast } from '@/components/toastStore';
import { promptChanges, promptRows, schoolRow, type AddedSchoolDraft } from '@/lib/addedSchools';
import { MAIN_ESSAY_WORD_LIMIT } from '@/lib/commonApp';
import { placementChanges, type PromptRef } from '@/lib/placements';
import { splitPlacements } from '@/lib/schoolRemoval';
import { notGrouped, promptCountBySchool, promptsOnList } from '@/lib/promptCounts';
import {
  applyMove,
  defaultGroups,
  moveToast,
  newGroupName,
  nextGroupColor,
  nextGroupPosition,
  presortChanges,
  sameSpot,
  type MoveTarget,
} from '@/lib/promptGroups';
import { sortByDeadline } from '@/lib/schoolSearch';
import { isRound, roundDeadline, withRegular, type Round, type RoundDeadlines } from '@/lib/rounds';
import { uploadStoryPicture } from '@/lib/storage';
import { buildGrid, fixedMessage, MAIN_COLUMN_ID, type GridInput } from '@/lib/repeats';
import { storyUses } from '@/lib/stories';
import { rememberPictureSrc } from '@/components/useStoryPictureSrc';
import { supabase } from '@/lib/supabase';
import type {
  EssayDraft,
  EssayGroup,
  MainEssay,
  School,
  SchoolStoryOverride,
  Story,
  StudentSchool,
} from '@/lib/types';
import type { GroupColorKey, PictureKey } from '@/styles/tokens';
import { persist, useUserStore } from './userStore';

/** A school the student can see, with how many prompts they can see for it. */
export interface CatalogSchool extends School {
  promptCount: number;
}

/** A prompt the student can see: a seed prompt, or one they added (addedBy set). */
export interface VisiblePrompt {
  id: string;
  schoolId: string;
  text: string;
  wordLimit: number;
  addedBy: string | null;
}

export interface Placement {
  promptId: string;
  groupId: string | null;
  secondGroupId: string | null;
}

export interface StudentData {
  /** The user these rows belong to; null until loaded. */
  loadedFor: string | null;
  loadError: boolean;
  catalog: CatalogSchool[];
  list: StudentSchool[];
  prompts: VisiblePrompt[];
  /** Placements of prompts of schools on the list. */
  placements: Placement[];
  /**
   * Placements of schools the student removed, kept (and still saved) so adding
   * the school back restores its groups. Never shown.
   */
  parkedPlacements: Placement[];
  /**
   * Where the last "Pre-sort for me" found the cards it moved, so "Undo
   * pre-sort" can put them all back. Cleared once the student moves a card.
   */
  presortBefore: Placement[] | null;
  groups: EssayGroup[];
  mainEssay: MainEssay | null;
  stories: Story[];
  /** group_story: group id -> the story every school in that group hears (null = none yet). */
  groupStory: Record<string, string | null>;
  /** school_story_override rows: one school hears a different story in a group. */
  overrides: SchoolStoryOverride[];
  /** essay_drafts rows: one per (group, version); groupId null = the main essay. */
  drafts: Draft[];
}

/** An essay_drafts row as the app keeps it. */
export type Draft = Omit<EssayDraft, 'id'>;

/** Fields of a draft that the editor changes. */
export type DraftPatch = Partial<Pick<Draft, 'body' | 'googleDocUrl' | 'complete'>>;

export type StoryInput = Pick<
  Story,
  'title' | 'kind' | 'body' | 'idea' | 'tags' | 'pictureKey' | 'pictureUrl' | 'pictureTint'
>;

interface StudentActions {
  load: (userId: string) => Promise<void>;
  /** Adds schools not already on the list; returns how many were new. */
  addSchools: (schoolIds: string[]) => number;
  /** Takes a school off the list, with Undo. Its prompts, placements and drafts stay saved. */
  removeSchool: (schoolId: string) => void;
  /** "Can't find your school?": saves the school and its prompts and adds it to the list. Resolves its id. */
  saveAddedSchool: (draft: AddedSchoolDraft) => Promise<string | null>;
  /**
   * Saves the dialog for a school already on the list: for a school the student
   * added, its name, deadline, application and prompts; for a seed school
   * (needs_student_prompts), only the student's own prompts or "No supplement".
   */
  saveSchoolPrompts: (schoolId: string, draft: AddedSchoolDraft) => Promise<boolean>;
  setInMainEssay: (schoolId: string, on: boolean) => void;
  /** The round the student applies in for one school; clears any date they typed. */
  setRound: (schoolId: string, round: Round) => void;
  /** The date the student typed for a round with no date (null clears it). */
  setOwnDeadline: (schoolId: string, deadlineAt: string | null) => void;
  setCommonAppPrompt: (prompt: number | null) => void;
  /** Saves the main essay story (new row, or updates the current one). Resolves false on failure. */
  saveMainStory: (input: StoryInput) => Promise<boolean>;
  /** Add a story panel: creates a story, or updates `storyId`. Resolves the story id or null. */
  saveStory: (input: StoryInput, storyId?: string) => Promise<string | null>;
  /** Uploads a jpg/png to story-pictures/{userId}/ and resolves its path (null on failure). */
  uploadPicture: (file: File) => Promise<string | null>;
  /** Deletes a story; clears it from the main essay, groups and overrides, with Undo. */
  deleteStory: (storyId: string) => void;
  /**
   * Drop on a grid column: sets the group's story (or the main essay story);
   * null is "Remove from column". With Undo.
   */
  setColumnStory: (columnId: string, storyId: string | null) => void;
  /**
   * Cell menu: a story for that school only (never the column); null is
   * "No story". Picking the column's story removes the override. With Undo.
   */
  setSchoolStory: (groupId: string, schoolId: string, storyId: string | null) => void;
  /** Prompt groups: creates the six starting boxes if the student has none yet. */
  ensureGroups: () => Promise<void>;
  /** Moves one card (drag or ⋮ menu), saves it and shows the Undo toast. */
  movePrompt: (promptId: string, target: MoveTarget) => void;
  /** "Pre-sort for me": the keyword rule on every ungrouped prompt; returns how many moved. */
  presortAll: () => number;
  /** "Undo pre-sort": every card the last pre-sort moved goes back where it was. */
  undoPresort: () => void;
  /** "+ New group": adds a box at the end and returns its id. */
  createGroup: (name?: string) => string | null;
  renameGroup: (groupId: string, name: string) => void;
  /** "{School}'s own essay": saves a student prompt and drops it in Not grouped. */
  addOwnEssay: (schoolId: string, text: string, wordLimit: number) => Promise<boolean>;
  /** Copies the list's prompts into prompt_placements; returns the counts shown on Finding. */
  findPrompts: () => Promise<{ schools: number; prompts: number }>;
  /**
   * Saves one or more drafts (creating rows as needed). The store changes at
   * once; resolves false if the save failed (a toast with Retry shows).
   */
  saveDrafts: (
    changes: { groupId: string | null; versionKey: string; patch: DraftPatch }[],
  ) => Promise<boolean>;
  clear: () => void;
}

const empty: StudentData = {
  loadedFor: null,
  loadError: false,
  catalog: [],
  list: [],
  prompts: [],
  placements: [],
  parkedPlacements: [],
  presortBefore: null,
  groups: [],
  mainEssay: null,
  stories: [],
  groupStory: {},
  overrides: [],
  drafts: [],
};

type Row = Record<string, unknown>;

const toSchool = (r: Row): CatalogSchool => ({
  id: r.id as string,
  name: r.name as string,
  shortName: r.short_name as string,
  aliases: (r.aliases as string[]) ?? [],
  city: (r.city as string) ?? '',
  state: (r.state as string) ?? '',
  application: r.application as School['application'],
  deadlineAt: r.deadline_at ? new Date(r.deadline_at as string).toISOString() : null,
  addedBy: (r.added_by as string | null) ?? null,
  needsStudentPrompts: (r.needs_student_prompts as boolean) ?? false,
  promptCount: 0,
});

const toPrompt = (r: Row): VisiblePrompt => ({
  id: r.id as string,
  schoolId: r.school_id as string,
  text: r.text as string,
  wordLimit: r.word_limit as number,
  addedBy: (r.added_by as string | null) ?? null,
});

const toGroup = (g: Row): EssayGroup => ({
  id: g.id as string,
  name: g.name as string,
  colorKey: g.color_key as GroupColorKey,
  needsStory: (g.needs_story as boolean) ?? true,
  position: g.position as number,
});

const toStory = (r: Row): Story => ({
  id: r.id as string,
  title: r.title as string,
  kind: r.kind as Story['kind'],
  body: (r.body as string | null) ?? '',
  idea: (r.idea as string | null) ?? '',
  tags: (r.tags as string[]) ?? [],
  pictureKey: (r.picture_key as PictureKey | null) ?? null,
  pictureUrl: (r.picture_url as string | null) ?? null,
  pictureTint: (r.picture_tint as PictureKey | null) ?? null,
});

const toDraft = (r: Row): Draft => ({
  groupId: (r.group_id as string | null) ?? null,
  versionKey: r.version_key as string,
  body: (r.body as string | null) ?? '',
  googleDocUrl: (r.google_doc_url as string | null) ?? null,
  complete: (r.complete as boolean) ?? false,
});

const storyRow = (userId: string, input: StoryInput) => ({
  user_id: userId,
  title: input.title.trim(),
  kind: input.kind,
  body: input.body,
  idea: input.idea,
  tags: input.tags,
  picture_key: input.pictureKey,
  picture_url: input.pictureUrl,
  picture_tint: input.pictureTint ?? null,
});

/** Every school's promptCount from the prompts the student can see, soonest deadline first. */
export const withCounts = (catalog: CatalogSchool[], prompts: VisiblePrompt[]): CatalogSchool[] => {
  const n = promptCountBySchool(prompts);
  return sortByDeadline(catalog.map((s) => ({ ...s, promptCount: n.get(s.id) ?? 0 })));
};

/**
 * Every row of a select, 1,000 at a time (Supabase returns at most 1,000 rows
 * per request; the schools table has about 1,900). `page(from, to)` must order
 * by a unique column so pages never overlap.
 */
export async function selectAll<T>(
  page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>,
  size = 1000,
): Promise<{ data: T[]; error: unknown }> {
  const data: T[] = [];
  for (let from = 0; ; from += size) {
    const res = await page(from, from + size - 1);
    if (res.error) return { data, error: res.error };
    data.push(...(res.data ?? []));
    if ((res.data ?? []).length < size) return { data, error: null };
  }
}

/** school_deadlines rows → school id → round → ISO date. */
const deadlinesBySchool = (rows: Row[]) => {
  const out = new Map<string, RoundDeadlines>();
  for (const r of rows) {
    if (!isRound(r.round)) continue;
    const id = r.school_id as string;
    out.set(id, { ...out.get(id), [r.round]: new Date(r.deadline_at as string).toISOString() });
  }
  return out;
};

/** Throws a Supabase error so one catch can toast it. */
function must<T>(res: { data: T; error: unknown }): T {
  if (res.error) throw res.error;
  return res.data;
}

export const useStudentStore = create<StudentData & StudentActions>()((set, get) => {
  const uid = () => get().loadedFor;

  const saveMainEssay = (patch: Row) => {
    const userId = uid();
    if (!userId) return;
    persist('main essay', () =>
      supabase.from('main_essay').upsert({ user_id: userId, ...patch }, { onConflict: 'user_id' }),
    );
  };

  /** After prompts change past Finding, keep prompt_placements in step (new prompts land in Not grouped). */
  const syncPlacements = () => {
    const { setupStep, setupDone } = useUserStore.getState();
    if (setupStep < 3 && !setupDone) return;
    get()
      .findPrompts()
      .catch((e: unknown) => {
        console.error('Updating your prompts failed', e);
        toast("Couldn't update Prompt groups.", {
          action: { label: 'Retry', onClick: syncPlacements },
        });
      });
  };

  /** Shows the placements of schools on the list and parks the rest (after the list changes). */
  const unpark = () => {
    const { active, parked } = splitPlacements(
      [...get().placements, ...get().parkedPlacements],
      get().prompts,
      get().list.map((x) => x.schoolId),
    );
    set({ placements: active, parkedPlacements: parked });
  };

  const setPrompts = (prompts: VisiblePrompt[]) =>
    set({ prompts, catalog: withCounts(get().catalog, prompts) });

  let ensuring = false;

  /** "Fixed. Penn now hears two different stories." when a change cleared a repeat. */
  const fixedAfter = (before: GridInput) =>
    fixedMessage(
      buildGrid(before),
      buildGrid(gridInputOf(get())),
      (id) => get().catalog.find((s) => s.id === id)?.shortName ?? 'That school',
    );

  const placementRow = (userId: string, p: Placement) => ({
    user_id: userId,
    prompt_id: p.promptId,
    group_id: p.groupId,
    second_group_id: p.secondGroupId,
  });

  /** Swaps in changed placements and saves them. */
  const applyPlacements = (rows: Placement[]) => {
    const userId = uid();
    if (!userId || rows.length === 0) return;
    const byId = new Map(rows.map((r) => [r.promptId, r]));
    const current = get().placements;
    const have = new Set(current.map((p) => p.promptId));
    // A prompt with no row yet (still Not grouped) gets one.
    set({
      placements: [
        ...current.map((p) => byId.get(p.promptId) ?? p),
        ...rows.filter((r) => !have.has(r.promptId)),
      ],
    });
    persist('prompt groups', () =>
      supabase.from('prompt_placements').upsert(
        rows.map((r) => placementRow(userId, r)),
        { onConflict: 'user_id,prompt_id' },
      ),
    );
  };

  /** Swaps in changed placements, saves them, and offers Undo back to `before`. */
  const savePlacements = (changed: Placement[], before: Placement[], message: string) => {
    if (!uid() || changed.length === 0) return;
    applyPlacements(changed);
    toast(message, { onUndo: () => applyPlacements(before) });
  };

  return {
    ...empty,

    load: async (userId) => {
      const [
        schools,
        prompts,
        list,
        placements,
        groups,
        main,
        stories,
        groupStory,
        overrides,
        drafts,
        deadlines,
      ] = await Promise.all([
        selectAll<Row>((from, to) =>
          supabase
            .from('schools')
            .select(
              'id, name, short_name, aliases, city, state, application, deadline_at, added_by, needs_student_prompts',
            )
            .order('id')
            .range(from, to),
        ),
        supabase.from('school_prompts').select('id, school_id, text, word_limit, added_by'),
        supabase
          .from('student_schools')
          .select('school_id, in_main_essay, no_supplement, round, custom_deadline_at')
          .eq('user_id', userId),
        supabase
          .from('prompt_placements')
          .select('prompt_id, group_id, second_group_id')
          .eq('user_id', userId),
        supabase
          .from('essay_groups')
          .select('id, name, color_key, needs_story, position')
          .eq('user_id', userId)
          .order('position'),
        supabase
          .from('main_essay')
          .select('common_app_prompt, word_limit, story_id')
          .eq('user_id', userId)
          .maybeSingle(),
        supabase.from('stories').select('*').eq('user_id', userId).order('created_at'),
        // RLS limits group_story to the student's own groups.
        supabase.from('group_story').select('group_id, story_id'),
        supabase
          .from('school_story_override')
          .select('group_id, school_id, story_id')
          .eq('user_id', userId),
        supabase
          .from('essay_drafts')
          .select('group_id, version_key, body, google_doc_url, complete')
          .eq('user_id', userId),
        selectAll<Row>((from, to) =>
          supabase
            .from('school_deadlines')
            .select('school_id, round, deadline_at')
            .order('school_id')
            .order('round')
            .range(from, to),
        ),
      ]);
      const error =
        schools.error ??
        prompts.error ??
        list.error ??
        placements.error ??
        groups.error ??
        main.error ??
        stories.error ??
        groupStory.error ??
        overrides.error ??
        drafts.error ??
        deadlines.error;
      if (error) {
        console.error('Loading your schools failed', error);
        set({ loadError: true });
        toast("Couldn't load your schools.", {
          action: { label: 'Retry', onClick: () => void get().load(userId) },
        });
        return;
      }
      const visible = (prompts.data ?? []).map(toPrompt);
      const rounds = deadlinesBySchool(deadlines.data);
      set({
        loadedFor: userId,
        presortBefore: null,
        loadError: false,
        catalog: withCounts(
          schools.data.map((r) => ({
            ...toSchool(r),
            deadlines: rounds.get(r.id as string) ?? {},
          })),
          visible,
        ),
        prompts: visible,
        list: (list.data ?? []).map((r) => ({
          schoolId: r.school_id as string,
          inMainEssay: r.in_main_essay as boolean,
          noSupplement: (r.no_supplement as boolean) ?? false,
          round: isRound(r.round) ? r.round : 'rd',
          customDeadlineAt: r.custom_deadline_at
            ? new Date(r.custom_deadline_at as string).toISOString()
            : null,
        })),
        ...(() => {
          const { active, parked } = splitPlacements(
            (placements.data ?? []).map((r) => ({
              promptId: r.prompt_id as string,
              groupId: (r.group_id as string | null) ?? null,
              secondGroupId: (r.second_group_id as string | null) ?? null,
            })),
            visible,
            (list.data ?? []).map((r) => r.school_id as string),
          );
          return { placements: active, parkedPlacements: parked };
        })(),
        groups: (groups.data ?? []).map(toGroup),
        mainEssay: main.data
          ? {
              commonAppPrompt: (main.data.common_app_prompt as number | null) ?? null,
              wordLimit: (main.data.word_limit as number) ?? MAIN_ESSAY_WORD_LIMIT,
              storyId: (main.data.story_id as string | null) ?? null,
            }
          : null,
        stories: (stories.data ?? []).map(toStory),
        groupStory: Object.fromEntries(
          (groupStory.data ?? []).map((r) => [
            r.group_id as string,
            (r.story_id as string | null) ?? null,
          ]),
        ),
        overrides: (overrides.data ?? []).map((r) => ({
          groupId: r.group_id as string,
          schoolId: r.school_id as string,
          storyId: (r.story_id as string | null) ?? null,
        })),
        drafts: (drafts.data ?? []).map(toDraft),
      });
    },

    addSchools: (schoolIds) => {
      const userId = uid();
      const have = new Set(get().list.map((s) => s.schoolId));
      const fresh = [...new Set(schoolIds)].filter((id) => !have.has(id));
      if (!userId || fresh.length === 0) return 0;
      set({
        list: [
          ...get().list,
          ...fresh.map((schoolId) => ({ schoolId, inMainEssay: true, noSupplement: false })),
        ],
      });
      unpark();
      persist('schools', () =>
        supabase.from('student_schools').upsert(
          fresh.map((school_id) => ({ user_id: userId, school_id })),
          { onConflict: 'user_id,school_id', ignoreDuplicates: true },
        ),
      );
      // After setup (or past Finding), the new schools' prompts land in Not grouped.
      syncPlacements();
      return fresh.length;
    },

    removeSchool: (schoolId) => {
      const userId = uid();
      const removed = get().list.find((s) => s.schoolId === schoolId);
      const school = get().catalog.find((s) => s.id === schoolId);
      if (!userId || !removed || !school) return;

      // Only the list row goes. The school (even one the student added), its
      // prompts, placements and drafts all stay saved: a school they added stays
      // in their search, and adding any school back restores it as it was.
      set({ list: get().list.filter((s) => s.schoolId !== schoolId) });
      unpark();
      persist('schools', () =>
        supabase.from('student_schools').delete().eq('user_id', userId).eq('school_id', schoolId),
      );

      toast(`${school.shortName} removed.`, {
        action: {
          label: 'Undo',
          onClick: () => {
            if (get().list.some((s) => s.schoolId === schoolId)) return;
            set({ list: [...get().list, removed] });
            unpark();
            persist('schools', () =>
              supabase.from('student_schools').upsert({
                user_id: userId,
                school_id: schoolId,
                in_main_essay: removed.inMainEssay,
                no_supplement: removed.noSupplement ?? false,
                round: removed.round ?? 'rd',
                custom_deadline_at: removed.customDeadlineAt ?? null,
              }),
            );
          },
        },
      });
    },

    saveAddedSchool: async (draft) => {
      const userId = uid();
      if (!userId) return null;
      let schoolId: string | null = null;
      try {
        const row = must(
          await supabase.from('schools').insert(schoolRow(draft, userId)).select().single(),
        ) as Row;
        schoolId = row.id as string;
        const rows = promptRows(draft, schoolId, userId);
        const saved = rows.length
          ? ((must(await supabase.from('school_prompts').insert(rows).select()) as Row[]) ?? [])
          : [];
        must(
          await supabase.from('student_schools').insert({
            user_id: userId,
            school_id: schoolId,
            no_supplement: draft.noSupplement,
          }),
        );
        set({
          catalog: [...get().catalog, toSchool(row)],
          list: [...get().list, { schoolId, inMainEssay: true, noSupplement: draft.noSupplement }],
        });
        setPrompts([...get().prompts, ...saved.map(toPrompt)]);
        syncPlacements();
        return schoolId;
      } catch (e) {
        console.error('Adding the school failed', e);
        // Don't leave half a school behind.
        if (schoolId) await supabase.from('schools').delete().eq('id', schoolId);
        toast("Couldn't add the school.", {
          action: { label: 'Retry', onClick: () => void get().saveAddedSchool(draft) },
        });
        return null;
      }
    },

    saveSchoolPrompts: async (schoolId, draft) => {
      const userId = uid();
      const school = get().catalog.find((s) => s.id === schoolId);
      if (!userId || !school) return false;
      const own = school.addedBy === userId;
      const mine = get().prompts.filter((p) => p.schoolId === schoolId && p.addedBy === userId);
      const changes = promptChanges(mine, draft);
      try {
        let updatedSchool: CatalogSchool = school;
        if (own) {
          const { name, short_name, application, deadline_at } = schoolRow(draft, userId);
          must(
            await supabase
              .from('schools')
              .update({ name, short_name, application, deadline_at })
              .eq('id', schoolId),
          );
          updatedSchool = {
            ...school,
            name,
            shortName: short_name,
            application: application as School['application'],
            deadlineAt: deadline_at,
          };
        }
        const inserted = changes.insert.length
          ? ((must(
              await supabase
                .from('school_prompts')
                .insert(
                  changes.insert.map((p) => ({
                    school_id: schoolId,
                    text: p.text,
                    word_limit: p.wordLimit,
                    added_by: userId,
                  })),
                )
                .select(),
            ) as Row[]) ?? [])
          : [];
        for (const p of changes.update)
          must(
            await supabase
              .from('school_prompts')
              .update({ text: p.text, word_limit: p.wordLimit })
              .eq('id', p.id),
          );
        if (changes.remove.length)
          must(await supabase.from('school_prompts').delete().in('id', changes.remove));
        must(
          await supabase
            .from('student_schools')
            .update({ no_supplement: draft.noSupplement })
            .eq('user_id', userId)
            .eq('school_id', schoolId),
        );

        const removed = new Set(changes.remove);
        const updated = new Map(changes.update.map((p) => [p.id, p]));
        set({
          catalog: get().catalog.map((s) => (s.id === schoolId ? updatedSchool : s)),
          list: get().list.map((s) =>
            s.schoolId === schoolId ? { ...s, noSupplement: draft.noSupplement } : s,
          ),
          placements: get().placements.filter((pl) => !removed.has(pl.promptId)),
        });
        setPrompts([
          ...get()
            .prompts.filter((p) => !removed.has(p.id))
            .map((p) => {
              const u = updated.get(p.id);
              return u ? { ...p, text: u.text, wordLimit: u.wordLimit } : p;
            }),
          ...inserted.map(toPrompt),
        ]);
        syncPlacements();
        return true;
      } catch (e) {
        console.error('Saving the school failed', e);
        toast("Couldn't save the school.", {
          action: { label: 'Retry', onClick: () => void get().saveSchoolPrompts(schoolId, draft) },
        });
        return false;
      }
    },

    setInMainEssay: (schoolId, on) => {
      const userId = uid();
      if (!userId) return;
      set({
        list: get().list.map((s) => (s.schoolId === schoolId ? { ...s, inMainEssay: on } : s)),
      });
      persist('main essay schools', () =>
        supabase
          .from('student_schools')
          .update({ in_main_essay: on })
          .eq('user_id', userId)
          .eq('school_id', schoolId),
      );
    },

    setRound: (schoolId, round) => {
      const userId = uid();
      if (!userId) return;
      set({
        list: get().list.map((s) =>
          s.schoolId === schoolId ? { ...s, round, customDeadlineAt: null } : s,
        ),
      });
      persist('round', () =>
        supabase
          .from('student_schools')
          .update({ round, custom_deadline_at: null })
          .eq('user_id', userId)
          .eq('school_id', schoolId),
      );
    },

    setOwnDeadline: (schoolId, deadlineAt) => {
      const userId = uid();
      if (!userId) return;
      set({
        list: get().list.map((s) =>
          s.schoolId === schoolId ? { ...s, customDeadlineAt: deadlineAt } : s,
        ),
      });
      persist('deadline', () =>
        supabase
          .from('student_schools')
          .update({ custom_deadline_at: deadlineAt })
          .eq('user_id', userId)
          .eq('school_id', schoolId),
      );
    },

    setCommonAppPrompt: (prompt) => {
      const current = get().mainEssay;
      set({
        mainEssay: {
          commonAppPrompt: prompt,
          wordLimit: current?.wordLimit ?? MAIN_ESSAY_WORD_LIMIT,
          storyId: current?.storyId ?? null,
        },
      });
      saveMainEssay({ common_app_prompt: prompt });
    },

    saveMainStory: async (input) => {
      const userId = uid();
      if (!userId) return false;
      const row = storyRow(userId, input);
      const currentId = get().mainEssay?.storyId ?? null;
      const { data, error } = currentId
        ? await supabase.from('stories').update(row).eq('id', currentId).select().single()
        : await supabase.from('stories').insert(row).select().single();
      if (error || !data) {
        console.error('Saving the story failed', error);
        toast("Couldn't save your story.", {
          action: { label: 'Retry', onClick: () => void get().saveMainStory(input) },
        });
        return false;
      }
      const story = toStory(data);
      const others = get().stories.filter((s) => s.id !== story.id);
      const current = get().mainEssay;
      set({
        stories: [...others, story],
        mainEssay: {
          commonAppPrompt: current?.commonAppPrompt ?? null,
          wordLimit: current?.wordLimit ?? MAIN_ESSAY_WORD_LIMIT,
          storyId: story.id,
        },
      });
      if (currentId !== story.id) saveMainEssay({ story_id: story.id });
      return true;
    },

    saveStory: async (input, storyId) => {
      const userId = uid();
      if (!userId) return null;
      const row = storyRow(userId, input);
      const { data, error } = storyId
        ? await supabase.from('stories').update(row).eq('id', storyId).select().single()
        : await supabase.from('stories').insert(row).select().single();
      if (error || !data) {
        console.error('Saving the story failed', error);
        toast("Couldn't save your story.", {
          action: { label: 'Retry', onClick: () => void get().saveStory(input, storyId) },
        });
        return null;
      }
      const story = toStory(data);
      set({
        stories: storyId
          ? get().stories.map((s) => (s.id === story.id ? story : s))
          : [...get().stories, story],
      });
      toast(storyId ? `${story.title} saved.` : `${story.title} added.`);
      return story.id;
    },

    uploadPicture: async (file) => {
      const userId = uid();
      if (!userId) return null;
      try {
        const path = await uploadStoryPicture(userId, file);
        // Show it from the local copy right away; no signed URL round trip.
        rememberPictureSrc(path, URL.createObjectURL(file));
        return path;
      } catch (e) {
        console.error('Uploading the picture failed', e);
        return null;
      }
    },

    deleteStory: (storyId) => {
      const userId = uid();
      const story = get().stories.find((s) => s.id === storyId);
      if (!userId || !story) return;
      const { mainEssay, groupStory, overrides } = get();
      const uses = storyUses(storyId, mainEssay, groupStory, overrides);
      const index = get().stories.indexOf(story);

      // Clear it everywhere at once; the database does the same through its
      // foreign keys (set null on main_essay and group_story, cascade on overrides).
      set({
        stories: get().stories.filter((s) => s.id !== storyId),
        mainEssay: uses.main && mainEssay ? { ...mainEssay, storyId: null } : mainEssay,
        groupStory: Object.fromEntries(
          Object.entries(groupStory).map(([g, id]) => [g, id === storyId ? null : id]),
        ),
        overrides: overrides.filter((o) => o.storyId !== storyId),
      });
      persist('stories', () => supabase.from('stories').delete().eq('id', storyId));

      toast(`${story.title} deleted.`, {
        onUndo: () => {
          if (get().stories.some((s) => s.id === storyId)) return;
          const stories = [...get().stories];
          stories.splice(Math.min(index, stories.length), 0, story);
          const current = get().mainEssay;
          set({
            stories,
            mainEssay: uses.main && current ? { ...current, storyId } : current,
            groupStory: {
              ...get().groupStory,
              ...Object.fromEntries(uses.groups.map((g) => [g, storyId])),
            },
            overrides: [...get().overrides, ...uses.overrides],
          });
          persist('stories', async () => {
            try {
              must(
                await supabase.from('stories').insert({ id: story.id, ...storyRow(userId, story) }),
              );
              if (uses.main)
                must(
                  await supabase
                    .from('main_essay')
                    .update({ story_id: storyId })
                    .eq('user_id', userId),
                );
              if (uses.groups.length)
                must(
                  await supabase
                    .from('group_story')
                    .upsert(uses.groups.map((group_id) => ({ group_id, story_id: storyId }))),
                );
              if (uses.overrides.length)
                must(
                  await supabase.from('school_story_override').upsert(
                    uses.overrides.map((o) => ({
                      user_id: userId,
                      group_id: o.groupId,
                      school_id: o.schoolId,
                      story_id: o.storyId,
                    })),
                  ),
                );
              return { error: null };
            } catch (error) {
              return { error };
            }
          });
        },
      });
    },

    setColumnStory: (columnId, storyId) => {
      const userId = uid();
      const story = storyId ? get().stories.find((s) => s.id === storyId) : null;
      if (!userId || story === undefined) return;
      const before = gridInputOf(get());
      const prevMain = get().mainEssay;
      const prevStory =
        columnId === MAIN_COLUMN_ID
          ? (prevMain?.storyId ?? null)
          : (get().groupStory[columnId] ?? null);
      if (prevStory === storyId) return;
      // A school-only story that now matches the group's story is no longer needed.
      const redundant = storyId
        ? get().overrides.filter((o) => o.groupId === columnId && o.storyId === storyId)
        : [];

      const apply = (
        to: string | null,
        drop: SchoolStoryOverride[],
        restore: SchoolStoryOverride[],
      ) => {
        if (columnId === MAIN_COLUMN_ID) {
          const current = get().mainEssay;
          set({
            mainEssay: {
              commonAppPrompt: current?.commonAppPrompt ?? null,
              wordLimit: current?.wordLimit ?? MAIN_ESSAY_WORD_LIMIT,
              storyId: to,
            },
          });
          saveMainEssay({ story_id: to });
          return;
        }
        const dropKeys = new Set(drop.map((o) => `${o.groupId}:${o.schoolId}`));
        set({
          groupStory: { ...get().groupStory, [columnId]: to },
          overrides: [
            ...get().overrides.filter((o) => !dropKeys.has(`${o.groupId}:${o.schoolId}`)),
            ...restore,
          ],
        });
        persist('stories by school', async () => {
          try {
            must(await supabase.from('group_story').upsert({ group_id: columnId, story_id: to }));
            for (const o of drop)
              must(
                await supabase
                  .from('school_story_override')
                  .delete()
                  .eq('group_id', o.groupId)
                  .eq('school_id', o.schoolId),
              );
            if (restore.length)
              must(
                await supabase.from('school_story_override').upsert(
                  restore.map((o) => ({
                    user_id: userId,
                    group_id: o.groupId,
                    school_id: o.schoolId,
                    story_id: o.storyId,
                  })),
                ),
              );
            return { error: null };
          } catch (error) {
            return { error };
          }
        });
      };

      apply(storyId, redundant, []);
      const column =
        columnId === MAIN_COLUMN_ID
          ? 'your main essay'
          : (get().groups.find((g) => g.id === columnId)?.name ?? 'this essay');
      const prevTitle = get().stories.find((s) => s.id === prevStory)?.title ?? 'The story';
      toast(
        fixedAfter(before) ??
          (story ? `${story.title} set for ${column}.` : `${prevTitle} removed from ${column}.`),
        { onUndo: () => apply(prevStory, [], redundant) },
      );
    },

    setSchoolStory: (groupId, schoolId, storyId) => {
      const userId = uid();
      if (!userId) return;
      const before = gridInputOf(get());
      const key = (o: SchoolStoryOverride) => o.groupId === groupId && o.schoolId === schoolId;
      const prev = get().overrides.find(key) ?? null;
      const groupStoryId = get().groupStory[groupId] ?? null;
      const next: SchoolStoryOverride | null =
        storyId === groupStoryId ? null : { groupId, schoolId, storyId };
      if (!!prev === !!next && (prev?.storyId ?? null) === (next?.storyId ?? null)) return;

      const apply = (row: SchoolStoryOverride | null) => {
        set({ overrides: [...get().overrides.filter((o) => !key(o)), ...(row ? [row] : [])] });
        persist('stories by school', () =>
          row
            ? supabase.from('school_story_override').upsert({
                user_id: userId,
                group_id: groupId,
                school_id: schoolId,
                story_id: row.storyId,
              })
            : supabase
                .from('school_story_override')
                .delete()
                .eq('group_id', groupId)
                .eq('school_id', schoolId),
        );
      };
      apply(next);

      const school = get().catalog.find((s) => s.id === schoolId)?.shortName ?? 'This school';
      const group = get().groups.find((g) => g.id === groupId)?.name ?? 'this group';
      const title = get().stories.find((s) => s.id === storyId)?.title ?? 'That story';
      toast(
        fixedAfter(before) ??
          (!next
            ? groupStoryId
              ? `${school} hears the ${group} story again.`
              : `No story for ${school}: ${group}.`
            : next.storyId
              ? `${title} set for ${school}: ${group}.`
              : `No story for ${school}: ${group}.`),
        { onUndo: () => apply(prev) },
      );
    },

    ensureGroups: async () => {
      const userId = uid();
      if (!userId || get().groups.length > 0 || ensuring) return;
      ensuring = true;
      try {
        const { data, error } = await supabase
          .from('essay_groups')
          .insert(
            defaultGroups().map((g) => ({
              user_id: userId,
              name: g.name,
              color_key: g.colorKey,
              needs_story: g.needsStory,
              position: g.position,
            })),
          )
          .select('id, name, color_key, needs_story, position');
        if (error) throw error;
        set({ groups: (data ?? []).map(toGroup).sort((a, b) => a.position - b.position) });
      } catch (e) {
        console.error('Creating your groups failed', e);
        toast("Couldn't set up your groups.", {
          action: { label: 'Retry', onClick: () => void get().ensureGroups() },
        });
      } finally {
        ensuring = false;
      }
    },

    movePrompt: (promptId, target) => {
      const prompt = get().prompts.find((p) => p.id === promptId);
      if (!prompt) return;
      const before = get().placements.find((p) => p.promptId === promptId) ?? notGrouped(promptId);
      const after = applyMove(before, target);
      if (sameSpot(before, after)) return;
      // The student moved a card themselves: the pre-sort can't be undone as one step.
      set({ presortBefore: null });
      const school = get().catalog.find((s) => s.id === prompt.schoolId);
      const groupName = (id: string) => get().groups.find((g) => g.id === id)?.name ?? 'a group';
      savePlacements([after], [before], moveToast(school?.shortName ?? 'The', target, groupName));
    },

    presortAll: () => {
      const { groups, prompts, catalog, list } = get();
      // Every prompt of the student's schools, a prompt with no row yet included.
      const placements = promptsOnList(
        listSchools({ catalog, list }).map((s) => s.id),
        prompts,
        get().placements,
      ).map((x) => x.placement);
      const changes = presortChanges(placements, groups, (id) => {
        const p = prompts.find((x) => x.id === id);
        const s = catalog.find((x) => x.id === p?.schoolId);
        if (!p || !s) return undefined;
        return {
          text: p.text,
          wordLimit: p.wordLimit,
          schoolNames: [s.name, s.shortName, ...s.aliases],
        };
      });
      if (changes.length === 0) {
        toast(
          placements.some((p) => !p.groupId)
            ? 'No prompt matched a group. Drag them in, or use ⋮.'
            : 'Every prompt already has a group.',
        );
        return 0;
      }
      const ids = new Set(changes.map((c) => c.promptId));
      const before = placements.filter((p) => ids.has(p.promptId));
      applyPlacements(changes);
      set({ presortBefore: before });
      toast(`Sorted ${changes.length} ${changes.length === 1 ? 'prompt' : 'prompts'}`, {
        onUndo: () => {
          set({ presortBefore: null });
          applyPlacements(before);
        },
      });
      return changes.length;
    },

    undoPresort: () => {
      const before = get().presortBefore;
      if (!before) return;
      set({ presortBefore: null });
      applyPlacements(before);
    },

    createGroup: (name) => {
      const userId = uid();
      if (!userId) return null;
      const groups = get().groups;
      const group: EssayGroup = {
        id: crypto.randomUUID(),
        name: name?.trim() || newGroupName(groups),
        colorKey: nextGroupColor(groups),
        needsStory: true,
        position: nextGroupPosition(groups),
      };
      set({ groups: [...groups, group] });
      persist('groups', () =>
        supabase.from('essay_groups').insert({
          id: group.id,
          user_id: userId,
          name: group.name,
          color_key: group.colorKey,
          needs_story: group.needsStory,
          position: group.position,
        }),
      );
      return group.id;
    },

    renameGroup: (groupId, name) => {
      const clean = name.trim();
      const group = get().groups.find((g) => g.id === groupId);
      if (!clean || !group || group.name === clean) return;
      set({ groups: get().groups.map((g) => (g.id === groupId ? { ...g, name: clean } : g)) });
      persist('groups', () =>
        supabase.from('essay_groups').update({ name: clean }).eq('id', groupId),
      );
    },

    addOwnEssay: async (schoolId, text, wordLimit) => {
      const userId = uid();
      if (!userId) return false;
      try {
        const row = must(
          await supabase
            .from('school_prompts')
            .insert({
              school_id: schoolId,
              text: text.trim(),
              word_limit: wordLimit,
              added_by: userId,
            })
            .select('id, school_id, text, word_limit, added_by')
            .single(),
        ) as Row;
        const prompt = toPrompt(row);
        must(
          await supabase
            .from('prompt_placements')
            .upsert(
              { user_id: userId, prompt_id: prompt.id, group_id: null, second_group_id: null },
              { onConflict: 'user_id,prompt_id' },
            ),
        );
        setPrompts([...get().prompts, prompt]);
        set({
          placements: [
            ...get().placements,
            { promptId: prompt.id, groupId: null, secondGroupId: null },
          ],
        });
        const school = get().catalog.find((s) => s.id === schoolId);
        toast(`${school?.shortName ?? 'The'} essay added to Not grouped.`);
        return true;
      } catch (e) {
        console.error('Adding the essay failed', e);
        toast("Couldn't add the essay.", {
          action: {
            label: 'Retry',
            onClick: () => void get().addOwnEssay(schoolId, text, wordLimit),
          },
        });
        return false;
      }
    },

    findPrompts: async () => {
      const userId = uid();
      const schoolIds = get().list.map((s) => s.schoolId);
      if (!userId) throw new Error('Not loaded');
      const [prompts, placed] = await Promise.all([
        supabase.from('school_prompts').select('id, school_id').in('school_id', schoolIds),
        supabase
          .from('prompt_placements')
          .select('prompt_id, school_prompts(school_id)')
          .eq('user_id', userId),
      ]);
      if (prompts.error) throw prompts.error;
      if (placed.error) throw placed.error;
      const onList = new Set(schoolIds);
      const promptRefs: PromptRef[] = (prompts.data ?? [])
        .map((p) => ({ id: p.id as string, schoolId: p.school_id as string }))
        .filter((p) => onList.has(p.schoolId));
      const placedRefs: PromptRef[] = (placed.data ?? []).map((p) => ({
        id: p.prompt_id as string,
        schoolId: (p.school_prompts as unknown as { school_id: string } | null)?.school_id ?? '',
      }));
      const { add } = placementChanges(schoolIds, promptRefs, placedRefs);
      if (add.length) {
        const { error } = await supabase.from('prompt_placements').upsert(
          add.map((prompt_id) => ({ user_id: userId, prompt_id })),
          { onConflict: 'user_id,prompt_id', ignoreDuplicates: true },
        );
        if (error) throw error;
      }
      const have = new Set(get().placements.map((pl) => pl.promptId));
      set({
        placements: [
          ...get().placements,
          ...add
            .filter((id) => !have.has(id))
            .map((promptId) => ({ promptId, groupId: null, secondGroupId: null })),
        ],
      });
      return { schools: schoolIds.length, prompts: promptRefs.length };
    },

    saveDrafts: async (changes) => {
      const userId = uid();
      if (!userId || changes.length === 0) return false;
      const same = (d: Draft, c: (typeof changes)[number]) =>
        d.groupId === c.groupId && d.versionKey === c.versionKey;
      let drafts = get().drafts;
      const rows: Draft[] = changes.map((c) => {
        const old = drafts.find((d) => same(d, c));
        const next: Draft = {
          groupId: c.groupId,
          versionKey: c.versionKey,
          body: '',
          googleDocUrl: null,
          complete: false,
          ...old,
          ...c.patch,
        };
        drafts = old ? drafts.map((d) => (d === old ? next : d)) : [...drafts, next];
        return next;
      });
      set({ drafts });
      const save = () =>
        supabase.from('essay_drafts').upsert(
          rows.map((r) => ({
            user_id: userId,
            group_id: r.groupId,
            version_key: r.versionKey,
            body: r.body,
            google_doc_url: r.googleDocUrl,
            complete: r.complete,
            updated_at: new Date().toISOString(),
          })),
          { onConflict: 'user_id,group_id,version_key' },
        );
      const { error } = await save();
      if (!error) return true;
      console.error('Saving your draft failed', error);
      toast("Couldn't save your draft.", {
        action: { label: 'Retry', onClick: () => persist('draft', save) },
      });
      return false;
    },

    clear: () => set(empty),
  };
});

// ---------- Derived values ----------

/** What lib/repeats needs from the store (Stories by school, School view). */
export const gridInputOf = (
  s: Pick<
    StudentData,
    | 'catalog'
    | 'list'
    | 'groups'
    | 'prompts'
    | 'placements'
    | 'mainEssay'
    | 'groupStory'
    | 'overrides'
  >,
): GridInput => ({
  schools: listSchools(s),
  list: s.list,
  groups: s.groups,
  prompts: s.prompts,
  placements: s.placements,
  mainEssay: s.mainEssay,
  groupStory: s.groupStory,
  overrides: s.overrides,
});

/**
 * The student's schools with their catalog data, soonest deadline first.
 * Each school's deadlineAt is the one for the round the student chose
 * (lib/rounds), so every page that shows or sorts by it follows the round.
 */
export const listSchools = (s: Pick<StudentData, 'catalog' | 'list'>): CatalogSchool[] => {
  const rows = new Map(s.list.map((x) => [x.schoolId, x]));
  return sortByDeadline(
    s.catalog
      .filter((c) => rows.has(c.id))
      .map((c) => ({
        ...c,
        // Every round's own date, Regular included, so pages can tell which rounds
        // have none (before deadlineAt becomes the chosen round's date).
        deadlines: withRegular(c),
        deadlineAt: roundDeadline(c, rows.get(c.id)),
      })),
  );
};

/** The prompts the student can see for one school, seed prompts first. */
export const promptsOf = (prompts: VisiblePrompt[], schoolId: string) =>
  prompts
    .filter((p) => p.schoolId === schoolId)
    .sort((a, b) => Number(a.addedBy !== null) - Number(b.addedBy !== null));

/** Loads the signed-in student's rows once (and again when the user changes). */
export function useStudentData() {
  const userId = useUserStore((s) => s.userId);
  const loadedFor = useStudentStore((s) => s.loadedFor);
  const loadError = useStudentStore((s) => s.loadError);
  useEffect(() => {
    if (!userId) {
      if (useStudentStore.getState().loadedFor) useStudentStore.getState().clear();
      return;
    }
    if (loadedFor !== userId && !loadError) void useStudentStore.getState().load(userId);
  }, [userId, loadedFor, loadError]);
  return { ready: !!userId && loadedFor === userId };
}

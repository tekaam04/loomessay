// Written with Claude Code
// The signed-in student's setup data from Supabase (BUILD_GUIDE section 7):
// the schools catalog (seed, readable by everyone), their student_schools list,
// their main_essay row and their stories. Writes are optimistic: the store
// changes at once and the row saves in the background; a failed save shows a
// toast with Retry (persist). Prompt groups and Stories by school still read
// the mock data until their steps are built.
import { useEffect } from 'react';
import { create } from 'zustand';
import { toast } from '@/components/toastStore';
import { MAIN_ESSAY_WORD_LIMIT } from '@/lib/commonApp';
import { placementChanges, type PromptRef } from '@/lib/placements';
import { sortByDeadline } from '@/lib/schoolSearch';
import { supabase } from '@/lib/supabase';
import type { MainEssay, School, Story, StudentSchool } from '@/lib/types';
import type { PictureKey } from '@/styles/tokens';
import { persist, useUserStore } from './userStore';

/** A seed school with how many prompts Loom has for it. */
export interface CatalogSchool extends School {
  promptCount: number;
}

export interface StudentData {
  /** The user these rows belong to; null until loaded. */
  loadedFor: string | null;
  loadError: boolean;
  catalog: CatalogSchool[];
  list: StudentSchool[];
  mainEssay: MainEssay | null;
  stories: Story[];
}

export type StoryInput = Pick<Story, 'title' | 'kind' | 'body' | 'tags' | 'pictureKey'>;

interface StudentActions {
  load: (userId: string) => Promise<void>;
  /** Adds schools not already on the list; returns how many were new. */
  addSchools: (schoolIds: string[]) => number;
  removeSchool: (schoolId: string) => void;
  setInMainEssay: (schoolId: string, on: boolean) => void;
  setCommonAppPrompt: (prompt: number | null) => void;
  /** Saves the main essay story (new row, or updates the current one). Resolves false on failure. */
  saveMainStory: (input: StoryInput) => Promise<boolean>;
  /** Copies the list's prompts into prompt_placements; returns the counts shown on Finding. */
  findPrompts: () => Promise<{ schools: number; prompts: number }>;
  clear: () => void;
}

const empty: StudentData = {
  loadedFor: null,
  loadError: false,
  catalog: [],
  list: [],
  mainEssay: null,
  stories: [],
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
  deadlineAt: new Date(r.deadline_at as string).toISOString(),
  promptCount: ((r.school_prompts as { count: number }[] | undefined)?.[0]?.count as number) ?? 0,
});

const toStory = (r: Row): Story => ({
  id: r.id as string,
  title: r.title as string,
  kind: r.kind as Story['kind'],
  body: r.body as string,
  tags: (r.tags as string[]) ?? [],
  pictureKey: (r.picture_key as PictureKey | null) ?? null,
  pictureUrl: (r.picture_url as string | null) ?? null,
});

export const useStudentStore = create<StudentData & StudentActions>()((set, get) => {
  const uid = () => get().loadedFor;

  const saveMainEssay = (patch: Row) => {
    const userId = uid();
    if (!userId) return;
    persist('main essay', () =>
      supabase.from('main_essay').upsert({ user_id: userId, ...patch }, { onConflict: 'user_id' }),
    );
  };

  return {
    ...empty,

    load: async (userId) => {
      const [schools, list, main, stories] = await Promise.all([
        supabase
          .from('schools')
          .select(
            'id, name, short_name, aliases, city, state, application, deadline_at, school_prompts(count)',
          ),
        supabase.from('student_schools').select('school_id, in_main_essay').eq('user_id', userId),
        supabase
          .from('main_essay')
          .select('common_app_prompt, word_limit, story_id')
          .eq('user_id', userId)
          .maybeSingle(),
        supabase.from('stories').select('*').eq('user_id', userId).order('created_at'),
      ]);
      const error = schools.error ?? list.error ?? main.error ?? stories.error;
      if (error) {
        console.error('Loading your schools failed', error);
        set({ loadError: true });
        toast("Couldn't load your schools.", {
          action: { label: 'Retry', onClick: () => void get().load(userId) },
        });
        return;
      }
      set({
        loadedFor: userId,
        loadError: false,
        catalog: sortByDeadline((schools.data ?? []).map(toSchool)),
        list: (list.data ?? []).map((r) => ({
          schoolId: r.school_id as string,
          inMainEssay: r.in_main_essay as boolean,
        })),
        mainEssay: main.data
          ? {
              commonAppPrompt: (main.data.common_app_prompt as number | null) ?? null,
              wordLimit: (main.data.word_limit as number) ?? MAIN_ESSAY_WORD_LIMIT,
              storyId: (main.data.story_id as string | null) ?? null,
            }
          : null,
        stories: (stories.data ?? []).map(toStory),
      });
    },

    addSchools: (schoolIds) => {
      const userId = uid();
      const have = new Set(get().list.map((s) => s.schoolId));
      const fresh = [...new Set(schoolIds)].filter((id) => !have.has(id));
      if (!userId || fresh.length === 0) return 0;
      set({ list: [...get().list, ...fresh.map((schoolId) => ({ schoolId, inMainEssay: true }))] });
      persist('schools', () =>
        supabase.from('student_schools').upsert(
          fresh.map((school_id) => ({ user_id: userId, school_id })),
          {
            onConflict: 'user_id,school_id',
            ignoreDuplicates: true,
          },
        ),
      );
      return fresh.length;
    },

    removeSchool: (schoolId) => {
      const userId = uid();
      const removed = get().list.find((s) => s.schoolId === schoolId);
      if (!userId || !removed) return;
      set({ list: get().list.filter((s) => s.schoolId !== schoolId) });
      persist('schools', () =>
        supabase.from('student_schools').delete().eq('user_id', userId).eq('school_id', schoolId),
      );
      const name = get().catalog.find((s) => s.id === schoolId)?.shortName ?? 'School';
      toast(`${name} removed.`, {
        action: {
          label: 'Undo',
          onClick: () => {
            if (get().list.some((s) => s.schoolId === schoolId)) return;
            set({ list: [...get().list, removed] });
            persist('schools', () =>
              supabase.from('student_schools').upsert({
                user_id: userId,
                school_id: schoolId,
                in_main_essay: removed.inMainEssay,
              }),
            );
          },
        },
      });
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
      const row = {
        user_id: userId,
        title: input.title.trim(),
        kind: input.kind,
        body: input.body,
        tags: input.tags,
        picture_key: input.pictureKey,
      };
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
      const { add, remove } = placementChanges(schoolIds, promptRefs, placedRefs);
      if (add.length) {
        const { error } = await supabase.from('prompt_placements').upsert(
          add.map((prompt_id) => ({ user_id: userId, prompt_id })),
          { onConflict: 'user_id,prompt_id', ignoreDuplicates: true },
        );
        if (error) throw error;
      }
      if (remove.length) {
        const { error } = await supabase
          .from('prompt_placements')
          .delete()
          .eq('user_id', userId)
          .in('prompt_id', remove);
        if (error) throw error;
      }
      return { schools: schoolIds.length, prompts: promptRefs.length };
    },

    clear: () => set(empty),
  };
});

// ---------- Derived values ----------

/** The student's schools with their catalog data, soonest deadline first. */
export const listSchools = (s: Pick<StudentData, 'catalog' | 'list'>): CatalogSchool[] => {
  const ids = new Set(s.list.map((x) => x.schoolId));
  return s.catalog.filter((c) => ids.has(c.id));
};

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

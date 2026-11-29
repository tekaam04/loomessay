// Written with Claude Code
// Signed-in user state, backed by Supabase Auth + profiles + setup_state.
// The route guard reads signedIn / onboardingDone / setupStep / setupDone.
// Writes are optimistic: the store changes at once and the row is saved in the
// background; a failed save shows a toast with Retry.
import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';
import { toast } from '@/components/toastStore';
import { namesFromMetadata } from '@/lib/names';
import { reachedAfter } from '@/lib/profileQuestions';
import { supabase } from '@/lib/supabase';
import type { Profile, SetupStepNumber } from '@/lib/types';

/** What the route guard needs (BUILD_GUIDE section 6). */
export interface GuardState {
  signedIn: boolean;
  onboardingDone: boolean;
  /** profiles.about_step: the furthest pre-setup question reached (1-5). */
  aboutStep?: number;
  /** setup_state.step: 1 Schools, 2 Main essay, 3 Prompt groups, 4 Stories by school */
  setupStep: SetupStepNumber;
  /** setup_state.done */
  setupDone: boolean;
}

export interface UserState extends GuardState {
  /** false until the first session check finishes (the guard waits for it). */
  authReady: boolean;
  userId: string | null;
  profile: Profile | null;
}

/** Columns of public.profiles that the app edits. */
type ProfilePatch = Partial<{
  first_name: string;
  last_name: string;
  city: string | null;
  country: string | null;
  time_zone: string;
  grad_year: number | null;
  start_term: string | null;
  is_international: boolean | null;
  is_first_gen: boolean | null;
  needs_aid: boolean | null;
  remind_days_before: number;
  email_reminders: boolean;
  warn_on_repeat: boolean;
  about_step: number;
  onboarding_done: boolean;
}>;

interface UserActions {
  signOut: () => Promise<void>;
  finishOnboarding: () => void;
  /** Move setup forward to `step` (never backward). */
  reachSetupStep: (step: SetupStepNumber) => void;
  finishSetup: () => void;
  saveProfile: (patch: ProfilePatch) => Promise<boolean>;
  /** Saves a pre-setup question's answers (or a skip) and moves about_step forward. */
  saveAbout: (step: number, patch: ProfilePatch) => Promise<boolean>;
  /** "Got it" on a one-time tip: remembered on the profile (tips_dismissed). */
  dismissTip: (key: string) => void;
  /** Dev panel and Reset demo: set guard fields directly (saved to Supabase). */
  set: (patch: Partial<GuardState>) => void;
}

export const initialUserState: UserState = {
  authReady: false,
  userId: null,
  profile: null,
  signedIn: false,
  onboardingDone: false,
  aboutStep: 1,
  setupStep: 1,
  setupDone: false,
};

const signedOutState: UserState = { ...initialUserState, authReady: true };

/** Saves in the background; on failure shows "Couldn't save" with Retry. */
export function persist(what: string, run: () => PromiseLike<{ error: unknown }>) {
  void Promise.resolve(run()).then(({ error }) => {
    if (!error) return;
    console.error(`Saving ${what} failed`, error);
    toast(`Couldn't save your ${what}.`, {
      action: { label: 'Retry', onClick: () => persist(what, run) },
    });
  });
}

export const useUserStore = create<UserState & UserActions>()((set, get) => {
  const saveSetup = () => {
    const { userId, setupStep, setupDone } = get();
    if (!userId) return;
    persist('progress', () =>
      supabase.from('setup_state').upsert({
        user_id: userId,
        step: setupStep,
        done: setupDone,
        updated_at: new Date().toISOString(),
      }),
    );
  };
  const saveOnboarding = () => {
    const { userId, onboardingDone } = get();
    if (!userId) return;
    persist('profile', () =>
      supabase.from('profiles').update({ onboarding_done: onboardingDone }).eq('id', userId),
    );
  };

  return {
    ...initialUserState,
    signOut: async () => {
      await supabase.auth.signOut();
      set(signedOutState);
    },
    finishOnboarding: () => {
      set({ onboardingDone: true });
      saveOnboarding();
    },
    reachSetupStep: (step) => {
      const next = Math.max(get().setupStep, step) as SetupStepNumber;
      if (next === get().setupStep) return;
      set({ setupStep: next });
      saveSetup();
    },
    dismissTip: (key) => {
      const { userId, profile } = get();
      if (!userId || !profile || profile.tipsDismissed.includes(key)) return;
      const tipsDismissed = [...profile.tipsDismissed, key];
      set({ profile: { ...profile, tipsDismissed } });
      persist('profile', () =>
        supabase.from('profiles').update({ tips_dismissed: tipsDismissed }).eq('id', userId),
      );
    },
    finishSetup: () => {
      set({ setupStep: 4, setupDone: true });
      saveSetup();
    },
    saveProfile: async (patch) => {
      const { userId, profile } = get();
      if (!userId) return false;
      const { data, error } = await supabase
        .from('profiles')
        .update(patch)
        .eq('id', userId)
        .select()
        .single();
      if (error || !data) {
        toast("Couldn't save your profile.", {
          action: { label: 'Retry', onClick: () => void get().saveProfile(patch) },
        });
        return false;
      }
      set({
        profile: { ...profile, ...toProfile(data) },
        aboutStep: (data.about_step as number | undefined) ?? get().aboutStep,
        onboardingDone: (data.onboarding_done as boolean | undefined) ?? get().onboardingDone,
      });
      return true;
    },
    saveAbout: (step, patch) =>
      get().saveProfile({ ...patch, about_step: reachedAfter(step, get().aboutStep ?? 1) }),
    set: (patch) => {
      const before = get();
      set(patch);
      if ('onboardingDone' in patch && patch.onboardingDone !== before.onboardingDone)
        saveOnboarding();
      if (
        ('setupStep' in patch && patch.setupStep !== before.setupStep) ||
        ('setupDone' in patch && patch.setupDone !== before.setupDone)
      ) {
        saveSetup();
      }
    },
  };
});

/** Pick just the guard fields for the route guard. */
export const selectUserState = (s: GuardState): GuardState => ({
  signedIn: s.signedIn,
  onboardingDone: s.onboardingDone,
  aboutStep: s.aboutStep,
  setupStep: s.setupStep,
  setupDone: s.setupDone,
});

// ---------- Loading the signed-in user ----------

type ProfileRow = Record<string, unknown>;

function toProfile(r: ProfileRow): Profile {
  return {
    id: r.id as string,
    firstName: (r.first_name as string) ?? '',
    lastName: (r.last_name as string) ?? '',
    email: (r.email as string | null) ?? null,
    city: (r.city as string | null) ?? null,
    country: (r.country as string | null) ?? null,
    timeZone: (r.time_zone as string) ?? 'America/New_York',
    gradYear: (r.grad_year as number | null) ?? null,
    startTerm: (r.start_term as string | null) ?? null,
    isInternational: (r.is_international as boolean | null) ?? null,
    isFirstGen: (r.is_first_gen as boolean | null) ?? null,
    needsAid: (r.needs_aid as boolean | null) ?? null,
    remindDaysBefore: (r.remind_days_before as number) ?? 7,
    emailReminders: (r.email_reminders as boolean) ?? false,
    warnOnRepeat: (r.warn_on_repeat as boolean) ?? true,
    onboardingDone: (r.onboarding_done as boolean) ?? false,
    tipsDismissed: (r.tips_dismissed as string[]) ?? [],
  };
}

/**
 * Reads profiles + setup_state. The on_auth_user_created trigger normally
 * creates both on first sign-in; if either is missing, create it here.
 */
async function loadUser(session: Session): Promise<UserState> {
  const user = session.user;
  let { data: row, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();
  if (error) throw error;
  if (!row) {
    const { firstName, lastName } = namesFromMetadata(user.user_metadata);
    ({ data: row, error } = await supabase
      .from('profiles')
      .insert({ id: user.id, first_name: firstName, last_name: lastName, email: user.email })
      .select()
      .single());
    if (error) throw error;
  }
  let { data: setup } = await supabase
    .from('setup_state')
    .select('step, done')
    .eq('user_id', user.id)
    .maybeSingle();
  if (!setup) {
    ({ data: setup } = await supabase
      .from('setup_state')
      .upsert({ user_id: user.id })
      .select('step, done')
      .single());
  }
  const profile = toProfile(row!);
  return {
    authReady: true,
    userId: user.id,
    profile,
    signedIn: true,
    onboardingDone: profile.onboardingDone,
    aboutStep: (row!.about_step as number | undefined) ?? 1,
    setupStep: (setup?.step ?? 1) as SetupStepNumber,
    setupDone: setup?.done ?? false,
  };
}

let started = false;

/** Call once at startup (App). Follows Supabase Auth and loads the user's rows. */
export function initAuth() {
  if (started) return;
  started = true;
  let loadedFor: string | null = null;

  supabase.auth.onAuthStateChange((_event, session) => {
    // Supabase advises not to await other supabase calls inside this callback.
    window.setTimeout(() => {
      if (!session) {
        loadedFor = null;
        useUserStore.setState(signedOutState);
        return;
      }
      if (loadedFor === session.user.id) return; // token refresh etc.
      loadedFor = session.user.id;
      loadUser(session)
        .then((state) => useUserStore.setState(state))
        .catch((e: unknown) => {
          console.error('Loading your profile failed', e);
          loadedFor = null;
          useUserStore.setState({ ...signedOutState });
          toast("Couldn't load your account.", {
            action: { label: 'Retry', onClick: () => window.location.reload() },
          });
        });
    }, 0);
  });
}

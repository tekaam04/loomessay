// Written with Claude Code
// Mock signed-in user state. Stands in for Supabase Auth + profiles.onboarding_done
// + setup_state until Step 2. Persisted to localStorage so reload keeps the state.
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SetupStepNumber } from '@/lib/types';

export interface MockUserState {
  signedIn: boolean;
  onboardingDone: boolean;
  /** setup_state.step: 1 Schools, 2 Prompt map, 3 Stories by school, 4 School view */
  setupStep: SetupStepNumber;
  /** setup_state.done */
  setupDone: boolean;
}

interface MockUserActions {
  signIn: () => void;
  signOut: () => void;
  finishOnboarding: () => void;
  /** Move setup forward to `step` (never backward). */
  reachSetupStep: (step: SetupStepNumber) => void;
  finishSetup: () => void;
  /** Dev panel: set any field directly. */
  set: (patch: Partial<MockUserState>) => void;
  reset: () => void;
}

export const initialUserState: MockUserState = {
  signedIn: false,
  onboardingDone: false,
  setupStep: 1,
  setupDone: false,
};

export const useUserStore = create<MockUserState & MockUserActions>()(
  persist(
    (set) => ({
      ...initialUserState,
      signIn: () => set({ signedIn: true }),
      signOut: () => set({ ...initialUserState }),
      finishOnboarding: () => set({ onboardingDone: true }),
      reachSetupStep: (step) =>
        set((s) => ({ setupStep: Math.max(s.setupStep, step) as SetupStepNumber })),
      finishSetup: () => set({ setupStep: 4, setupDone: true }),
      set: (patch) => set(patch),
      reset: () => set({ ...initialUserState }),
    }),
    { name: 'loom-mock-user', version: 1 },
  ),
);

/** Pick just the state (no actions) for the route guard. */
export const selectUserState = (s: MockUserState): MockUserState => ({
  signedIn: s.signedIn,
  onboardingDone: s.onboardingDone,
  setupStep: s.setupStep,
  setupDone: s.setupDone,
});

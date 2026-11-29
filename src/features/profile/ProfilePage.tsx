// Written with Claude Code
// Profile (BUILD_GUIDE sections 8, 9 and 15a): every pre-setup answer is
// editable here, plus "Warn me when one school hears a story twice". Changes
// save together with "Save changes". Also: Send a test reminder (calls
// api/reminders/test, at most 3 an hour), Reset demo (demo account or ?demo=1)
// and Sign out.
import { useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BottomBar, Button, CardLabel, Page, Switch, toast } from '@/components';
import { useUserStore } from '@/app/userStore';
import { browserTimeZone, findCity, timeZoneLabel } from '@/lib/cities';
import { demoProfile } from '@/lib/mock';
import {
  aboutYouPatch,
  defaultStartTerm,
  namesComplete,
  parseRemindDays,
  placePatch,
  type AboutYouKey,
  type PlaceAnswer,
} from '@/lib/profileQuestions';
import { accessToken } from '@/lib/supabase';
import type { Profile } from '@/lib/types';
import {
  AboutYouChips,
  NameFields,
  PlaceFields,
  ReminderFields,
  StartFields,
} from './ProfileFields';
import { resetSetupData, showResetDemo } from './resetSetup';

async function sendTestReminder(): Promise<string> {
  const token = await accessToken();
  if (!token) return 'Sign in again to send a test reminder.';
  try {
    const res = await fetch('/api/reminders/test', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = (await res.json().catch(() => ({}))) as { message?: string; to?: string };
    if (res.ok) return `Test reminder sent to ${body.to ?? 'your email'}.`;
    return body.message ?? "Couldn't send the test reminder.";
  } catch {
    return "Couldn't reach the server. Try again.";
  }
}

/** A white card section; not overflow-hidden, so the city list can open over it. */
function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="rounded-card border border-border bg-white px-7 py-6">
      <CardLabel>{label}</CardLabel>
      {children}
    </section>
  );
}

/** The editable form state, from the saved profile. */
function formFrom(p: Profile) {
  return {
    first: p.firstName,
    last: p.lastName,
    place: {
      city: p.city ?? '',
      country: p.country ?? '',
      picked: p.city ? (findCity(p.city, p.country) ?? null) : null,
    } as PlaceAnswer,
    gradYear: p.gradYear,
    startTerm: p.startTerm,
    aboutYou: {
      is_international: p.isInternational,
      is_first_gen: p.isFirstGen,
      needs_aid: p.needsAid,
    } as Partial<Record<AboutYouKey, boolean | null>>,
    days: String(p.remindDaysBefore),
    emailOn: p.emailReminders,
    warn: p.warnOnRepeat,
  };
}

type Form = ReturnType<typeof formFrom>;

/** The profiles columns the form writes; unanswered stays null. */
function patchFrom(f: Form, saved: Profile) {
  // A city not in the list keeps the saved time zone (the button below can change it).
  const place = placePatch(f.place, saved.timeZone);
  const answeredAboutYou = Object.values(f.aboutYou).some((v) => v != null);
  return {
    first_name: f.first.trim(),
    last_name: f.last.trim(),
    ...(f.place.city.trim() || f.place.country.trim()
      ? place
      : { city: null, country: null, time_zone: saved.timeZone }),
    grad_year: f.gradYear,
    start_term: f.gradYear ? (f.startTerm ?? defaultStartTerm(f.gradYear)) : null,
    ...(answeredAboutYou
      ? aboutYouPatch(f.aboutYou)
      : { is_international: null, is_first_gen: null, needs_aid: null }),
    remind_days_before: parseRemindDays(f.days) ?? saved.remindDaysBefore,
    email_reminders: f.emailOn,
    warn_on_repeat: f.warn,
  };
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const { search } = useLocation();
  const { signOut, set, saveProfile, profile, userId } = useUserStore();
  const [form, setForm] = useState<Form | null>(() => (profile ? formFrom(profile) : null));
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [resetting, setResetting] = useState(false);

  if (!profile || !form) return <Page title="Profile" />;

  const update = (patch: Partial<Form>) => setForm({ ...form, ...patch });
  const daysValid = parseRemindDays(form.days) !== null;
  const dirty = JSON.stringify(form) !== JSON.stringify(formFrom(profile));
  const canSave = dirty && !saving && namesComplete(form.first, form.last) && daysValid;
  const timeZone = placePatch(form.place, profile.timeZone).time_zone;

  const save = async () => {
    setSaving(true);
    const ok = await saveProfile(patchFrom(form, profile));
    setSaving(false);
    if (ok) {
      setForm(formFrom(useUserStore.getState().profile!));
      toast('Profile saved.');
    }
  };

  const resetDemo = async () => {
    if (!userId) return;
    setResetting(true);
    try {
      await resetSetupData(userId);
      set({ setupStep: 1, setupDone: false });
      navigate('/welcome');
    } catch (e) {
      console.error('Reset demo failed', e);
      toast("Couldn't reset the demo.", { action: { label: 'Retry', onClick: resetDemo } });
    } finally {
      setResetting(false);
    }
  };

  return (
    <Page
      title="Profile"
      subtitle={profile.email ?? undefined}
      bottomBar={
        <BottomBar status={dirty ? 'Unsaved changes' : undefined}>
          <Button onClick={() => void save()} disabled={!canSave}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </BottomBar>
      }
    >
      <div className="flex max-w-2xl flex-col gap-6">
        <Section label="YOUR NAME">
          <NameFields
            first={form.first}
            last={form.last}
            onFirst={(first) => update({ first })}
            onLast={(last) => update({ last })}
          />
          {!namesComplete(form.first, form.last) && (
            <p className="mt-2 text-13 text-terracotta">First and last name are both needed.</p>
          )}
        </Section>

        <Section label="WHERE YOU'RE APPLYING FROM">
          <PlaceFields
            value={form.place}
            onChange={(place) => update({ place })}
            timeZone={timeZone}
          />
          {profile.timeZone !== browserTimeZone() && (
            <button
              type="button"
              className="mt-2 min-h-hit text-13 font-semibold text-teal hover:underline"
              onClick={() =>
                void saveProfile({ time_zone: browserTimeZone() }).then(
                  (ok) => ok && toast(`Time zone set to ${timeZoneLabel(browserTimeZone())}.`),
                )
              }
            >
              Use this computer’s time zone ({timeZoneLabel(browserTimeZone())})
            </button>
          )}
        </Section>

        <Section label="WHEN YOU START COLLEGE">
          <StartFields
            gradYear={form.gradYear}
            startTerm={form.startTerm}
            onGradYear={(gradYear) =>
              update({ gradYear, startTerm: gradYear ? defaultStartTerm(gradYear) : null })
            }
            onStartTerm={(startTerm) => update({ startTerm })}
          />
        </Section>

        <Section label="ABOUT YOU">
          <AboutYouChips value={form.aboutYou} onChange={(aboutYou) => update({ aboutYou })} />
        </Section>

        <Section label="REMINDERS">
          <ReminderFields
            days={form.days}
            onDays={(days) => update({ days })}
            emailOn={form.emailOn}
            onEmail={(emailOn) => update({ emailOn })}
            invalid={!daysValid}
          />
          <p className="mt-1 text-13 text-muted">
            Reminders go to {profile.email ?? 'your email'}.
          </p>
          <div className="mt-4">
            <Button
              variant="secondary"
              disabled={sending}
              onClick={async () => {
                setSending(true);
                toast(await sendTestReminder());
                setSending(false);
              }}
            >
              {sending ? 'Sending…' : 'Send a test reminder'}
            </Button>
          </div>
        </Section>

        <Section label="STORIES BY SCHOOL">
          <Switch
            checked={form.warn}
            onChange={(warn) => update({ warn })}
            label="Warn me when one school hears a story twice"
          />
        </Section>

        <div className="flex flex-wrap gap-3">
          {showResetDemo(profile.email, search, demoProfile.email!) && (
            <Button variant="secondary" disabled={resetting} onClick={() => void resetDemo()}>
              {resetting ? 'Resetting…' : 'Reset demo'}
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={async () => {
              await signOut();
              navigate('/sign-in');
            }}
          >
            Sign out
          </Button>
        </div>
      </div>
    </Page>
  );
}

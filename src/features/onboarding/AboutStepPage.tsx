// Written with Claude Code
// Pre-setup profile questions, one per screen (BUILD_GUIDE section 8). Each
// screen saves on Continue and moves profiles.about_step forward, so a reload
// (or coming back later) resumes at the same question. Screens 2-5 can be
// skipped; screen 2 also has "Skip the rest". Finishing or skipping the rest
// sets onboarding_done and opens /welcome.
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Button, TextLink, useDocumentTitle } from '@/components';
import { useUserStore } from '@/app/userStore';
import { browserTimeZone, findCity } from '@/lib/cities';
import {
  ABOUT_QUESTIONS,
  ABOUT_STEP_COUNT,
  aboutPath,
  aboutYouPatch,
  defaultStartTerm,
  namesComplete,
  parseRemindDays,
  placePatch,
  skippedPlacePatch,
  type AboutYouKey,
  type PlaceAnswer,
} from '@/lib/profileQuestions';
import {
  AboutYouChips,
  NameFields,
  PlaceFields,
  ReminderFields,
  StartFields,
} from '@/features/profile/ProfileFields';

const skipClass = 'min-h-hit font-semibold text-teal hover:underline disabled:opacity-60';

export default function AboutStepPage() {
  const params = useParams();
  const step = Number(params.step);
  const navigate = useNavigate();
  const saveAbout = useUserStore((s) => s.saveAbout);
  const profile = useUserStore((s) => s.profile);

  // Prefilled from the profile (Google names, earlier answers).
  const [first, setFirst] = useState(profile?.firstName ?? '');
  const [last, setLast] = useState(profile?.lastName ?? '');
  const [place, setPlace] = useState<PlaceAnswer>(() => ({
    city: profile?.city ?? '',
    country: profile?.country ?? '',
    picked: profile?.city ? (findCity(profile.city, profile.country) ?? null) : null,
  }));
  const [gradYear, setGradYear] = useState<number | null>(profile?.gradYear ?? null);
  const [startTerm, setStartTerm] = useState<string | null>(profile?.startTerm ?? null);
  const [aboutYou, setAboutYou] = useState<Partial<Record<AboutYouKey, boolean | null>>>({
    is_international: profile?.isInternational,
    is_first_gen: profile?.isFirstGen,
    needs_aid: profile?.needsAid,
  });
  const [days, setDays] = useState(String(profile?.remindDaysBefore ?? 7));
  const [emailOn, setEmailOn] = useState(profile?.emailReminders ?? false);
  const [saving, setSaving] = useState(false);

  const title = ABOUT_QUESTIONS[step - 1] ?? 'About you';
  useDocumentTitle(title);

  if (!Number.isInteger(step) || step < 1 || step > ABOUT_STEP_COUNT) {
    return <Navigate to={aboutPath(1)} replace />;
  }

  const browserTz = browserTimeZone();
  const daysValue = parseRemindDays(days);

  /** Save this screen's answers, then go to the next screen (or Welcome). */
  const save = async (patch: Parameters<typeof saveAbout>[1], finish = false) => {
    setSaving(true);
    const ok = await saveAbout(step, finish ? { ...patch, onboarding_done: true } : patch);
    setSaving(false);
    if (!ok) return;
    navigate(finish || step === ABOUT_STEP_COUNT ? '/welcome' : aboutPath(step + 1));
  };

  const answers = (): Parameters<typeof saveAbout>[1] => {
    switch (step) {
      case 1:
        return { first_name: first.trim(), last_name: last.trim() };
      case 2:
        return placePatch(place, browserTz);
      case 3:
        return { grad_year: gradYear, start_term: startTerm ?? defaultStartTerm(gradYear!) };
      case 4:
        return aboutYouPatch(aboutYou);
      default:
        return { remind_days_before: daysValue!, email_reminders: emailOn };
    }
  };
  /** Skipping writes nothing except screen 2's browser time zone. */
  const skipPatch = () => (step === 2 ? skippedPlacePatch(browserTz) : {});

  const canContinue =
    !saving &&
    (step !== 1 || namesComplete(first, last)) &&
    (step !== 3 || gradYear !== null) &&
    (step !== 5 || daysValue !== null);
  const last_ = step === ABOUT_STEP_COUNT;

  return (
    <form
      className="rounded-card border border-border bg-white p-10"
      onSubmit={(e) => {
        e.preventDefault();
        if (canContinue) void save(answers(), last_);
      }}
    >
      <p className="mb-6 font-serif text-title-sm font-semibold text-teal">Loom</p>
      <div className="mb-6 flex min-h-hit items-center justify-between text-13 text-muted">
        {step > 1 ? <TextLink to={aboutPath(step - 1)}>Back</TextLink> : <span />}
        <span>
          {step} of {ABOUT_STEP_COUNT}
        </span>
      </div>
      <h1 className="mb-6 font-serif text-title font-semibold">{title}</h1>

      {step === 1 && (
        <NameFields first={first} last={last} onFirst={setFirst} onLast={setLast} autoFocus />
      )}
      {step === 2 && (
        <PlaceFields
          value={place}
          onChange={setPlace}
          timeZone={placePatch(place, browserTz).time_zone}
          autoFocus
        />
      )}
      {step === 3 && (
        <StartFields
          gradYear={gradYear}
          startTerm={startTerm}
          onGradYear={(y) => {
            setGradYear(y);
            setStartTerm(y ? defaultStartTerm(y) : null);
          }}
          onStartTerm={setStartTerm}
        />
      )}
      {step === 4 && <AboutYouChips value={aboutYou} onChange={setAboutYou} />}
      {step === 5 && (
        <ReminderFields
          days={days}
          onDays={setDays}
          emailOn={emailOn}
          onEmail={setEmailOn}
          invalid={days.trim() !== '' && daysValue === null}
        />
      )}

      <div className="mt-8 flex items-center gap-4">
        <Button type="submit" disabled={!canContinue}>
          Continue
        </Button>
        {step > 1 && (
          <button
            type="button"
            disabled={saving}
            onClick={() => void save(skipPatch(), last_)}
            className={skipClass}
          >
            Skip for now
          </button>
        )}
        {step === 2 && (
          <button
            type="button"
            disabled={saving}
            onClick={() => void save(skipPatch(), true)}
            className={`${skipClass} ml-auto`}
          >
            Skip the rest
          </button>
        )}
      </div>
    </form>
  );
}

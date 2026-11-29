// Written with Claude Code
// Profile answer fields shared by the pre-setup questions (/welcome/about/:step)
// and the Profile page, so both edit the same values the same way.
import { useId, useState, type KeyboardEvent } from 'react';
import { Switch, TagToggle, fieldLabelClass, textFieldClass } from '@/components';
import { cn } from '@/lib/cn';
import { searchCities, timeZoneLabel, type City } from '@/lib/cities';
import {
  ABOUT_YOU,
  REMIND_MAX,
  REMIND_MIN,
  gradYearOptions,
  startTermOptions,
  type AboutYouKey,
  type PlaceAnswer,
} from '@/lib/profileQuestions';

const selectClass = cn(textFieldClass, 'appearance-none pr-10');

// ---------- Name ----------

export function NameFields({
  first,
  last,
  onFirst,
  onLast,
  autoFocus,
}: {
  first: string;
  last: string;
  onFirst: (v: string) => void;
  onLast: (v: string) => void;
  autoFocus?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <label className={cn(fieldLabelClass, 'flex flex-col gap-1.5')}>
        First name
        <input
          className={textFieldClass}
          value={first}
          autoComplete="given-name"
          autoFocus={autoFocus}
          onChange={(e) => onFirst(e.target.value)}
        />
      </label>
      <label className={cn(fieldLabelClass, 'flex flex-col gap-1.5')}>
        Last name
        <input
          className={textFieldClass}
          value={last}
          autoComplete="family-name"
          onChange={(e) => onLast(e.target.value)}
        />
      </label>
    </div>
  );
}

// ---------- Where from ----------

/**
 * City search (a combobox over the built-in city list) and country. Picking a
 * city fills its country and sets the time zone shown under the fields.
 */
export function PlaceFields({
  value,
  onChange,
  timeZone,
  autoFocus,
}: {
  value: PlaceAnswer;
  onChange: (v: PlaceAnswer) => void;
  /** The time zone these answers will save. */
  timeZone: string;
  autoFocus?: boolean;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const results = value.picked ? [] : searchCities(value.city);
  const showList = open && results.length > 0;

  const pick = (c: City) => {
    onChange({ city: c.city, country: c.country, picked: c });
    setOpen(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!showList) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      pick(results[active]!);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-4">
        <label className={cn(fieldLabelClass, 'relative flex flex-col gap-1.5')}>
          City
          <input
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={showList ? `${listId}-${active}` : undefined}
            className={textFieldClass}
            value={value.city}
            placeholder="Start typing, like Mekelle"
            autoComplete="off"
            autoFocus={autoFocus}
            onChange={(e) => {
              onChange({ ...value, city: e.target.value, picked: null });
              setActive(0);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={onKeyDown}
          />
          {showList && (
            <ul
              id={listId}
              role="listbox"
              className="absolute top-full right-0 left-0 z-20 mt-1 overflow-hidden rounded-lg border border-border bg-white py-1 font-normal shadow-md"
            >
              {results.map((c, i) => (
                <li
                  key={`${c.city}-${c.country}`}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  // mousedown so the pick happens before the input's blur closes the list
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(c);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={cn(
                    'flex min-h-hit cursor-pointer flex-col justify-center px-3.5',
                    i === active && 'bg-teal-tint',
                  )}
                >
                  <span className="text-14 text-ink">{c.city}</span>
                  <span className="text-12 text-muted">{c.country}</span>
                </li>
              ))}
            </ul>
          )}
        </label>
        <label className={cn(fieldLabelClass, 'flex flex-col gap-1.5')}>
          Country
          <input
            className={textFieldClass}
            value={value.country}
            autoComplete="country-name"
            onChange={(e) => onChange({ ...value, country: e.target.value, picked: null })}
          />
        </label>
      </div>
      <p className="text-13 text-muted">
        Deadlines show in your time zone: {timeZoneLabel(timeZone)}.
      </p>
    </div>
  );
}

// ---------- Start college ----------

export function StartFields({
  gradYear,
  startTerm,
  onGradYear,
  onStartTerm,
}: {
  gradYear: number | null;
  startTerm: string | null;
  onGradYear: (y: number | null) => void;
  onStartTerm: (t: string) => void;
}) {
  const years = gradYearOptions();
  if (gradYear && !years.includes(gradYear)) years.unshift(gradYear);
  return (
    <div className="flex flex-col gap-4">
      <label className={cn(fieldLabelClass, 'flex max-w-60 flex-col gap-1.5')}>
        High school graduation year
        <select
          className={selectClass}
          value={gradYear ?? ''}
          onChange={(e) => onGradYear(e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">Choose a year</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </label>
      {gradYear && (
        <fieldset className="flex flex-col gap-2">
          <legend className={cn(fieldLabelClass, 'mb-2')}>Start college</legend>
          <div className="flex flex-wrap gap-2">
            {startTermOptions(gradYear).map((t) => (
              <TagToggle key={t} pressed={startTerm === t} onToggle={() => onStartTerm(t)}>
                {t}
              </TagToggle>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}

// ---------- About you ----------

export function AboutYouChips({
  value,
  onChange,
}: {
  value: Partial<Record<AboutYouKey, boolean | null>>;
  onChange: (v: Partial<Record<AboutYouKey, boolean | null>>) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="About you">
      {ABOUT_YOU.map(({ key, label }) => (
        <TagToggle
          key={key}
          pressed={value[key] === true}
          onToggle={(on) => onChange({ ...value, [key]: on })}
        >
          {label}
        </TagToggle>
      ))}
    </div>
  );
}

// ---------- Reminders ----------

export function ReminderFields({
  days,
  onDays,
  emailOn,
  onEmail,
  invalid,
}: {
  /** The raw text in the days box, so it can be typed freely. */
  days: string;
  onDays: (v: string) => void;
  emailOn: boolean;
  onEmail: (on: boolean) => void;
  invalid: boolean;
}) {
  const errId = useId();
  return (
    <div className="flex flex-col gap-4">
      <label className="flex flex-wrap items-center gap-2 text-14 text-ink">
        Remind me
        <input
          type="number"
          inputMode="numeric"
          min={REMIND_MIN}
          max={REMIND_MAX}
          className={cn(
            textFieldClass.replace('w-full', 'w-20'),
            'text-center',
            invalid && 'border-terracotta',
          )}
          value={days}
          aria-invalid={invalid}
          aria-describedby={invalid ? errId : undefined}
          onChange={(e) => onDays(e.target.value)}
        />
        days before each deadline
      </label>
      {invalid && (
        <p id={errId} className="-mt-2 text-13 text-terracotta">
          Use a number from {REMIND_MIN} to {REMIND_MAX}.
        </p>
      )}
      <Switch checked={emailOn} onChange={onEmail} label="Email reminders" />
    </div>
  );
}

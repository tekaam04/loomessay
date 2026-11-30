// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { findCity, searchCities, timeZoneLabel } from './cities';
import {
  allowedAboutStep,
  clampAboutStep,
  namesComplete,
  parseRemindDays,
  placePatch,
  reachedAfter,
  skippedPlacePatch,
} from './profileQuestions';

describe('resuming the questions', () => {
  it('keeps the stored step in range', () => {
    expect(clampAboutStep(3)).toBe(3);
    expect(clampAboutStep(0)).toBe(1);
    expect(clampAboutStep(null)).toBe(1);
    expect(clampAboutStep(9)).toBe(3);
    // Sign-up is 3 screens now: an old step 4 or 5 is Reminders.
    expect(clampAboutStep(4)).toBe(3);
    expect(clampAboutStep(5)).toBe(3);
  });

  it('opens earlier questions but never one past the furthest reached', () => {
    expect(allowedAboutStep(2, 3)).toBe(2);
    expect(allowedAboutStep(3, 3)).toBe(3);
    expect(allowedAboutStep(5, 3)).toBe(3); // an old /welcome/about/5 link
    expect(allowedAboutStep(4, 3)).toBe(3); // an old /welcome/about/4 link
    expect(allowedAboutStep(5, 2)).toBe(2); // still never past the furthest reached
    expect(allowedAboutStep(Number.NaN, 3)).toBe(1);
  });

  it('moves the furthest step forward only', () => {
    expect(reachedAfter(1, 1)).toBe(2);
    expect(reachedAfter(1, 3)).toBe(3); // going Back and Continue again keeps 3
    expect(reachedAfter(3, 3)).toBe(3);
  });
});

describe('screen 1: name', () => {
  it('needs both names', () => {
    expect(namesComplete('Hiwot', 'Berhe')).toBe(true);
    expect(namesComplete('Hiwot', '  ')).toBe(false);
    expect(namesComplete('', 'Berhe')).toBe(false);
  });
});

describe('screen 2: where from', () => {
  it('finds cities by name start, ignoring case and accents', () => {
    expect(searchCities('mek')[0]).toMatchObject({ city: 'Mekelle', country: 'Ethiopia' });
    expect(searchCities('bogota')[0]!.city).toBe('Bogotá');
    expect(searchCities('Addis Ababa, Eth')[0]!.city).toBe('Addis Ababa');
    expect(searchCities('')).toEqual([]);
  });

  it('uses the picked city’s time zone', () => {
    const picked = findCity('Mekelle')!;
    expect(placePatch({ city: 'Mekelle', country: 'Ethiopia', picked }, 'America/Chicago')).toEqual(
      {
        city: 'Mekelle',
        country: 'Ethiopia',
        time_zone: 'Africa/Addis_Ababa',
      },
    );
  });

  it('recognizes a typed city that is in the list', () => {
    expect(placePatch({ city: 'nairobi', country: '', picked: null }, 'UTC')).toMatchObject({
      country: 'Kenya',
      time_zone: 'Africa/Nairobi',
    });
  });

  it('keeps the browser time zone for a city not in the list, or when skipped', () => {
    expect(
      placePatch({ city: 'Adigrat', country: 'Ethiopia', picked: null }, 'Africa/Addis_Ababa'),
    ).toEqual({
      city: 'Adigrat',
      country: 'Ethiopia',
      time_zone: 'Africa/Addis_Ababa',
    });
    expect(skippedPlacePatch('Asia/Tokyo')).toEqual({ time_zone: 'Asia/Tokyo' });
    expect(timeZoneLabel('America/Los_Angeles')).toBe('Los Angeles');
  });
});

describe('screen 3: reminders', () => {
  it('accepts whole days from 1 to 30', () => {
    expect(parseRemindDays('7')).toBe(7);
    expect(parseRemindDays(' 14 ')).toBe(14);
    expect(parseRemindDays('0')).toBeNull();
    expect(parseRemindDays('31')).toBeNull();
    expect(parseRemindDays('2.5')).toBeNull();
    expect(parseRemindDays('')).toBeNull();
  });
});

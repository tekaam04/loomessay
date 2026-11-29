// Written with Claude Code
import { describe, expect, it } from 'vitest';
import {
  canSaveDraft,
  draftFromSchool,
  draftProblems,
  easternToUtc,
  newSchoolDraft,
  parseWordLimit,
  promptChanges,
  promptRows,
  promptState,
  schoolRow,
  utcToEastern,
  visibleTo,
  type AddedSchoolDraft,
} from './addedSchools';

const draft = (patch: Partial<AddedSchoolDraft> = {}): AddedSchoolDraft => ({
  ...newSchoolDraft('Addis Ababa University'),
  date: '2027-01-05',
  prompts: [{ text: 'Why us?', wordLimit: '250' }],
  ...patch,
});

describe('deadlines', () => {
  it('stores 11:59 pm Eastern in UTC (standard time)', () => {
    expect(easternToUtc('2027-01-05')).toBe('2027-01-06T04:59:00.000Z');
  });

  it('handles daylight time', () => {
    expect(easternToUtc('2026-11-01', '00:30')).toBe('2026-11-01T04:30:00.000Z'); // EDT
    expect(easternToUtc('2027-03-15')).toBe('2027-03-16T03:59:00.000Z'); // EDT again
  });

  it('round-trips for editing', () => {
    expect(utcToEastern('2027-01-06T04:59:00.000Z')).toEqual({ date: '2027-01-05', time: '23:59' });
  });
});

describe('the dialog draft', () => {
  it('starts with the typed name, Common App on, one empty prompt', () => {
    expect(newSchoolDraft('  Hogwarts ')).toMatchObject({
      name: 'Hogwarts',
      time: '23:59',
      commonApp: true,
      noSupplement: false,
      prompts: [{ text: '', wordLimit: '' }],
    });
  });

  it('needs a name, a deadline and a prompt (or No supplement)', () => {
    expect(canSaveDraft(draft())).toBe(true);
    expect(draftProblems(draft({ name: ' ' })).name).toBeTruthy();
    expect(draftProblems(draft({ date: '' })).date).toBeTruthy();
    expect(draftProblems(draft({ prompts: [{ text: '', wordLimit: '' }] })).noPrompts).toBe(true);
    expect(
      canSaveDraft(draft({ prompts: [{ text: '', wordLimit: '' }], noSupplement: true })),
    ).toBe(true);
  });

  it('checks each filled prompt, and ignores a blank extra row', () => {
    const d = draft({
      prompts: [
        { text: 'Why us?', wordLimit: '0' },
        { text: '', wordLimit: '200' },
        { text: '', wordLimit: '' },
      ],
    });
    expect(draftProblems(d).prompts).toEqual({
      0: 'Word limit from 1 to 2000.',
      1: 'Add the prompt text.',
    });
    expect(parseWordLimit('650')).toBe(650);
    expect(parseWordLimit('2001')).toBeNull();
  });
});

describe('saving', () => {
  it('saves the school and its prompts as the student’s own', () => {
    expect(schoolRow(draft({ commonApp: false }), 'u1')).toEqual({
      name: 'Addis Ababa University',
      short_name: 'Addis Ababa University',
      aliases: [],
      city: null,
      state: null,
      application: 'own',
      deadline_at: '2027-01-06T04:59:00.000Z',
      added_by: 'u1',
    });
    expect(
      promptRows(
        draft({
          prompts: [
            { text: ' Why us? ', wordLimit: '250' },
            { text: '', wordLimit: '' },
          ],
        }),
        's1',
        'u1',
      ),
    ).toEqual([{ school_id: 's1', text: 'Why us?', word_limit: 250, added_by: 'u1' }]);
  });

  it('"No supplement" saves no prompts', () => {
    expect(promptRows(draft({ noSupplement: true }), 's1', 'u1')).toEqual([]);
  });

  it('an edit inserts new prompts, updates changed ones and removes deleted ones', () => {
    const saved = [
      { id: 'p1', text: 'Why us?', wordLimit: 250 },
      { id: 'p2', text: 'Community', wordLimit: 200 },
      { id: 'p3', text: 'Same', wordLimit: 100 },
    ];
    const d = draft({
      prompts: [
        { id: 'p1', text: 'Why us, really?', wordLimit: '250' },
        { id: 'p3', text: 'Same', wordLimit: '100' },
        { text: 'A new one', wordLimit: '150' },
      ],
    });
    expect(promptChanges(saved, d)).toEqual({
      insert: [{ text: 'A new one', wordLimit: 150 }],
      update: [{ id: 'p1', text: 'Why us, really?', wordLimit: 250 }],
      remove: ['p2'],
    });
    expect(promptChanges(saved, draft({ noSupplement: true })).remove).toEqual(['p1', 'p2', 'p3']);
  });

  it('builds an edit draft from a saved school', () => {
    const d = draftFromSchool(
      { name: 'Hogwarts', deadlineAt: '2027-01-06T04:59:00.000Z', application: 'own' },
      [{ id: 'p1', text: 'Why us?', wordLimit: 250 }],
      false,
    );
    expect(d).toEqual({
      name: 'Hogwarts',
      date: '2027-01-05',
      time: '23:59',
      commonApp: false,
      noSupplement: false,
      prompts: [{ id: 'p1', text: 'Why us?', wordLimit: '250' }],
    });
  });
});

describe('visibility (mirrors row level security)', () => {
  it('seed rows are visible to everyone, added rows only to their owner', () => {
    expect(visibleTo({ addedBy: null }, null)).toBe(true);
    expect(visibleTo({}, 'u1')).toBe(true);
    expect(visibleTo({ addedBy: 'u1' }, 'u1')).toBe(true);
    expect(visibleTo({ addedBy: 'u1' }, 'u2')).toBe(false);
    expect(visibleTo({ addedBy: 'u1' }, null)).toBe(false);
  });
});

describe('the list row', () => {
  it('asks for prompts only for a school Loom has none for', () => {
    expect(promptState({ needsStudentPrompts: true }, 0, false)).toEqual({ kind: 'add-prompts' });
    expect(promptState({ needsStudentPrompts: true }, 2, false)).toEqual({
      kind: 'count',
      count: 2,
    });
    expect(promptState({ needsStudentPrompts: true }, 0, true)).toEqual({ kind: 'no-supplement' });
    expect(promptState({ needsStudentPrompts: false }, 0, false)).toEqual({
      kind: 'no-supplement',
    });
    expect(promptState({}, 3, false)).toEqual({ kind: 'count', count: 3 });
  });
});

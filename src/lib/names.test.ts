// Written with Claude Code
import { describe, expect, it } from 'vitest';
import { namesFromMetadata } from './names';

describe('namesFromMetadata', () => {
  it('uses given_name and family_name from Google', () => {
    expect(
      namesFromMetadata({ given_name: 'Hiwot', family_name: 'Berhe', full_name: 'x y' }),
    ).toEqual({ firstName: 'Hiwot', lastName: 'Berhe' });
  });
  it('splits full_name on the last space', () => {
    expect(namesFromMetadata({ full_name: 'Ana Maria Lopez' })).toEqual({
      firstName: 'Ana Maria',
      lastName: 'Lopez',
    });
  });
  it('falls back to name, and fills only the missing part', () => {
    expect(namesFromMetadata({ name: 'Sam Lee' })).toEqual({ firstName: 'Sam', lastName: 'Lee' });
    expect(namesFromMetadata({ given_name: 'Sam', full_name: 'Samuel Lee' })).toEqual({
      firstName: 'Sam',
      lastName: 'Lee',
    });
  });
  it('keeps a single word as the first name and leaves email users empty', () => {
    expect(namesFromMetadata({ full_name: 'Madonna' })).toEqual({
      firstName: 'Madonna',
      lastName: '',
    });
    expect(namesFromMetadata({})).toEqual({ firstName: '', lastName: '' });
    expect(namesFromMetadata(null)).toEqual({ firstName: '', lastName: '' });
  });
});

import { describe, it, expect } from 'vitest';
import { normalizeCV, normalizeDesign } from '../lib/normalize';
import { defaultArabicCV, defaultDesign } from '../data/initialData';

describe('normalizeCV', () => {
  it('returns null for input that is not a CV', () => {
    expect(normalizeCV(null)).toBeNull();
    expect(normalizeCV('text')).toBeNull();
    expect(normalizeCV({ experiences: [] })).toBeNull();
  });

  it('fills every missing section so partial imports cannot crash rendering', () => {
    const cv = normalizeCV({ personalInfo: { fullName: 'Test' } });
    expect(cv).not.toBeNull();
    expect(cv!.personalInfo.fullName).toBe('Test');
    expect(cv!.personalInfo.email).toBe('');
    for (const key of ['experiences', 'education', 'skills', 'projects', 'certifications', 'languages', 'customSections'] as const) {
      expect(Array.isArray(cv![key])).toBe(true);
    }
  });

  it('round-trips a valid CV without losing data', () => {
    expect(normalizeCV(JSON.parse(JSON.stringify(defaultArabicCV)))).toEqual(defaultArabicCV);
  });

  it('coerces wrong types and drops malformed list items', () => {
    const cv = normalizeCV({
      personalInfo: { fullName: 42, email: ['x'] },
      experiences: [null, 'bad', { role: 'Dev', achievements: ['a', 7, null, ''], current: 'yes' }],
      skills: [{ name: '  ' }, { name: 'SQL', level: 99 }, { name: 'Go', level: 'x' }],
    })!;
    expect(cv.personalInfo.fullName).toBe('42');
    expect(cv.personalInfo.email).toBe('');
    expect(cv.experiences).toHaveLength(1);
    expect(cv.experiences[0].achievements).toEqual(['a', '7']);
    expect(cv.experiences[0].current).toBe(false);
    expect(cv.experiences[0].id).toMatch(/^exp-/);
    expect(cv.skills.map((s) => [s.name, s.level])).toEqual([
      ['SQL', 5],
      ['Go', 4],
    ]);
  });
});

describe('normalizeDesign', () => {
  it('falls back to defaults for unknown values', () => {
    const design = normalizeDesign({ template: 'nope', primaryColor: 'red', fontFamily: 'comic', direction: 'up', photoSize: 999 });
    expect(design.template).toBe(defaultDesign.template);
    expect(design.primaryColor).toBe(defaultDesign.primaryColor);
    expect(design.fontFamily).toBe(defaultDesign.fontFamily);
    expect(design.direction).toBe(defaultDesign.direction);
    expect(design.photoSize).toBe(160);
  });

  it('accepts the new ATS templates', () => {
    expect(normalizeDesign({ template: 'ats-classic' }).template).toBe('ats-classic');
  });
});

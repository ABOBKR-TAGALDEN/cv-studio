import { describe, it, expect } from 'vitest';
import { TEMPLATE_CATALOG, TEMPLATE_IDS, recommendTemplates } from '../../shared/templateCatalog.ts';

const top = (jobTitle: string, extra: Partial<Parameters<typeof recommendTemplates>[0]> = {}) =>
  recommendTemplates({ jobTitle, experienceCount: 3, ...extra })[0].id;

describe('template catalog', () => {
  it('has metadata for every template id', () => {
    expect(TEMPLATE_CATALOG.map((t) => t.id).sort()).toEqual([...TEMPLATE_IDS].sort());
  });

  it('only marks single-column layouts as highly ATS compatible', () => {
    for (const t of TEMPLATE_CATALOG) {
      if (t.ats === 'high') {
        expect(t.layout).toBe('single-column');
        expect(t.supportsPhoto).toBe(false);
      }
    }
  });
});

describe('recommendTemplates', () => {
  it('prefers ATS templates for online applications', () => {
    expect(top('Accountant')).toBe('ats-classic');
    expect(top('محاسب مالي')).toBe('ats-classic');
    expect(top('Senior Software Engineer')).toBe('ats-modern');
    expect(top('مهندس برمجيات')).toBe('ats-modern');
  });

  it('leads with the graduate template for students and people without experience', () => {
    expect(top('Computer Science Student')).toBe('ats-graduate');
    expect(top('Marketing', { experienceCount: 0 })).toBe('ats-graduate');
    expect(top('طالب هندسة')).toBe('ats-graduate');
  });

  it('allows designed templates when the CV goes straight to a person', () => {
    expect(top('Graphic Designer', { channel: 'direct_to_recruiter' })).toBe('creative');
    expect(top('Backend Developer', { channel: 'direct_to_recruiter' })).toBe('tech');
  });

  it('returns every template exactly once', () => {
    const ids = recommendTemplates({ jobTitle: 'Nurse' }).map((r) => r.id);
    expect(new Set(ids).size).toBe(TEMPLATE_IDS.length);
  });
});

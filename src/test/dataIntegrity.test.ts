import { describe, it, expect } from 'vitest';
import { defaultArabicCV, defaultEnglishCV, COLOR_PALETTES, FONT_OPTIONS, SUMMARY_SUGGESTIONS } from '../data/initialData';

describe('Data Integrity & Presets', () => {
  it('defaultArabicCV should have complete valid structure', () => {
    expect(defaultArabicCV.personalInfo.fullName).toBeTruthy();
    expect(defaultArabicCV.personalInfo.email).toContain('@');
    expect(defaultArabicCV.experiences.length).toBeGreaterThan(0);
    expect(defaultArabicCV.skills.length).toBeGreaterThanOrEqual(5);
    expect(defaultArabicCV.education.length).toBeGreaterThan(0);
    expect(defaultArabicCV.languages.length).toBeGreaterThan(0);
  });

  it('defaultEnglishCV should have complete valid structure', () => {
    expect(defaultEnglishCV.personalInfo.fullName).toBeTruthy();
    expect(defaultEnglishCV.personalInfo.email).toContain('@');
    expect(defaultEnglishCV.experiences.length).toBeGreaterThan(0);
    expect(defaultEnglishCV.skills.length).toBeGreaterThanOrEqual(5);
  });

  it('all color palettes should be valid hex codes', () => {
    const hexRegex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
    COLOR_PALETTES.forEach((palette) => {
      expect(palette.value).toMatch(hexRegex);
      if (palette.secondary) {
        expect(palette.secondary).toMatch(hexRegex);
      }
    });
  });

  it('all font options should have name and family declaration', () => {
    FONT_OPTIONS.forEach((font) => {
      expect(font.id).toBeTruthy();
      expect(font.name).toBeTruthy();
      expect(font.family).toContain('sans-serif');
    });
  });

  it('summary suggestions should contain valid roles and text', () => {
    expect(SUMMARY_SUGGESTIONS.length).toBeGreaterThanOrEqual(4);
    SUMMARY_SUGGESTIONS.forEach((sug) => {
      expect(sug.role).toBeTruthy();
      expect(sug.text.length).toBeGreaterThan(20);
    });
  });

  it('JSON serialization and parsing should be lossless', () => {
    const jsonStr = JSON.stringify(defaultArabicCV);
    const parsed = JSON.parse(jsonStr);
    expect(parsed).toEqual(defaultArabicCV);
  });
});


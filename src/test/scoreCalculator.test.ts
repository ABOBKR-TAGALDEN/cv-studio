import { describe, it, expect } from 'vitest';
import { calculateCVScore } from '../utils/scoreCalculator';
import { defaultArabicCV, defaultEnglishCV, emptyCV } from '../data/initialData';

describe('CV Health & ATS Score Calculator', () => {
  it('should return 0 score for completely empty CV', () => {
    const result = calculateCVScore(emptyCV);
    expect(result.score).toBe(0);
    expect(result.ratingAr).toContain('بحاجة لتحسين');
    expect(result.items.every((it) => it.status === 'missing' || it.status === 'warning')).toBe(true);
  });

  it('should return high score (>= 85) for default Arabic CV', () => {
    const result = calculateCVScore(defaultArabicCV);
    expect(result.score).toBeGreaterThanOrEqual(85);
    expect(result.ratingAr).toContain('سيرة ذاتية قوية وممتازة');
    expect(result.ratingColor).toBe('#10b981');
    expect(result.items.find((i) => i.id === 'contact')?.status).toBe('passed');
    expect(result.items.find((i) => i.id === 'summary')?.status).toBe('passed');
    expect(result.items.find((i) => i.id === 'experience')?.status).toBe('passed');
    expect(result.items.find((i) => i.id === 'skills')?.status).toBe('passed');
    expect(result.items.find((i) => i.id === 'education')?.status).toBe('passed');
  });

  it('should return high score (>= 85) for default English CV', () => {
    const result = calculateCVScore(defaultEnglishCV);
    expect(result.score).toBeGreaterThanOrEqual(85);
    expect(result.ratingEn).toContain('Excellent & ATS-Ready');
  });

  it('should appropriately score partial profile', () => {
    const partialCV = {
      ...emptyCV,
      personalInfo: {
        ...emptyCV.personalInfo,
        fullName: 'خالد محمد',
        email: 'khaled@example.com'
      }
    };
    const result = calculateCVScore(partialCV);
    expect(result.score).toBe(10);
    const contactItem = result.items.find((i) => i.id === 'contact');
    expect(contactItem?.status).toBe('warning');
  });
});


// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { CVRenderer } from '../components/templates/CVRenderer';
import { defaultArabicCV, defaultEnglishCV, defaultDesign, emptyCV } from '../data/initialData';
import { TEMPLATE_IDS } from '../../shared/templateCatalog.ts';
import type { CVDesign } from '../types/cv';

describe('CV templates', () => {
  afterEach(cleanup);

  it.each(TEMPLATE_IDS)('%s renders Arabic and English CVs', (template) => {
    for (const [cv, direction] of [
      [defaultArabicCV, 'rtl'],
      [defaultEnglishCV, 'ltr'],
    ] as const) {
      const design: CVDesign = { ...defaultDesign, template, direction };
      const { container, unmount } = render(<CVRenderer data={cv} design={design} />);
      expect(container.textContent?.replace(/\s+/g, ' ')).toContain(cv.personalInfo.fullName);
      expect(container.querySelector('.cv-doc')?.getAttribute('dir')).toBe(direction);
      unmount();
    }
  });

  it.each(TEMPLATE_IDS)('%s renders an empty CV without crashing', (template) => {
    const { container } = render(<CVRenderer data={emptyCV} design={{ ...defaultDesign, template }} />);
    expect(container.firstChild).not.toBeNull();
  });

  it.each(['ats-classic', 'ats-modern', 'ats-graduate'] as const)(
    '%s is parser-friendly: no images, no icons, standard headings, contact in the body',
    (template) => {
      const design: CVDesign = { ...defaultDesign, template, direction: 'ltr', showPhoto: true };
      const { container } = render(<CVRenderer data={defaultEnglishCV} design={design} />);
      expect(container.querySelectorAll('img')).toHaveLength(0);
      expect(container.querySelectorAll('svg')).toHaveLength(0);
      expect(container.querySelector('table')).toBeNull();
      const headings = Array.from(container.querySelectorAll('h2')).map((h) => h.textContent);
      expect(headings).toEqual(expect.arrayContaining(['Professional Summary', 'Work Experience', 'Education', 'Skills']));
      expect(container.textContent).toContain(defaultEnglishCV.personalInfo.email);
    },
  );

  it('ATS Graduate lists education before experience', () => {
    const { container } = render(<CVRenderer data={defaultEnglishCV} design={{ ...defaultDesign, template: 'ats-graduate', direction: 'ltr' }} />);
    const headings = Array.from(container.querySelectorAll('h2')).map((h) => h.textContent);
    expect(headings.indexOf('Education')).toBeLessThan(headings.indexOf('Work Experience'));
  });

  it('respects hidden sections', () => {
    const design: CVDesign = { ...defaultDesign, template: 'ats-modern', direction: 'ltr', hiddenSections: { skills: true } };
    const { container } = render(<CVRenderer data={defaultEnglishCV} design={design} />);
    const headings = Array.from(container.querySelectorAll('h2')).map((h) => h.textContent);
    expect(headings).not.toContain('Skills');
  });
});

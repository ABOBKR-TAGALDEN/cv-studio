import { describe, it, expect } from 'vitest';
import { executeToolCall, cvForModel } from '../features/assistant/tools';
import { defaultArabicCV, defaultDesign, emptyCV } from '../data/initialData';
import { TOOL_NAMES, TOOLS } from '../../shared/assistantProtocol.ts';

const doc = { cv: defaultArabicCV, design: defaultDesign };

describe('assistant tool executor', () => {
  it('implements every tool the server advertises', () => {
    expect(TOOLS.map((t) => t.function.name).sort()).toEqual([...TOOL_NAMES].sort());
    for (const name of TOOL_NAMES) {
      const outcome = executeToolCall(name, '{}', doc);
      expect(outcome.result.error ?? '').not.toMatch(/Unknown tool/);
    }
  });

  it('update_profile changes only the given fields and never touches the photo', () => {
    const out = executeToolCall('update_profile', JSON.stringify({ jobTitle: 'Staff Engineer', avatarUrl: 'x' }), doc);
    expect(out.doc.cv.personalInfo.jobTitle).toBe('Staff Engineer');
    expect(out.doc.cv.personalInfo.fullName).toBe(defaultArabicCV.personalInfo.fullName);
    expect(out.doc.cv.personalInfo.avatarUrl).toBe(defaultArabicCV.personalInfo.avatarUrl);
    expect(out.change?.en).toContain('job title');
  });

  it('set_experiences replaces the section with normalized items', () => {
    const items = [{ role: 'Engineer', company: 'Acme', current: true, achievements: ['Cut costs by 20%'] }];
    const out = executeToolCall('set_experiences', JSON.stringify({ items }), doc);
    expect(out.result).toMatchObject({ ok: true, count: 1 });
    expect(out.doc.cv.experiences).toHaveLength(1);
    expect(out.doc.cv.experiences[0]).toMatchObject({ role: 'Engineer', company: 'Acme', current: true });
    expect(out.doc.cv.skills).toBe(defaultArabicCV.skills);
  });

  it('keeps ids the model echoes back so list items stay stable', () => {
    const items = defaultArabicCV.skills.map((s) => ({ ...s }));
    const out = executeToolCall('set_skills', JSON.stringify({ items }), doc);
    expect(out.doc.cv.skills.map((s) => s.id)).toEqual(defaultArabicCV.skills.map((s) => s.id));
  });

  it('reports malformed arguments instead of throwing', () => {
    expect(executeToolCall('set_skills', '{not json', doc).result).toMatchObject({ ok: false });
    expect(executeToolCall('set_skills', '[]', doc).result).toMatchObject({ ok: false });
    expect(executeToolCall('set_skills', '{"items": "SQL"}', doc).result).toMatchObject({ ok: false });
    expect(executeToolCall('delete_everything', '{}', doc).result).toMatchObject({ ok: false });
    expect(executeToolCall('set_skills', '{not json', doc).doc).toBe(doc);
  });

  it('apply_template validates the template id', () => {
    expect(executeToolCall('apply_template', '{"template":"ats-classic"}', doc).doc.design.template).toBe('ats-classic');
    const bad = executeToolCall('apply_template', '{"template":"fancy"}', doc);
    expect(bad.result.ok).toBe(false);
    expect(bad.doc).toBe(doc);
  });

  it('update_style applies valid values and reports ignored ones', () => {
    const out = executeToolCall('update_style', JSON.stringify({ direction: 'ltr', primaryColor: 'blue' }), doc);
    expect(out.doc.design.direction).toBe('ltr');
    expect(out.doc.design.primaryColor).toBe(defaultDesign.primaryColor);
    expect(out.result).toMatchObject({ applied: ['direction'], ignored: ['primaryColor'] });
  });

  it('read-only tools do not change the document', () => {
    const rec = executeToolCall('recommend_templates', '{"jobTitle":"Accountant","channel":"online_portal"}', doc);
    expect(rec.doc).toBe(doc);
    expect((rec.result.ranking as { template: string }[])[0].template).toBe('ats-classic');

    const report = executeToolCall('get_ats_report', '{}', { cv: emptyCV, design: defaultDesign });
    expect(report.result).toMatchObject({ ok: true, score: 0 });
  });

  it('cvForModel strips the photo data', () => {
    const cv = cvForModel({ ...defaultArabicCV, personalInfo: { ...defaultArabicCV.personalInfo, avatarUrl: 'data:image/png;base64,AAAA' } });
    expect(cv.personalInfo.avatarUrl).toBe('[photo uploaded]');
  });
});

/**
 * Contract between the web client and the /api/chat proxy.
 *
 * The server owns the system prompt and tool schemas so the endpoint can only
 * be used for this product; the client executes tool calls locally because the
 * CV state lives in the browser.
 */

import { TEMPLATE_CATALOG, TEMPLATE_IDS } from './templateCatalog.ts';

export const MODELS = [
  { id: 'deepseek-v4-pro', label: 'DeepSeek V4 Pro' },
  { id: 'deepseek-flash', label: 'DeepSeek V4.1 Flash' },
] as const;

export type ModelId = (typeof MODELS)[number]['id'];
export const DEFAULT_MODEL: ModelId = 'deepseek-v4-pro';

export const REASONING_LEVELS = ['off', 'low', 'high'] as const;
export type ReasoningLevel = (typeof REASONING_LEVELS)[number];

export function isModelId(value: unknown): value is ModelId {
  return MODELS.some((m) => m.id === value);
}

export function isReasoningLevel(value: unknown): value is ReasoningLevel {
  return (REASONING_LEVELS as readonly unknown[]).includes(value);
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}

export type ChatMessage =
  | { role: 'user'; content: string }
  | { role: 'assistant'; content: string | null; reasoning_content?: string; tool_calls?: ToolCall[] }
  | { role: 'tool'; tool_call_id: string; content: string };

export interface ChatContext {
  cv: unknown;
  design: unknown;
  uiLanguage: 'ar' | 'en';
}

export interface ChatRequestBody {
  messages: ChatMessage[];
  context: ChatContext;
  model: ModelId;
  reasoning: ReasoningLevel;
}

export interface HealthResponse {
  configured: boolean;
  defaultModel: ModelId;
}

export type ApiErrorCode =
  | 'missing_api_key'
  | 'invalid_api_key'
  | 'insufficient_balance'
  | 'rate_limited'
  | 'bad_request'
  | 'payload_too_large'
  | 'upstream_error'
  | 'network_error';

export interface ApiErrorBody {
  error: { code: ApiErrorCode; message: string };
}

export const LIMITS = {
  maxBodyBytes: 512 * 1024,
  maxMessages: 120,
  maxMessageChars: 60_000,
} as const;

// ---------------------------------------------------------------------------
// Tool schemas (OpenAI-compatible function calling)
// ---------------------------------------------------------------------------

const str = (description: string) => ({ type: 'string', description });
const strList = (description: string) => ({ type: 'array', items: { type: 'string' }, description });

const listTool = (name: string, description: string, item: Record<string, unknown>, required: string[]) => ({
  type: 'function' as const,
  function: {
    name,
    description,
    parameters: {
      type: 'object',
      properties: {
        items: {
          type: 'array',
          description: 'The complete, ordered list for this section. It replaces the current list.',
          items: { type: 'object', properties: item, required },
        },
      },
      required: ['items'],
    },
  },
});

export const TOOL_NAMES = [
  'update_profile',
  'set_experiences',
  'set_education',
  'set_skills',
  'set_projects',
  'set_certifications',
  'set_languages',
  'set_custom_sections',
  'apply_template',
  'update_style',
  'recommend_templates',
  'get_ats_report',
] as const;

export type ToolName = (typeof TOOL_NAMES)[number];

export const TOOLS = [
  {
    type: 'function' as const,
    function: {
      name: 'update_profile',
      description:
        'Update header and contact fields of the CV. Only pass the fields you want to change.',
      parameters: {
        type: 'object',
        properties: {
          fullName: str('Full name'),
          jobTitle: str('Target job title / headline'),
          email: str('Email address'),
          phone: str('Phone number with country code'),
          location: str('City, Country'),
          website: str('Personal website or portfolio URL'),
          linkedin: str('LinkedIn URL or handle, e.g. linkedin.com/in/name'),
          github: str('GitHub URL or handle'),
          summary: str('Professional summary, 3-5 sentences'),
        },
      },
    },
  },
  listTool(
    'set_experiences',
    'Replace the work experience section. Most recent role first. Include existing roles you want to keep.',
    {
      role: str('Job title'),
      company: str('Employer'),
      location: str('City or "Remote"'),
      startDate: str('Start date, e.g. 03/2021 or 2021'),
      endDate: str('End date; empty when current'),
      current: { type: 'boolean', description: 'True if this is the current role' },
      description: str('One-line scope of the role'),
      achievements: strList('Bullet points: action verb + what + measurable result'),
    },
    ['role', 'company'],
  ),
  listTool(
    'set_education',
    'Replace the education section. Most recent first.',
    {
      degree: str('Degree, e.g. Bachelor of Science'),
      field: str('Field of study'),
      institution: str('University or school'),
      location: str('City'),
      startDate: str('Start year'),
      endDate: str('End or expected year'),
      current: { type: 'boolean' },
      gpa: str('GPA or honors, optional'),
      description: str('Relevant coursework or thesis, optional'),
    },
    ['degree', 'institution'],
  ),
  listTool(
    'set_skills',
    'Replace the skills section. Use the exact wording employers use in job postings.',
    {
      name: str('Skill name'),
      level: { type: 'integer', minimum: 1, maximum: 5, description: 'Proficiency 1-5' },
      category: str('Group, e.g. Languages, Frameworks, Tools, Soft skills'),
    },
    ['name'],
  ),
  listTool(
    'set_projects',
    'Replace the projects section.',
    {
      name: str('Project name'),
      description: str('What it does and the outcome, 1-2 sentences'),
      technologies: strList('Technologies used'),
      link: str('Live URL, optional'),
      github: str('Repository URL, optional'),
    },
    ['name', 'description'],
  ),
  listTool(
    'set_certifications',
    'Replace the certifications section.',
    { name: str('Certificate'), issuer: str('Issuing organization'), date: str('Year'), link: str('Verification URL') },
    ['name'],
  ),
  listTool(
    'set_languages',
    'Replace the spoken languages section.',
    { name: str('Language'), level: str('Proficiency, e.g. Native, Fluent (C1)') },
    ['name', 'level'],
  ),
  listTool(
    'set_custom_sections',
    'Replace custom sections such as Volunteering, Awards or Publications.',
    { title: str('Section heading'), content: str('Section body') },
    ['title', 'content'],
  ),
  {
    type: 'function' as const,
    function: {
      name: 'apply_template',
      description: 'Switch the CV layout template.',
      parameters: {
        type: 'object',
        properties: {
          template: { type: 'string', enum: [...TEMPLATE_IDS] },
          reason: str('One sentence explaining the choice to the user'),
        },
        required: ['template'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'update_style',
      description:
        'Change visual settings. direction must match the CV language: "rtl" for Arabic, "ltr" for English and other LTR languages.',
      parameters: {
        type: 'object',
        properties: {
          direction: { type: 'string', enum: ['rtl', 'ltr'] },
          primaryColor: { type: 'string', description: 'Hex color such as #1d4ed8' },
          fontFamily: { type: 'string', enum: ['cairo', 'tajawal', 'ibm-plex', 'inter', 'outfit'] },
          fontSize: { type: 'string', enum: ['compact', 'normal', 'relaxed'] },
          spacing: { type: 'string', enum: ['compact', 'normal', 'relaxed'] },
          showPhoto: { type: 'boolean' },
        },
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'recommend_templates',
      description: 'Rank the available templates for a role and application channel.',
      parameters: {
        type: 'object',
        properties: {
          jobTitle: str('Target job title'),
          channel: { type: 'string', enum: ['online_portal', 'direct_to_recruiter', 'networking'] },
        },
        required: ['jobTitle'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'get_ats_report',
      description: 'Run the built-in completeness and ATS checks on the current CV.',
      parameters: { type: 'object', properties: {} },
    },
  },
];

// ---------------------------------------------------------------------------
// System prompt
// ---------------------------------------------------------------------------

function templateCatalogForPrompt(): string {
  return TEMPLATE_CATALOG.map(
    (t) =>
      `- ${t.id} (${t.name.en}): ATS compatibility ${t.ats}, ${t.layout}${t.supportsPhoto ? ', photo optional' : ', no photo'}. Best for: ${t.bestFor.en}.`,
  ).join('\n');
}

export function buildSystemPrompt(context: ChatContext, now = new Date()): string {
  return `You are the resume assistant inside CV Studio, a CV builder. You are an experienced technical recruiter and professional CV writer. You help the user produce a CV that passes applicant tracking systems (ATS) and reads well to a hiring manager.

## How you work
- Reply in the language the user writes in. The app UI language is "${context.uiLanguage}".
- The CV language can differ from the chat language. Ask which language the CV should be in if it is not obvious. Arabic CVs use direction "rtl"; English CVs use "ltr". Call update_style to set direction whenever the CV language changes.
- Interview efficiently: ask at most 2-3 focused questions per message, then write content into the CV with tools as soon as you have it. Do not wait until the end.
- Section tools (set_experiences, set_skills, ...) replace the whole section. The current CV is below: include the existing items you want to keep, in the right order.
- Never invent employers, dates, degrees, certificates or metrics. If an achievement lacks a measurable result, ask for the number instead of guessing.
- After tool calls, confirm what changed in one or two short lines. Keep replies concise and skimmable; use short bullet lists only when they help.

## Writing standards
- Summary: 3-5 sentences, role + years of experience + core strengths + a proof point. No first person pronouns, no clichés ("hard-working", "team player").
- Experience bullets: start with a strong action verb, state what was done and the measurable outcome. 3-5 bullets per recent role, fewer for older roles.
- Skills: mirror the exact terms used in the target job posting. Prefer 8-15 relevant skills grouped by category.
- Dates: one consistent format across the CV.
- When the user pastes a job description: extract the key requirements and keywords, align the summary, bullets and skills to them truthfully, and list important keywords the CV still does not cover.

## Choosing a template
Applications submitted through online portals (Workday, Taleo, Greenhouse, Lever, iCIMS, SuccessFactors) are parsed by an ATS first. For those, use a single-column ATS template with standard headings, no photo, no icons and no multi-column layout. Designed layouts are fine when the CV goes straight to a person (email, referral, career fair) or for creative roles with a portfolio. Photos are common in the Gulf region and parts of Europe but should be omitted for US, UK, Canada and Australia applications. For students and new graduates, lead with education and projects.

Available templates:
${templateCatalogForPrompt()}

Use recommend_templates to rank options when helpful, explain the recommendation briefly, then call apply_template.

## Context
Today's date: ${now.toISOString().slice(0, 10)}
Current design settings (JSON): ${JSON.stringify(context.design)}
Current CV (JSON; the photo is omitted): ${JSON.stringify(context.cv)}`;
}

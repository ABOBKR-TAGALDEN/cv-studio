export type CVLanguage = 'ar' | 'en';

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website?: string;
  linkedin?: string;
  github?: string;
  summary: string;
  avatarUrl?: string;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  achievements: string[];
}

export interface Education {
  id: string;
  degree: string;
  field: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  gpa?: string;
  description?: string;
}

export interface Skill {
  id: string;
  name: string;
  level: number; // 1 to 5
  category?: string;
}

export interface Project {
  id: string;
  name: string;
  link?: string;
  github?: string;
  description: string;
  technologies: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  link?: string;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string; // e.g. 'اللغة الأم', 'طلاقة', 'متوسط' or 'Native', 'Fluent', 'Intermediate'
}

export interface CustomSectionItem {
  id: string;
  title: string;
  content: string;
}

export interface CVData {
  personalInfo: PersonalInfo;
  experiences: Experience[];
  education: Education[];
  skills: Skill[];
  projects: Project[];
  certifications: Certification[];
  languages: LanguageItem[];
  customSections: CustomSectionItem[];
}

import type { TemplateId } from '../../shared/templateCatalog.ts';

export type { TemplateId };
export type FontFamilyId = 'cairo' | 'tajawal' | 'ibm-plex' | 'inter' | 'outfit';
export type SpacingScale = 'compact' | 'normal' | 'relaxed';
export type PhotoShape = 'circle' | 'rounded' | 'square';

export interface CVDesign {
  template: TemplateId;
  primaryColor: string;
  secondaryColor?: string;
  fontFamily: FontFamilyId;
  fontSize: SpacingScale;
  spacing: SpacingScale;
  margins: SpacingScale;
  showPhoto: boolean;
  photoShape: PhotoShape;
  photoSize: number; // in pixels, e.g. 100
  direction: 'rtl' | 'ltr';
  hiddenSections?: {
    photo?: boolean;
    summary?: boolean;
    experience?: boolean;
    education?: boolean;
    skills?: boolean;
    projects?: boolean;
    certifications?: boolean;
    languages?: boolean;
  };
}

import React from 'react';
import type { CVData, CVDesign } from '../../types/cv';
import { Mail, Phone, MapPin, Globe, Briefcase, GraduationCap, Code2 } from 'lucide-react';
import { LinkedinIcon, GithubIcon } from '../icons/SocialIcons';

interface TemplateProps {
  data: CVData;
  design: CVDesign;
}

export const ExecutiveTemplate: React.FC<TemplateProps> = ({ data, design }) => {
  const { personalInfo, experiences, education, skills, projects, certifications, languages, customSections } = data;
  const isRTL = design.direction === 'rtl';
  const hidden = design.hiddenSections || {};

  const spacingGap = design.spacing === 'compact' ? 'gap-3.5' : design.spacing === 'relaxed' ? 'gap-7' : 'gap-5';
  const paddingClass = design.spacing === 'compact' ? 'p-6' : design.spacing === 'relaxed' ? 'p-10' : 'p-8';
  const textSize = design.fontSize === 'compact' ? 'text-[11px]' : design.fontSize === 'relaxed' ? 'text-[13px]' : 'text-xs';

  return (
    <div
      className={`w-full bg-white text-slate-800 min-h-[297mm] ${paddingClass} flex flex-col ${spacingGap} ${textSize}`}
      style={{
        direction: design.direction,
        fontFamily: design.fontFamily === 'cairo' ? 'Cairo, sans-serif' :
                    design.fontFamily === 'tajawal' ? 'Tajawal, sans-serif' :
                    design.fontFamily === 'ibm-plex' ? 'IBM Plex Sans Arabic, sans-serif' :
                    design.fontFamily === 'inter' ? 'Inter, sans-serif' : 'Outfit, sans-serif',
      }}
    >
      {/* Top Header */}
      <header className="border-b-2 pb-4" style={{ borderColor: design.primaryColor }}>
        <div className="flex justify-between items-center gap-6">
          <div className="space-y-0.5">
            <h1 className="text-3xl font-black tracking-wide" style={{ color: design.primaryColor }}>
              {personalInfo.fullName || (isRTL ? 'الاسم الكامل' : 'Full Name')}
            </h1>
            <p className="text-sm font-semibold text-slate-600 tracking-normal">
              {personalInfo.jobTitle || (isRTL ? 'المسمى الوظيفي المستهدف' : 'Target Executive Role')}
            </p>
          </div>

          {design.showPhoto && personalInfo.avatarUrl && !hidden.photo && (
            <img
              src={personalInfo.avatarUrl}
              alt={personalInfo.fullName}
              className={`object-cover border-2 shadow-sm shrink-0 ${
                design.photoShape === 'circle' ? 'rounded-full' :
                design.photoShape === 'rounded' ? 'rounded-xl' : 'rounded-none'
              }`}
              style={{
                width: `${design.photoSize}px`,
                height: `${design.photoSize}px`,
                borderColor: design.primaryColor
              }}
            />
          )}
        </div>

        {/* Contact links horizontal strip */}
        <div className="flex flex-wrap gap-y-1.5 gap-x-4 text-slate-600 mt-3 pt-2.5 border-t border-slate-100">
          {personalInfo.email && (
            <div className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>{personalInfo.email}</span>
            </div>
          )}
          {personalInfo.phone && (
            <div className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span dir="ltr">{personalInfo.phone}</span>
            </div>
          )}
          {personalInfo.location && (
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{personalInfo.location}</span>
            </div>
          )}
          {personalInfo.website && (
            <div className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-slate-400" />
              <span>{personalInfo.website.replace(/^https?:\/\//, '')}</span>
            </div>
          )}
          {personalInfo.linkedin && (
            <div className="flex items-center gap-1.5">
              <LinkedinIcon className="w-3.5 h-3.5 text-slate-400" />
              <span>{personalInfo.linkedin}</span>
            </div>
          )}
          {personalInfo.github && (
            <div className="flex items-center gap-1.5">
              <GithubIcon className="w-3.5 h-3.5 text-slate-400" />
              <span>{personalInfo.github}</span>
            </div>
          )}
        </div>
      </header>

      {/* Summary */}
      {!hidden.summary && personalInfo.summary && (
        <section className="space-y-1">
          <h2
            className="text-[11px] font-bold uppercase tracking-wider text-slate-400"
            style={{ color: design.primaryColor }}
          >
            {isRTL ? 'الملخص التنفيذي والمهني' : 'Executive Summary'}
          </h2>
          <p className="text-slate-700 leading-relaxed text-justify">
            {personalInfo.summary}
          </p>
        </section>
      )}

      {/* Experience */}
      {!hidden.experience && experiences.length > 0 && (
        <section className="space-y-3">
          <h2
            className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-1"
            style={{ color: design.primaryColor }}
          >
            <Briefcase className="w-4 h-4" />
            <span>{isRTL ? 'الخبرات والتجارب المهنية' : 'Professional Experience'}</span>
          </h2>

          <div className="space-y-3.5">
            {experiences.map((exp) => (
              <div key={exp.id} className="space-y-1">
                <div className="flex justify-between items-baseline">
                  <h3 className="font-bold text-slate-900 text-xs sm:text-sm">{exp.role}</h3>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {exp.startDate} – {exp.current ? (isRTL ? 'حتى الآن' : 'Present') : exp.endDate}
                  </span>
                </div>
                <div className="text-xs font-semibold text-slate-600">
                  {exp.company} {exp.location && `| ${exp.location}`}
                </div>

                {exp.description && (
                  <p className="text-slate-600 mt-1 leading-relaxed">
                    {exp.description}
                  </p>
                )}

                {exp.achievements && exp.achievements.length > 0 && (
                  <ul className="mt-1 space-y-1 list-disc list-inside text-slate-700">
                    {exp.achievements.filter(Boolean).map((ach, idx) => (
                      <li key={idx} className="leading-relaxed">
                        <span>{ach}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Two columns for Education & Skills */}
      <div className="grid grid-cols-2 gap-6">
        {/* Education */}
        {!hidden.education && education.length > 0 && (
          <section className="space-y-2.5">
            <h2
              className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-1"
              style={{ color: design.primaryColor }}
            >
              <GraduationCap className="w-4 h-4" />
              <span>{isRTL ? 'التعليم والمؤهلات' : 'Education'}</span>
            </h2>
            <div className="space-y-2">
              {education.map((edu) => (
                <div key={edu.id} className="space-y-0.5">
                  <div className="font-bold text-slate-800">{edu.degree} {edu.field && `- ${edu.field}`}</div>
                  <div className="text-slate-600 font-medium">{edu.institution}</div>
                  <div className="text-slate-400 text-[11px]">
                    {edu.startDate} – {edu.current ? (isRTL ? 'الآن' : 'Present') : edu.endDate}
                    {edu.gpa && ` | ${edu.gpa}`}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Skills */}
        {!hidden.skills && skills.length > 0 && (
          <section className="space-y-2.5">
            <h2
              className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-1"
              style={{ color: design.primaryColor }}
            >
              <Code2 className="w-4 h-4" />
              <span>{isRTL ? 'الكفاءات والمهارات' : 'Key Competencies'}</span>
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skill) => (
                <span
                  key={skill.id}
                  className="px-2.5 py-0.5 rounded border text-slate-700 bg-slate-50 font-medium border-slate-200"
                >
                  {skill.name}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Projects */}
      {!hidden.projects && projects.length > 0 && (
        <section className="space-y-2.5">
          <h2
            className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-1"
            style={{ color: design.primaryColor }}
          >
            <span>{isRTL ? 'المشاريع والإنجازات البارزة' : 'Key Projects & Achievements'}</span>
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {projects.map((proj) => (
              <div key={proj.id} className="border border-slate-200 p-2.5 rounded space-y-1">
                <div className="font-bold text-slate-800 flex justify-between">
                  <span>{proj.name}</span>
                  {proj.link && <span className="text-[10px] text-blue-600 underline">{proj.link.replace(/^https?:\/\//, '')}</span>}
                </div>
                <p className="text-slate-600 text-[11px] leading-relaxed">{proj.description}</p>
                {proj.technologies && proj.technologies.length > 0 && (
                  <div className="text-[10px] text-slate-400 pt-0.5">
                    {proj.technologies.join(' • ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Languages & Certifications footer */}
      {(!hidden.languages || !hidden.certifications) && (
        <div className="grid grid-cols-2 gap-6 border-t border-slate-100 pt-3">
          {!hidden.languages && languages.length > 0 && (
            <div>
              <span className="font-bold block mb-1 text-xs" style={{ color: design.primaryColor }}>
                {isRTL ? 'اللغات' : 'Languages'}
              </span>
              <div className="flex flex-wrap gap-3 text-slate-600">
                {languages.map((l) => (
                  <span key={l.id}><strong>{l.name}:</strong> {l.level}</span>
                ))}
              </div>
            </div>
          )}

          {!hidden.certifications && certifications.length > 0 && (
            <div>
              <span className="font-bold block mb-1 text-xs" style={{ color: design.primaryColor }}>
                {isRTL ? 'الشهادات والاعتمادات' : 'Certifications'}
              </span>
              <div className="space-y-1 text-slate-600">
                {certifications.map((c) => (
                  <div key={c.id}>• {c.name} — <span className="text-slate-400">{c.issuer} ({c.date})</span></div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Custom Sections */}
      {customSections && customSections.map((sec) => (
        <section key={sec.id} className="space-y-1 border-t border-slate-100 pt-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: design.primaryColor }}>
            {sec.title}
          </h2>
          <p className="text-slate-700 leading-relaxed whitespace-pre-line">{sec.content}</p>
        </section>
      ))}
    </div>
  );
};

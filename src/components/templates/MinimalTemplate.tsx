import React from 'react';
import type { CVData, CVDesign } from '../../types/cv';
import { Mail, Phone, MapPin, Globe } from 'lucide-react';
import { LinkedinIcon, GithubIcon } from '../icons/SocialIcons';

interface TemplateProps {
  data: CVData;
  design: CVDesign;
}

export const MinimalTemplate: React.FC<TemplateProps> = ({ data, design }) => {
  const { personalInfo, experiences, education, skills, projects, certifications, languages, customSections } = data;
  const isRTL = design.direction === 'rtl';
  const hidden = design.hiddenSections || {};

  const spacingGap = design.spacing === 'compact' ? 'gap-3.5' : design.spacing === 'relaxed' ? 'gap-7' : 'gap-5';
  const paddingClass = design.spacing === 'compact' ? 'p-6' : design.spacing === 'relaxed' ? 'p-10' : 'p-8';
  const textSize = design.fontSize === 'compact' ? 'text-[11px]' : design.fontSize === 'relaxed' ? 'text-[13px]' : 'text-xs';

  return (
    <div
      className={`w-full bg-white text-slate-900 min-h-[297mm] ${paddingClass} flex flex-col ${spacingGap} ${textSize}`}
      style={{
        direction: design.direction,
        fontFamily: design.fontFamily === 'cairo' ? 'Cairo, sans-serif' :
                    design.fontFamily === 'tajawal' ? 'Tajawal, sans-serif' :
                    design.fontFamily === 'ibm-plex' ? 'IBM Plex Sans Arabic, sans-serif' :
                    design.fontFamily === 'inter' ? 'Inter, sans-serif' : 'Outfit, sans-serif',
      }}
    >
      {/* Header */}
      <header className="flex justify-between items-start border-b border-slate-200 pb-4">
        <div className="space-y-0.5">
          <h1 className="text-3xl font-light tracking-wide text-slate-900">
            <span className="font-bold">{personalInfo.fullName.split(' ')[0]}</span>{' '}
            {personalInfo.fullName.split(' ').slice(1).join(' ')}
          </h1>
          <p className="text-sm font-medium text-slate-500 tracking-wide">
            {personalInfo.jobTitle}
          </p>
        </div>

        {design.showPhoto && personalInfo.avatarUrl && !hidden.photo && (
          <img
            src={personalInfo.avatarUrl}
            alt={personalInfo.fullName}
            className={`object-cover border border-slate-200 shadow-2xs shrink-0 ${
              design.photoShape === 'circle' ? 'rounded-full' :
              design.photoShape === 'rounded' ? 'rounded-lg' : 'rounded-none'
            }`}
            style={{ width: `${design.photoSize - 10}px`, height: `${design.photoSize - 10}px` }}
          />
        )}
      </header>

      {/* Contact info minimalist line */}
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-slate-500 font-normal">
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

      {/* Summary */}
      {!hidden.summary && personalInfo.summary && (
        <section className="space-y-1">
          <p className="text-slate-700 leading-relaxed text-justify">
            {personalInfo.summary}
          </p>
        </section>
      )}

      {/* Experience */}
      {!hidden.experience && experiences.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-1">
            {isRTL ? 'الخبرات المهنية' : 'Experience'}
          </h2>

          <div className="space-y-3">
            {experiences.map((exp) => (
              <div key={exp.id} className="space-y-0.5">
                <div className="flex justify-between items-baseline">
                  <div>
                    <span className="font-bold text-slate-900">{exp.role}</span>
                    <span className="text-slate-500 font-normal"> — {exp.company}</span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {exp.startDate} – {exp.current ? (isRTL ? 'الآن' : 'Present') : exp.endDate}
                  </span>
                </div>

                {exp.description && (
                  <p className="text-slate-600 leading-relaxed">
                    {exp.description}
                  </p>
                )}

                {exp.achievements && exp.achievements.length > 0 && (
                  <ul className="space-y-0.5 text-slate-600 mt-1 pl-4 rtl:pl-0 rtl:pr-4 list-disc">
                    {exp.achievements.filter(Boolean).map((ach, idx) => (
                      <li key={idx}>{ach}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {!hidden.education && education.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-1">
            {isRTL ? 'التعليم' : 'Education'}
          </h2>
          <div className="space-y-1.5">
            {education.map((edu) => (
              <div key={edu.id} className="flex justify-between items-baseline">
                <div>
                  <span className="font-bold text-slate-800">{edu.degree} {edu.field}</span>
                  <span className="text-slate-500 font-normal">, {edu.institution}</span>
                </div>
                <span className="text-[11px] text-slate-400">{edu.startDate} – {edu.endDate}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {!hidden.skills && skills.length > 0 && (
        <section className="space-y-1.5">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-1">
            {isRTL ? 'المهارات والكفاءات' : 'Skills'}
          </h2>
          <p className="text-slate-700 leading-relaxed">
            {skills.map((s) => s.name).join(' • ')}
          </p>
        </section>
      )}

      {/* Projects */}
      {!hidden.projects && projects.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 pb-1">
            {isRTL ? 'المشاريع' : 'Projects'}
          </h2>
          <div className="space-y-1.5">
            {projects.map((p) => (
              <div key={p.id} className="space-y-0.5">
                <div className="font-bold text-slate-800 flex items-center gap-2">
                  <span>{p.name}</span>
                  {p.link && <span className="text-[10px] text-slate-400 underline font-normal">{p.link}</span>}
                </div>
                <p className="text-slate-600 text-[11px]">{p.description}</p>
                {p.technologies && <p className="text-[10px] text-slate-400">{p.technologies.join(', ')}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Footer: Certifications & Languages */}
      {(!hidden.languages || !hidden.certifications) && (
        <div className="grid grid-cols-2 gap-6 pt-2 border-t border-slate-100">
          {!hidden.languages && languages.length > 0 && (
            <div>
              <span className="font-bold block mb-1 text-slate-400 uppercase tracking-widest text-[10px]">
                {isRTL ? 'اللغات' : 'Languages'}
              </span>
              <div className="space-y-0.5 text-slate-600">
                {languages.map((l) => (
                  <div key={l.id}>{l.name} — {l.level}</div>
                ))}
              </div>
            </div>
          )}

          {!hidden.certifications && certifications.length > 0 && (
            <div>
              <span className="font-bold block mb-1 text-slate-400 uppercase tracking-widest text-[10px]">
                {isRTL ? 'الشهادات' : 'Certifications'}
              </span>
              <div className="space-y-0.5 text-slate-600">
                {certifications.map((c) => (
                  <div key={c.id}>{c.name} ({c.issuer})</div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Custom Sections */}
      {customSections && customSections.map((sec) => (
        <section key={sec.id} className="space-y-1 border-t border-slate-100 pt-2">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-400">{sec.title}</h2>
          <p className="text-slate-600 leading-relaxed whitespace-pre-line">{sec.content}</p>
        </section>
      ))}
    </div>
  );
};

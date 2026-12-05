import React from 'react';
import type { CVData, CVDesign } from '../../types/cv';
import { Mail, Phone, MapPin, Globe, Terminal, GitBranch, Cpu, GraduationCap, Award, Languages } from 'lucide-react';
import { LinkedinIcon, GithubIcon } from '../icons/SocialIcons';

interface TemplateProps {
  data: CVData;
  design: CVDesign;
}

export const TechTemplate: React.FC<TemplateProps> = ({ data, design }) => {
  const { personalInfo, experiences, education, skills, projects, certifications, languages, customSections } = data;
  const isRTL = design.direction === 'rtl';
  const hidden = design.hiddenSections || {};

  const spacingGap = design.spacing === 'compact' ? 'gap-3.5' : design.spacing === 'relaxed' ? 'gap-7' : 'gap-5';
  const paddingClass = design.spacing === 'compact' ? 'p-6' : design.spacing === 'relaxed' ? 'p-9' : 'p-7';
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
      {/* Tech Top Header */}
      <header className="border-b border-slate-200 pb-4">
        <div className="flex justify-between items-center gap-4">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-semibold" style={{ backgroundColor: `${design.primaryColor}15`, color: design.primaryColor }}>
              <Terminal className="w-3 h-3" />
              <span>developer_profile.json</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              {personalInfo.fullName || (isRTL ? 'الاسم الكامل' : 'Full Name')}
            </h1>
            <p className="text-sm font-semibold" style={{ color: design.primaryColor }}>
              {personalInfo.jobTitle || (isRTL ? 'مهندس برمجيات' : 'Software Engineer')}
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
              style={{ width: `${design.photoSize}px`, height: `${design.photoSize}px`, borderColor: design.primaryColor }}
            />
          )}
        </div>

        {/* Contacts in terminal tag style */}
        <div className="flex flex-wrap gap-2 text-slate-600 mt-3 font-mono text-[11px]">
          {personalInfo.email && (
            <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
              <Mail className="w-3 h-3 text-slate-500" />
              <span>{personalInfo.email}</span>
            </div>
          )}
          {personalInfo.phone && (
            <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
              <Phone className="w-3 h-3 text-slate-500" />
              <span dir="ltr">{personalInfo.phone}</span>
            </div>
          )}
          {personalInfo.location && (
            <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
              <MapPin className="w-3 h-3 text-slate-500" />
              <span>{personalInfo.location}</span>
            </div>
          )}
          {personalInfo.github && (
            <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
              <GithubIcon className="w-3 h-3 text-slate-500" />
              <span>{personalInfo.github}</span>
            </div>
          )}
          {personalInfo.linkedin && (
            <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
              <LinkedinIcon className="w-3 h-3 text-slate-500" />
              <span>{personalInfo.linkedin}</span>
            </div>
          )}
          {personalInfo.website && (
            <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded">
              <Globe className="w-3 h-3 text-slate-500" />
              <span>{personalInfo.website.replace(/^https?:\/\//, '')}</span>
            </div>
          )}
        </div>
      </header>

      {/* Summary */}
      {!hidden.summary && personalInfo.summary && (
        <section className="bg-slate-50 border-s-4 p-3 rounded-e text-slate-700 leading-relaxed font-sans" style={{ borderColor: design.primaryColor }}>
          {personalInfo.summary}
        </section>
      )}

      {/* Skills Grid */}
      {!hidden.skills && skills.length > 0 && (
        <section className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
            <Cpu className="w-3.5 h-3.5" style={{ color: design.primaryColor }} />
            <span>{isRTL ? '// المهارات والتقنيات' : '// Technical Stack'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((skill) => (
              <span
                key={skill.id}
                className="font-mono text-xs px-2 py-0.5 rounded border border-slate-200 bg-white text-slate-800 shadow-2xs"
              >
                <span className="font-semibold">{skill.name}</span>
                <span className="text-slate-400 ms-1 text-[10px]">lvl.{skill.level}</span>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {!hidden.experience && experiences.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
            <GitBranch className="w-3.5 h-3.5" style={{ color: design.primaryColor }} />
            <span>{isRTL ? '// مسار الخبرات المهنية' : '// Experience Log'}</span>
          </div>

          <div className="space-y-3.5">
            {experiences.map((exp) => (
              <div key={exp.id} className="relative pl-3 rtl:pl-0 rtl:pr-3 border-l-2 rtl:border-l-0 rtl:border-r-2" style={{ borderColor: `${design.primaryColor}50` }}>
                <div className="flex justify-between items-baseline">
                  <div>
                    <span className="font-bold text-slate-900 text-xs sm:text-sm">{exp.role}</span>
                    <span className="text-slate-600 ms-1 font-semibold text-xs">@ {exp.company}</span>
                    {exp.location && <span className="text-slate-400 ms-1 text-xs">({exp.location})</span>}
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                    {exp.startDate} - {exp.current ? (isRTL ? 'الآن' : 'Present') : exp.endDate}
                  </span>
                </div>

                {exp.description && (
                  <p className="text-slate-600 mt-1 leading-relaxed">{exp.description}</p>
                )}

                {exp.achievements && exp.achievements.length > 0 && (
                  <ul className="mt-1 space-y-1 list-disc list-inside text-slate-700">
                    {exp.achievements.filter(Boolean).map((ach, idx) => (
                      <li key={idx} className="leading-relaxed">{ach}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {!hidden.projects && projects.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-500">
            <Terminal className="w-3.5 h-3.5" style={{ color: design.primaryColor }} />
            <span>{isRTL ? '// المستودعات والمشاريع' : '// Repositories & Projects'}</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {projects.map((proj) => (
              <div key={proj.id} className="border border-slate-200 rounded-lg p-2.5 space-y-1 bg-white">
                <div className="flex justify-between items-center">
                  <span className="font-mono font-bold text-xs text-slate-900">{proj.name}</span>
                  {proj.link && (
                    <span className="text-[10px] text-blue-600 font-mono underline">{proj.link.replace(/^https?:\/\//, '')}</span>
                  )}
                </div>
                <p className="text-slate-600 leading-relaxed text-[11px]">{proj.description}</p>
                {proj.technologies && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {proj.technologies.map((t, idx) => (
                      <span key={idx} className="font-mono text-[10px] bg-slate-100 text-slate-700 px-1.5 py-px rounded">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Two columns for Education & Certifications */}
      {(!hidden.education || !hidden.certifications || !hidden.languages) && (
        <div className="grid grid-cols-2 gap-6 pt-2 border-t border-slate-200">
          {!hidden.education && education.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-500">
                <GraduationCap className="w-3.5 h-3.5" style={{ color: design.primaryColor }} />
                <span>{isRTL ? '// التعليم الأكاديمي' : '// Education'}</span>
              </div>
              {education.map((edu) => (
                <div key={edu.id} className="space-y-0.5">
                  <div className="font-bold text-slate-900">{edu.degree} {edu.field}</div>
                  <div className="text-slate-600 text-[11px]">{edu.institution} ({edu.startDate}-{edu.endDate})</div>
                  {edu.gpa && <div className="text-slate-500 font-mono text-[10px]">GPA: {edu.gpa}</div>}
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            {!hidden.certifications && certifications.length > 0 && (
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-500">
                  <Award className="w-3.5 h-3.5" style={{ color: design.primaryColor }} />
                  <span>{isRTL ? '// الشهادات' : '// Certifications'}</span>
                </div>
                {certifications.map((c) => (
                  <div key={c.id}>
                    <span className="font-semibold text-slate-800">{c.name}</span>
                    <span className="text-slate-500 text-[11px]"> — {c.issuer}</span>
                  </div>
                ))}
              </div>
            )}

            {!hidden.languages && languages.length > 0 && (
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-500">
                  <Languages className="w-3.5 h-3.5" style={{ color: design.primaryColor }} />
                  <span>{isRTL ? '// اللغات' : '// Languages'}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {languages.map((l) => (
                    <span key={l.id} className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 text-[11px]">
                      {l.name}: {l.level}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Custom Sections */}
      {customSections && customSections.map((sec) => (
        <section key={sec.id} className="border-t border-slate-200 pt-2 space-y-1">
          <div className="font-mono text-xs font-bold text-slate-500">// {sec.title}</div>
          <p className="text-slate-700 whitespace-pre-line leading-relaxed">{sec.content}</p>
        </section>
      ))}
    </div>
  );
};

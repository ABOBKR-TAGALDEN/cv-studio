import React from 'react';
import type { CVData, CVDesign } from '../../types/cv';
import { Mail, Phone, MapPin, Globe, Award, Briefcase, GraduationCap, Code2, Sparkles, Languages } from 'lucide-react';

interface TemplateProps {
  data: CVData;
  design: CVDesign;
}

export const CreativeTemplate: React.FC<TemplateProps> = ({ data, design }) => {
  const { personalInfo, experiences, education, skills, projects, certifications, languages, customSections } = data;
  const isRTL = design.direction === 'rtl';
  const hidden = design.hiddenSections || {};

  const spacingGap = design.spacing === 'compact' ? 'gap-3.5' : design.spacing === 'relaxed' ? 'gap-6' : 'gap-5';
  const paddingClass = design.spacing === 'compact' ? 'p-5' : design.spacing === 'relaxed' ? 'p-8' : 'p-6';
  const textSize = design.fontSize === 'compact' ? 'text-[11px]' : design.fontSize === 'relaxed' ? 'text-[13px]' : 'text-xs';

  return (
    <div
      className={`w-full bg-[#fafbfc] text-slate-800 min-h-[297mm] flex flex-col ${textSize}`}
      style={{
        direction: design.direction,
        fontFamily: design.fontFamily === 'cairo' ? 'Cairo, sans-serif' :
                    design.fontFamily === 'tajawal' ? 'Tajawal, sans-serif' :
                    design.fontFamily === 'ibm-plex' ? 'IBM Plex Sans Arabic, sans-serif' :
                    design.fontFamily === 'inter' ? 'Inter, sans-serif' : 'Outfit, sans-serif',
      }}
    >
      {/* Dynamic Header */}
      <header
        className="p-6 sm:p-7 text-white relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${design.primaryColor} 0%, ${design.secondaryColor || '#1e293b'} 100%)`
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            {design.showPhoto && personalInfo.avatarUrl && !hidden.photo && (
              <img
                src={personalInfo.avatarUrl}
                alt={personalInfo.fullName}
                className={`object-cover border-4 border-white/40 shadow-xl shrink-0 ${
                  design.photoShape === 'circle' ? 'rounded-full' :
                  design.photoShape === 'rounded' ? 'rounded-3xl' : 'rounded-none'
                }`}
                style={{ width: `${design.photoSize}px`, height: `${design.photoSize}px` }}
              />
            )}
            <div className="space-y-0.5 text-center md:text-start">
              <h1 className="text-3xl font-extrabold tracking-tight drop-shadow-sm">
                {personalInfo.fullName || (isRTL ? 'الاسم الكامل' : 'Full Name')}
              </h1>
              <p className="text-white/90 text-sm font-semibold tracking-wide">
                {personalInfo.jobTitle || (isRTL ? 'المسمى الإبداعي والوظيفي' : 'Creative / Tech Professional')}
              </p>
            </div>
          </div>

          {/* Quick contact badge */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/15 text-[11px] text-white/90 space-y-1 shrink-0 min-w-[190px]">
            {personalInfo.email && (
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 opacity-75" />
                <span>{personalInfo.email}</span>
              </div>
            )}
            {personalInfo.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 opacity-75" />
                <span dir="ltr">{personalInfo.phone}</span>
              </div>
            )}
            {personalInfo.location && (
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 opacity-75" />
                <span>{personalInfo.location}</span>
              </div>
            )}
            {(personalInfo.website || personalInfo.linkedin) && (
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 opacity-75" />
                <span>{(personalInfo.website || personalInfo.linkedin)?.replace(/^https?:\/\//, '')}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Body Content */}
      <div className={`${paddingClass} grid grid-cols-12 gap-5 flex-1`}>
        {/* Main Column (8 cols) */}
        <div className={`col-span-8 flex flex-col ${spacingGap}`}>
          {/* Summary */}
          {!hidden.summary && personalInfo.summary && (
            <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-100">
              <div className="flex items-center gap-1.5 mb-1.5 font-bold text-xs uppercase tracking-wider" style={{ color: design.primaryColor }}>
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isRTL ? 'عني وشغفي المهني' : 'About & Passion'}</span>
              </div>
              <p className="text-slate-600 leading-relaxed text-justify">
                {personalInfo.summary}
              </p>
            </div>
          )}

          {/* Experience Cards */}
          {!hidden.experience && experiences.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-xs" style={{ color: design.primaryColor }}>
                <Briefcase className="w-4 h-4" />
                <span>{isRTL ? 'رحلتي المهنية والخبرات' : 'Career Journey'}</span>
              </div>

              <div className="space-y-2.5">
                {experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="bg-white p-3.5 rounded-xl border border-slate-100 shadow-2xs relative overflow-hidden"
                  >
                    <div
                      className="absolute top-0 bottom-0 w-1 start-0"
                      style={{ backgroundColor: design.primaryColor }}
                    />
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-slate-800 text-xs sm:text-sm">{exp.role}</h4>
                        <div className="text-[11px] text-slate-500 font-semibold">{exp.company} {exp.location && `• ${exp.location}`}</div>
                      </div>
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: `${design.primaryColor}15`, color: design.primaryColor }}
                      >
                        {exp.startDate} - {exp.current ? (isRTL ? 'الآن' : 'Present') : exp.endDate}
                      </span>
                    </div>

                    {exp.description && (
                      <p className="text-slate-600 mt-1.5 leading-relaxed">{exp.description}</p>
                    )}

                    {exp.achievements && exp.achievements.length > 0 && (
                      <ul className="mt-1.5 space-y-1 list-disc list-inside text-slate-600">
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

          {/* Projects */}
          {!hidden.projects && projects.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-xs" style={{ color: design.primaryColor }}>
                <Code2 className="w-4 h-4" />
                <span>{isRTL ? 'أبرز الابتكارات والمشاريع' : 'Featured Projects'}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {projects.map((proj) => (
                  <div key={proj.id} className="bg-white p-3 rounded-xl border border-slate-100 shadow-2xs space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-xs text-slate-800">{proj.name}</span>
                      {proj.link && (
                        <span className="text-[10px] text-blue-600 font-medium underline">
                          {proj.link.replace(/^https?:\/\//, '')}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600 line-clamp-3 leading-relaxed text-[11px]">
                      {proj.description}
                    </p>
                    {proj.technologies && (
                      <div className="flex flex-wrap gap-1">
                        {proj.technologies.map((t, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] px-1.5 py-px rounded-md font-medium"
                            style={{ backgroundColor: `${design.primaryColor}10`, color: design.primaryColor }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar Column (4 cols) */}
        <div className={`col-span-4 flex flex-col ${spacingGap}`}>
          {/* Skills */}
          {!hidden.skills && skills.length > 0 && (
            <div className="bg-white p-3.5 rounded-xl shadow-xs border border-slate-100 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-xs uppercase" style={{ color: design.primaryColor }}>
                <Code2 className="w-4 h-4" />
                <span>{isRTL ? 'المهارات والتقنيات' : 'Skills & Tools'}</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {skills.map((s) => (
                  <div
                    key={s.id}
                    className="p-1.5 rounded-lg font-medium border border-slate-200 bg-slate-50 text-slate-700 flex items-center justify-between w-full"
                  >
                    <span>{s.name}</span>
                    <span className="text-[10px] text-slate-400">
                      {'★'.repeat(s.level)}{'☆'.repeat(5 - s.level)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {!hidden.education && education.length > 0 && (
            <div className="bg-white p-3.5 rounded-xl shadow-xs border border-slate-100 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-xs uppercase" style={{ color: design.primaryColor }}>
                <GraduationCap className="w-4 h-4" />
                <span>{isRTL ? 'المؤهلات العلمية' : 'Education'}</span>
              </div>
              <div className="space-y-2">
                {education.map((e) => (
                  <div key={e.id} className="space-y-0.5">
                    <div className="font-bold text-slate-800">{e.degree} {e.field}</div>
                    <div className="text-slate-500 font-medium">{e.institution}</div>
                    <div className="text-slate-400 text-[11px]">{e.startDate} - {e.endDate}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {!hidden.certifications && certifications.length > 0 && (
            <div className="bg-white p-3.5 rounded-xl shadow-xs border border-slate-100 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-xs uppercase" style={{ color: design.primaryColor }}>
                <Award className="w-4 h-4" />
                <span>{isRTL ? 'الشهادات والاعتمادات' : 'Certifications'}</span>
              </div>
              <div className="space-y-1.5">
                {certifications.map((c) => (
                  <div key={c.id} className="space-y-0.5">
                    <div className="font-bold text-slate-800">{c.name}</div>
                    <div className="text-slate-500 text-[11px]">{c.issuer} ({c.date})</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {!hidden.languages && languages.length > 0 && (
            <div className="bg-white p-3.5 rounded-xl shadow-xs border border-slate-100 space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-xs uppercase" style={{ color: design.primaryColor }}>
                <Languages className="w-4 h-4" />
                <span>{isRTL ? 'اللغات' : 'Languages'}</span>
              </div>
              <div className="space-y-1">
                {languages.map((l) => (
                  <div key={l.id} className="flex justify-between items-center">
                    <span className="font-semibold text-slate-700">{l.name}</span>
                    <span className="text-[11px] text-slate-500">{l.level}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Custom Sections */}
          {customSections && customSections.map((sec) => (
            <div key={sec.id} className="bg-white p-3.5 rounded-xl shadow-xs border border-slate-100 space-y-1">
              <div className="font-bold text-xs uppercase" style={{ color: design.primaryColor }}>
                {sec.title}
              </div>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">{sec.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

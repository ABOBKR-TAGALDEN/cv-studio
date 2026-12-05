import React from 'react';
import type { CVData, CVDesign } from '../../types/cv';
import { Mail, Phone, MapPin, Globe, Award, Briefcase, GraduationCap, Code2, Languages } from 'lucide-react';
import { LinkedinIcon, GithubIcon } from '../icons/SocialIcons';

interface TemplateProps {
  data: CVData;
  design: CVDesign;
}

export const ModernTemplate: React.FC<TemplateProps> = ({ data, design }) => {
  const { personalInfo, experiences, education, skills, projects, certifications, languages, customSections } = data;
  const isRTL = design.direction === 'rtl';
  const hidden = design.hiddenSections || {};

  const spacingGap = design.spacing === 'compact' ? 'gap-3.5' : design.spacing === 'relaxed' ? 'gap-7' : 'gap-5';
  const paddingClass = design.spacing === 'compact' ? 'p-5' : design.spacing === 'relaxed' ? 'p-8' : 'p-6';
  const textSize = design.fontSize === 'compact' ? 'text-[11px]' : design.fontSize === 'relaxed' ? 'text-[13px]' : 'text-xs';

  return (
    <div
      className={`w-full bg-white text-slate-800 shadow-sm min-h-[297mm] flex flex-row ${textSize}`}
      style={{
        direction: design.direction,
        fontFamily: design.fontFamily === 'cairo' ? 'Cairo, sans-serif' :
                    design.fontFamily === 'tajawal' ? 'Tajawal, sans-serif' :
                    design.fontFamily === 'ibm-plex' ? 'IBM Plex Sans Arabic, sans-serif' :
                    design.fontFamily === 'inter' ? 'Inter, sans-serif' : 'Outfit, sans-serif',
      }}
    >
      {/* Sidebar (34% width) */}
      <aside
        className={`w-[34%] ${paddingClass} text-white flex flex-col ${spacingGap} shrink-0`}
        style={{ backgroundColor: design.primaryColor }}
      >
        {/* Avatar */}
        {design.showPhoto && personalInfo.avatarUrl && !hidden.photo && (
          <div className="flex justify-center mb-1">
            <img
              src={personalInfo.avatarUrl}
              alt={personalInfo.fullName}
              className={`object-cover border-4 border-white/20 shadow-md ${
                design.photoShape === 'circle' ? 'rounded-full' :
                design.photoShape === 'rounded' ? 'rounded-2xl' : 'rounded-none'
              }`}
              style={{ width: `${design.photoSize}px`, height: `${design.photoSize}px` }}
            />
          </div>
        )}

        {/* Contact Info */}
        <section className="space-y-2.5 leading-relaxed">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white/80 border-b border-white/20 pb-1.5 flex items-center gap-2">
            <span>{isRTL ? 'بيانات التواصل' : 'Contact'}</span>
          </h3>

          {personalInfo.email && (
            <div className="flex items-center gap-2.5 break-all">
              <Mail className="w-3.5 h-3.5 shrink-0 opacity-80" />
              <span>{personalInfo.email}</span>
            </div>
          )}

          {personalInfo.phone && (
            <div className="flex items-center gap-2.5">
              <Phone className="w-3.5 h-3.5 shrink-0 opacity-80" />
              <span dir="ltr" className={isRTL ? 'text-right' : ''}>{personalInfo.phone}</span>
            </div>
          )}

          {personalInfo.location && (
            <div className="flex items-center gap-2.5">
              <MapPin className="w-3.5 h-3.5 shrink-0 opacity-80" />
              <span>{personalInfo.location}</span>
            </div>
          )}

          {personalInfo.website && (
            <div className="flex items-center gap-2.5 break-all">
              <Globe className="w-3.5 h-3.5 shrink-0 opacity-80" />
              <span>{personalInfo.website.replace(/^https?:\/\//, '')}</span>
            </div>
          )}

          {personalInfo.linkedin && (
            <div className="flex items-center gap-2.5 break-all">
              <LinkedinIcon className="w-3.5 h-3.5 shrink-0 opacity-80" />
              <span>{personalInfo.linkedin}</span>
            </div>
          )}

          {personalInfo.github && (
            <div className="flex items-center gap-2.5 break-all">
              <GithubIcon className="w-3.5 h-3.5 shrink-0 opacity-80" />
              <span>{personalInfo.github}</span>
            </div>
          )}
        </section>

        {/* Education in sidebar */}
        {!hidden.education && education.length > 0 && (
          <section className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white/80 border-b border-white/20 pb-1.5 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 opacity-90" />
              <span>{isRTL ? 'التعليم' : 'Education'}</span>
            </h3>
            {education.map((edu) => (
              <div key={edu.id} className="space-y-0.5">
                <div className="font-bold text-white text-xs">{edu.degree} {edu.field && `في ${edu.field}`}</div>
                <div className="text-white/80">{edu.institution}</div>
                <div className="text-[11px] text-white/60">
                  {edu.startDate} - {edu.current ? (isRTL ? 'الآن' : 'Present') : edu.endDate}
                  {edu.location && ` • ${edu.location}`}
                </div>
                {edu.gpa && <div className="text-[11px] text-white/90 font-medium">{edu.gpa}</div>}
              </div>
            ))}
          </section>
        )}

        {/* Skills */}
        {!hidden.skills && skills.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white/80 border-b border-white/20 pb-1.5 flex items-center gap-2">
              <Code2 className="w-4 h-4 opacity-90" />
              <span>{isRTL ? 'المهارات' : 'Skills'}</span>
            </h3>
            <div className="flex flex-col gap-1.5">
              {skills.map((skill) => (
                <div key={skill.id} className="space-y-0.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-white/95">{skill.name}</span>
                  </div>
                  <div className="h-1.5 bg-black/20 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-white rounded-full transition-all duration-300"
                      style={{ width: `${(skill.level / 5) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Languages */}
        {!hidden.languages && languages.length > 0 && (
          <section className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white/80 border-b border-white/20 pb-1.5 flex items-center gap-2">
              <Languages className="w-4 h-4 opacity-90" />
              <span>{isRTL ? 'اللغات' : 'Languages'}</span>
            </h3>
            <div className="space-y-1">
              {languages.map((lang) => (
                <div key={lang.id} className="flex justify-between text-xs">
                  <span className="font-semibold text-white/95">{lang.name}</span>
                  <span className="text-white/70 text-[11px]">{lang.level}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications in sidebar */}
        {!hidden.certifications && certifications.length > 0 && (
          <section className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white/80 border-b border-white/20 pb-1.5 flex items-center gap-2">
              <Award className="w-4 h-4 opacity-90" />
              <span>{isRTL ? 'الشهادات المهنية' : 'Certifications'}</span>
            </h3>
            <div className="space-y-1.5">
              {certifications.map((cert) => (
                <div key={cert.id} className="space-y-0.5">
                  <div className="font-semibold text-white text-xs">{cert.name}</div>
                  <div className="text-white/75 text-[11px]">{cert.issuer} ({cert.date})</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </aside>

      {/* Main Content (66% width) */}
      <div className={`w-[66%] ${paddingClass} flex flex-col ${spacingGap}`}>
        {/* Header Name & Title */}
        <header className="border-b border-slate-100 pb-4">
          <h1
            className="text-3xl font-extrabold tracking-tight"
            style={{ color: design.primaryColor }}
          >
            {personalInfo.fullName || (isRTL ? 'الاسم الكامل' : 'Your Full Name')}
          </h1>
          <h2 className="text-base font-semibold text-slate-500 mt-0.5">
            {personalInfo.jobTitle || (isRTL ? 'المسمى الوظيفي' : 'Target Job Title')}
          </h2>
        </header>

        {/* Summary */}
        {!hidden.summary && personalInfo.summary && (
          <section className="space-y-1.5">
            <h3
              className="text-xs font-bold uppercase tracking-wider flex items-center gap-2"
              style={{ color: design.primaryColor }}
            >
              <span>{isRTL ? 'النبذة المهنية' : 'Professional Summary'}</span>
            </h3>
            <p className="text-slate-600 leading-relaxed text-justify">
              {personalInfo.summary}
            </p>
          </section>
        )}

        {/* Work Experience */}
        {!hidden.experience && experiences.length > 0 && (
          <section className="space-y-3">
            <h3
              className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-1"
              style={{ color: design.primaryColor }}
            >
              <Briefcase className="w-4 h-4" />
              <span>{isRTL ? 'الخبرات المهنية' : 'Work Experience'}</span>
            </h3>

            <div className={`space-y-4`}>
              {experiences.map((exp) => (
                <div key={exp.id} className="relative pl-3 rtl:pl-0 rtl:pr-3 border-l-2 rtl:border-l-0 rtl:border-r-2 border-slate-200">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs sm:text-sm">{exp.role}</h4>
                      <div className="text-xs font-semibold text-slate-600">{exp.company} {exp.location && `• ${exp.location}`}</div>
                    </div>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 shrink-0">
                      {exp.startDate} - {exp.current ? (isRTL ? 'الآن' : 'Present') : exp.endDate}
                    </span>
                  </div>

                  {exp.description && (
                    <p className="text-slate-600 mt-1 leading-relaxed">
                      {exp.description}
                    </p>
                  )}

                  {exp.achievements && exp.achievements.length > 0 && (
                    <ul className="mt-1.5 space-y-1 list-disc list-inside text-slate-600">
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

        {/* Projects */}
        {!hidden.projects && projects.length > 0 && (
          <section className="space-y-2.5">
            <h3
              className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b border-slate-200 pb-1"
              style={{ color: design.primaryColor }}
            >
              <Code2 className="w-4 h-4" />
              <span>{isRTL ? 'أبرز المشاريع' : 'Key Projects'}</span>
            </h3>

            <div className="grid grid-cols-1 gap-2.5">
              {projects.map((proj) => (
                <div key={proj.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-150 space-y-1">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-slate-800 text-xs">{proj.name}</h4>
                    {proj.link && (
                      <span className="text-[10px] text-blue-600 font-medium underline">
                        {proj.link.replace(/^https?:\/\//, '')}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-600 leading-relaxed text-[11px]">
                    {proj.description}
                  </p>
                  {proj.technologies && proj.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {proj.technologies.map((t, i) => (
                        <span key={i} className="text-[10px] bg-white border border-slate-200 text-slate-700 px-1.5 py-px rounded">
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

        {/* Custom sections */}
        {customSections && customSections.map((sec) => (
          <section key={sec.id} className="space-y-1.5">
            <h3
              className="text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-1"
              style={{ color: design.primaryColor }}
            >
              {sec.title}
            </h3>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line">
              {sec.content}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
};

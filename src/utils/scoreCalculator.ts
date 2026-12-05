import type { CVData } from '../types/cv';

export interface ScoreItem {
  id: string;
  titleAr: string;
  titleEn: string;
  points: number;
  maxPoints: number;
  status: 'passed' | 'warning' | 'missing';
  tipAr: string;
  tipEn: string;
  targetTab: string;
}

export interface CVScoreResult {
  score: number;
  ratingAr: string;
  ratingEn: string;
  ratingColor: string;
  items: ScoreItem[];
}

export function calculateCVScore(data: CVData): CVScoreResult {
  const items: ScoreItem[] = [];

  // 1. Personal Info Check
  const { fullName, jobTitle, email, phone, location, linkedin, website, summary } = data.personalInfo;
  const hasBasicContact = !!(fullName && jobTitle && email && phone && location);
  items.push({
    id: 'contact',
    titleAr: 'المعلومات الشخصية وبيانات التواصل الأساسية',
    titleEn: 'Basic Contact & Personal Info',
    points: hasBasicContact ? 20 : fullName && email ? 10 : 0,
    maxPoints: 20,
    status: hasBasicContact ? 'passed' : fullName && email ? 'warning' : 'missing',
    tipAr: hasBasicContact
      ? 'بيانات التواصل مكتملة ومثالية لأنظمة التوظيف.'
      : 'تأكد من كتابة الاسم الكامل، المسمى الوظيفي، البريد، الهاتف والمدينة.',
    tipEn: hasBasicContact
      ? 'Complete contact information.'
      : 'Ensure full name, job title, email, phone, and city are filled.',
    targetTab: 'personal'
  });

  // 2. Professional Summary
  const summaryLength = (summary || '').trim().split(/\s+/).filter(Boolean).length;
  const summaryPassed = summaryLength >= 25;
  const summaryWarning = summaryLength > 5 && summaryLength < 25;
  items.push({
    id: 'summary',
    titleAr: 'النبذة المهنية (Executive Summary)',
    titleEn: 'Professional Summary',
    points: summaryPassed ? 15 : summaryWarning ? 8 : 0,
    maxPoints: 15,
    status: summaryPassed ? 'passed' : summaryWarning ? 'warning' : 'missing',
    tipAr: summaryPassed
      ? 'نبذة مهنية غنية ومقنعة (أكثر من 25 كلمة).'
      : 'اكتب ملخصاً احترافياً من 40 إلى 90 كلمة يبرز خبرتك ونقاط قوتك وأهم إنجاز.',
    tipEn: summaryPassed
      ? 'Compelling professional summary.'
      : 'Write 40–90 words covering your experience, strengths and a key proof point.',
    targetTab: 'personal'
  });

  // 3. Work Experience & Achievements
  const expCount = data.experiences.length;
  const totalBullets = data.experiences.reduce((acc, exp) => acc + (exp.achievements?.filter(Boolean).length || 0), 0);
  const expPassed = expCount >= 1 && totalBullets >= 2;
  const expWarning = expCount >= 1;
  items.push({
    id: 'experience',
    titleAr: 'الخبرات العملية والإنجازات الرقمية',
    titleEn: 'Work Experience & Key Achievements',
    points: expPassed ? 25 : expWarning ? 15 : 0,
    maxPoints: 25,
    status: expPassed ? 'passed' : expWarning ? 'warning' : 'missing',
    tipAr: expPassed
      ? 'تم تضمين خبرات مهنية مدعومة بنقاط إنجاز واضحة.'
      : 'أضف خبرات سابقة مع نقاط نقطية (Bullet Points) توضح نتائج وإنجازات بالأرقام.',
    tipEn: expPassed
      ? 'Solid work experience with bulleted achievements.'
      : 'Add experience records with measurable achievement bullet points.',
    targetTab: 'experience'
  });

  // 4. Skills Density
  const skillCount = data.skills.length;
  const skillsPassed = skillCount >= 6;
  const skillsWarning = skillCount >= 3;
  items.push({
    id: 'skills',
    titleAr: 'المهارات والكفاءات التقنية والشخصية',
    titleEn: 'Core Competencies & Skills',
    points: skillsPassed ? 15 : skillsWarning ? 8 : 0,
    maxPoints: 15,
    status: skillsPassed ? 'passed' : skillsWarning ? 'warning' : 'missing',
    tipAr: skillsPassed
      ? `رائع! لديك ${skillCount} مهارات مسجلة مما يعزز مطابقة الكلمات المفتاحية بالـ ATS.`
      : 'يُفضل إضافة 6 مهارات على الأقل (مزيج بين التقنية والشخصية) لزيادة قوة الـ CV.',
    tipEn: skillsPassed
      ? `Great! You have ${skillCount} skills added.`
      : 'Aim for at least 6 relevant technical and soft skills.',
    targetTab: 'skills'
  });

  // 5. Education
  const eduCount = data.education.length;
  items.push({
    id: 'education',
    titleAr: 'المؤهلات العلمية والأكاديمية',
    titleEn: 'Education & Degrees',
    points: eduCount >= 1 ? 15 : 0,
    maxPoints: 15,
    status: eduCount >= 1 ? 'passed' : 'missing',
    tipAr: eduCount >= 1 ? 'المؤهل التعليمي مسجل بنجاح.' : 'أضف شهادتك الجامعية أو مؤهلك العلمي الأخير.',
    tipEn: eduCount >= 1 ? 'Educational background provided.' : 'Add your highest education degree.',
    targetTab: 'education'
  });

  // 6. Online Presence & Portfolio
  const hasLinks = !!(linkedin || website || data.personalInfo.github || data.projects.length > 0);
  items.push({
    id: 'portfolio',
    titleAr: 'روابط الأعمال والملف المهني (LinkedIn / Portfolio)',
    titleEn: 'Online Portfolio & LinkedIn',
    points: hasLinks ? 10 : 0,
    maxPoints: 10,
    status: hasLinks ? 'passed' : 'warning',
    tipAr: hasLinks
      ? 'الروابط الرقمية تزيد ثقة مسؤولي التوظيف وفرص التواصل.'
      : 'أضف رابط LinkedIn أو معرض أعمال أو مشاريع يمكن لمسؤول التوظيف الاطلاع عليها.',
    tipEn: hasLinks ? 'Portfolio / LinkedIn linked.' : 'Add a LinkedIn profile, portfolio or projects a recruiter can check.',
    targetTab: 'personal'
  });

  const totalPoints = items.reduce((sum, item) => sum + item.points, 0);

  let ratingAr = 'بحاجة لتحسين';
  let ratingEn = 'Needs Work';
  let ratingColor = '#ef4444'; // Red

  if (totalPoints >= 85) {
    ratingAr = 'سيرة ذاتية قوية وممتازة';
    ratingEn = 'Excellent & ATS-Ready';
    ratingColor = '#10b981'; // Emerald
  } else if (totalPoints >= 65) {
    ratingAr = 'جيد جداً وجاهز للتقديم';
    ratingEn = 'Very Good';
    ratingColor = '#6366f1'; // Indigo
  } else if (totalPoints >= 45) {
    ratingAr = 'مستوى متوسط - قابل للتحسين';
    ratingEn = 'Fair - Can Improve';
    ratingColor = '#f59e0b'; // Amber
  }

  return {
    score: totalPoints,
    ratingAr,
    ratingEn,
    ratingColor,
    items
  };
}

/** Maps a score to a semantic UI tone. */
export function scoreTone(score: number): 'success' | 'accent' | 'warning' | 'danger' {
  if (score >= 85) return 'success';
  if (score >= 65) return 'accent';
  if (score >= 45) return 'warning';
  return 'danger';
}

import type { CVData, CVDesign } from '../types/cv';

export const defaultArabicCV: CVData = {
  personalInfo: {
    fullName: 'أحمد محمود العلي',
    jobTitle: 'مهندس برمجيات أول وتطبيقات سحابية',
    email: 'ahmed.ali@example.com',
    phone: '+966 50 123 4567',
    location: 'الرياض، المملكة العربية السعودية',
    website: 'https://ahmedali.dev',
    linkedin: 'linkedin.com/in/ahmedali',
    github: 'github.com/ahmedali',
    summary: 'مهندس برمجيات شغوف ومحترف بخبرة تتجاوز 6 سنوات في تصميم وبناء تطبيقات الويب الحديثة وحلول السحابة القابلة للتوسع. أتقن بناء الواجهات السلسة بنظام React وأنظمة الواجهات الخلفية باستخدام Node.js و Go. متمكن في قيادة الفرق البرمجية وتطبيق أفضل ممارسات CI/CD والأمن الرقمي.',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&h=400&q=80',
  },
  experiences: [
    {
      id: 'exp-1',
      role: 'مهندس برمجيات أول (Senior Software Engineer)',
      company: 'شركة التقنية المتقدمة للحلول الرقمية',
      location: 'الرياض',
      startDate: '2022',
      endDate: 'الآن',
      current: true,
      description: 'قيادة فريق تطوير الأنظمة السحابية والمنصات المالية للتجارة الإلكترونية.',
      achievements: [
        'إعادة بناء معمارية النظام لتعتمد على Microservices مما قلل وقت الاستجابة بنسبة 40%.',
        'قيادة فريق مكون من 7 مطورين وإدارة دورة حياة تطوير البرمجيات بنهج Agile.',
        'تصميم وبناء نظام دفع رقمي يتعامل مع أكثر من 100,000 معاملة يومية بأمان عالي.'
      ]
    },
    {
      id: 'exp-2',
      role: 'مطور واجهات أمامية متقدم (Frontend Developer)',
      company: 'منصة آفاق الرقمية',
      location: 'دبي / عن بُعد',
      startDate: '2019',
      endDate: '2022',
      current: false,
      description: 'تطوير لوحات التحكم والواجهات التفاعلية لمنصة تعليمية تخدم آلاف المستخدمين.',
      achievements: [
        'تحسين أداء صفحات الويب (LCP & Core Web Vitals) وتحقيق نسبة 95+ على Google Lighthouse.',
        'إنشاء مكتبة مكونات تفاعلية قابلة لإعادة الاستخدام باستخدام React و TypeScript و Tailwind CSS.',
        'دمج اختبارات الوحدة واختبارات التكامل باستخدام Vitest و Playwright.'
      ]
    }
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'بكالوريوس',
      field: 'علوم الحاسب والمعلومات',
      institution: 'جامعة الملك سعود',
      location: 'الرياض',
      startDate: '2015',
      endDate: '2019',
      current: false,
      gpa: '4.85 / 5.0 (مرتبة الشرف الأولى)',
      description: 'التركيز على خوارزميات الذكاء الاصطناعي وهندسة البرمجيات.'
    }
  ],
  skills: [
    { id: 'sk-1', name: 'React.js & Next.js', level: 5, category: 'تقنيات الويب' },
    { id: 'sk-2', name: 'TypeScript & JavaScript', level: 5, category: 'تقنيات الويب' },
    { id: 'sk-3', name: 'Node.js & Express / NestJS', level: 4, category: 'الواجهة الخلفية' },
    { id: 'sk-4', name: 'PostgreSQL & MongoDB', level: 4, category: 'قواعد البيانات' },
    { id: 'sk-5', name: 'Docker & Kubernetes & AWS', level: 4, category: 'السحابة والـ DevOps' },
    { id: 'sk-6', name: 'Tailwind CSS & UI/UX', level: 5, category: 'التصميم' },
    { id: 'sk-7', name: 'حل المشكلات والتفكير التحليلي', level: 5, category: 'مهارات عامة' },
    { id: 'sk-8', name: 'إدارة الفرق والتوجيه الفني', level: 4, category: 'مهارات عامة' }
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'منصة التجارة الإلكترونية السحابية',
      link: 'https://github.com/example/ecommerce',
      github: 'github.com/ahmedali/ecommerce',
      description: 'منصة تجارة متكاملة تدعم تعدد المتاجر، بوابات الدفع، وإدارة المخزون الفوري.',
      technologies: ['React', 'Next.js', 'PostgreSQL', 'Stripe', 'Redis']
    },
    {
      id: 'proj-2',
      name: 'نظام إدارة المشاريع الذكي',
      link: 'https://example.com/project-hub',
      github: 'github.com/ahmedali/proj-manager',
      description: 'أداة تعاونية للفرق البرمجية تدعم تتبع المهام بالزمن الفعلي والتنبيهات الذكية.',
      technologies: ['TypeScript', 'Node.js', 'Socket.io', 'Tailwind']
    }
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Certified Solutions Architect – Associate',
      issuer: 'Amazon Web Services',
      date: '2023',
      link: 'https://aws.amazon.com'
    },
    {
      id: 'cert-2',
      name: 'Meta Front-End Developer Professional Certificate',
      issuer: 'Coursera / Meta',
      date: '2021',
      link: 'https://coursera.org'
    }
  ],
  languages: [
    { id: 'lang-1', name: 'العربية', level: 'اللغة الأم' },
    { id: 'lang-2', name: 'الإنجليزية', level: 'طلاقة واحترافية كاملة (C1/C2)' }
  ],
  customSections: []
};

export const defaultEnglishCV: CVData = {
  personalInfo: {
    fullName: 'Alex Morgan',
    jobTitle: 'Senior Full Stack Software Engineer',
    email: 'alex.morgan@example.com',
    phone: '+1 (555) 349-2810',
    location: 'San Francisco, CA (Open to Remote)',
    website: 'https://alexmorgan.dev',
    linkedin: 'linkedin.com/in/alexmorgan',
    github: 'github.com/alexmorgan',
    summary: 'Results-driven Senior Software Engineer with 6+ years of experience architecting and shipping mission-critical distributed web applications. Expert in TypeScript, React, Node.js, and cloud native architectures on AWS. Demonstrated track record of scaling high-traffic systems, accelerating team delivery velocity, and advocating for clean, maintainable code.',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&h=400&q=80',
  },
  experiences: [
    {
      id: 'exp-1',
      role: 'Senior Software Engineer',
      company: 'Starlight Tech Solutions',
      location: 'San Francisco, CA',
      startDate: '2022',
      endDate: 'Present',
      current: true,
      description: 'Lead engineering initiatives for our core cloud infrastructure and real-time collaboration suite.',
      achievements: [
        'Re-architected monolithic API into microservices, boosting throughput by 45% and reducing p99 latency to under 60ms.',
        'Mentored 6 junior/mid engineers and established standardized CI/CD pipelines cut release cycles from weeks to daily.',
        'Engineered real-time data sync pipeline processing over 5M events per day using Kafka and WebSockets.'
      ]
    },
    {
      id: 'exp-2',
      role: 'Full Stack Developer',
      company: 'Apex Digital Labs',
      location: 'Austin, TX',
      startDate: '2019',
      endDate: '2022',
      current: false,
      description: 'Built high-converting customer-facing web applications and analytics dashboards.',
      achievements: [
        'Spearheaded design system adoption with React, TypeScript, and Tailwind, decreasing UI bug tickets by 35%.',
        'Implemented automated end-to-end testing with Cypress and Vitest, raising code coverage to 92%.',
        'Optimized core web vitals resulting in a 24% increase in user retention and search traffic.'
      ]
    }
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'B.S. in Computer Science',
      field: 'Software Engineering & Distributed Systems',
      institution: 'University of California, Berkeley',
      location: 'Berkeley, CA',
      startDate: '2015',
      endDate: '2019',
      current: false,
      gpa: '3.9 / 4.0 (Magna Cum Laude)',
      description: 'Focused on algorithms, software architecture, and network security.'
    }
  ],
  skills: [
    { id: 'sk-1', name: 'React & Next.js', level: 5, category: 'Frontend' },
    { id: 'sk-2', name: 'TypeScript & JavaScript', level: 5, category: 'Languages' },
    { id: 'sk-3', name: 'Node.js, Express & NestJS', level: 5, category: 'Backend' },
    { id: 'sk-4', name: 'PostgreSQL & Redis', level: 4, category: 'Databases' },
    { id: 'sk-5', name: 'Docker, Kubernetes & AWS', level: 4, category: 'DevOps & Cloud' },
    { id: 'sk-6', name: 'GraphQL & REST APIs', level: 5, category: 'Architecture' },
    { id: 'sk-7', name: 'System Design & Scalability', level: 5, category: 'Core' },
    { id: 'sk-8', name: 'Agile & Team Leadership', level: 4, category: 'Management' }
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'CloudCommerce Platform',
      link: 'https://github.com/example/cloud-commerce',
      github: 'github.com/alexmorgan/cloud-commerce',
      description: 'Modern headless commerce engine with multi-currency checkout, dynamic caching, and analytics.',
      technologies: ['Next.js', 'TypeScript', 'Node.js', 'Stripe', 'Redis']
    },
    {
      id: 'proj-2',
      name: 'OmniTask Collaborative Board',
      link: 'https://omnitask.dev',
      github: 'github.com/alexmorgan/omnitask',
      description: 'Real-time collaborative kanban board with instant notifications, drag-and-drop, and offline support.',
      technologies: ['React', 'WebSockets', 'Tailwind CSS', 'PostgreSQL']
    }
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Certified Solutions Architect – Associate',
      issuer: 'Amazon Web Services',
      date: '2023',
      link: 'https://aws.amazon.com'
    },
    {
      id: 'cert-2',
      name: 'Google Professional Cloud Developer',
      issuer: 'Google Cloud',
      date: '2022',
      link: 'https://cloud.google.com'
    }
  ],
  languages: [
    { id: 'lang-1', name: 'English', level: 'Native / Bilingual' },
    { id: 'lang-2', name: 'Arabic', level: 'Intermediate / Professional' }
  ],
  customSections: []
};

export const emptyCV: CVData = {
  personalInfo: {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
    github: '',
    summary: '',
    avatarUrl: ''
  },
  experiences: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  languages: [],
  customSections: []
};

export const defaultDesign: CVDesign = {
  template: 'modern',
  primaryColor: '#2563eb', // Royal Blue
  secondaryColor: '#1e293b',
  fontFamily: 'cairo',
  fontSize: 'normal',
  spacing: 'normal',
  margins: 'normal',
  showPhoto: true,
  photoShape: 'circle',
  photoSize: 100,
  direction: 'rtl'
};

export const COLOR_PALETTES = [
  { name: 'أزرق ملكي (Royal Blue)', value: '#2563eb', secondary: '#1e293b' },
  { name: 'كحلي ناعم (Navy Slate)', value: '#0f172a', secondary: '#334155' },
  { name: 'زمردي فاخر (Emerald Green)', value: '#059669', secondary: '#064e3b' },
  { name: 'تركواز عصري (Teal Cyan)', value: '#0891b2', secondary: '#155e75' },
  { name: 'بنفسجي ملكي (Royal Purple)', value: '#7c3aed', secondary: '#4c1d95' },
  { name: 'ياقوتي جذاب (Crimson Ruby)', value: '#dc2626', secondary: '#881337' },
  { name: 'عنابي وقور (Burgundy)', value: '#9f1239', secondary: '#4c0519' },
  { name: 'فحمي حديث (Modern Charcoal)', value: '#334155', secondary: '#1e293b' },
  { name: 'برونزي ذهبي (Warm Bronze)', value: '#d97706', secondary: '#78350f' },
];

export const FONT_OPTIONS = [
  { id: 'cairo', name: 'Cairo (القاهرة)', family: "'Cairo', sans-serif" },
  { id: 'tajawal', name: 'Tajawal (تجوال)', family: "'Tajawal', sans-serif" },
  { id: 'ibm-plex', name: 'IBM Plex Arabic', family: "'IBM Plex Sans Arabic', sans-serif" },
  { id: 'inter', name: 'Inter (لاتيني عصري)', family: "'Inter', sans-serif" },
  { id: 'outfit', name: 'Outfit (حديث)', family: "'Outfit', sans-serif" },
];

export const SUMMARY_SUGGESTIONS = [
  {
    role: 'مهندس برمجيات / مطور ويب',
    text: 'مهندس برمجيات شغوف ومحترف بخبرة واسعة في تصميم وبناء تطبيقات الويب الحديثة وحلول السحابة القابلة للتوسع. أتقن بناء الواجهات السلسة والأنظمة الخلفية الآمنة مع الالتزام بأعلى معايير جودة الكود وسرعة الأداء.'
  },
  {
    role: 'مصمم واجهات وتجربة المستخدم (UI/UX)',
    text: 'مصمم واجهات وتجربة مستخدم (UI/UX) مبتكر يركز على تحويل المشاكل المعقدة إلى تجارب رقمية بديهية وجمالية مبهجة. متمرس في أبحاث المستخدم، إنشاء النماذج الأولية، وبناء أنظمة التصميم المتكاملة (Design Systems).'
  },
  {
    role: 'أخصائي تسويق رقمي وإدارة الحملات',
    text: 'خبير تسويق رقمي ذو رؤية استراتيجية ونتائج مثبتة في تنمية المبيعات واكتساب العملاء عبر قنوات التسويق المتعددة وتحسين محركات البحث (SEO) والحملات الإعلانية الممولة مع تحليل دقيق لعائد الاستثمار (ROI).'
  },
  {
    role: 'مدير مشاريع محترف (Project Manager)',
    text: 'مدير مشاريع متمكن بخبرة في قيادة الفرق التقنية وإدارة المشاريع المعقدة من الفكرة حتى التسليم وفق منهجيات Agile و Scrum، مع الحفاظ الدقيق على الجداول الزمنية والميزانيات وإرضاء أصحاب المصلحة.'
  },
  {
    role: 'محاسب مالي ومحلل بيانات مالية',
    text: 'محاسب ومحلل مالي دقيق بخبرة قوية في إعداد القوائم المالية، الموازنات التقديرية، والتدقيق والامتثال للأنظمة والضرائب، مع مهارات متقدمة في أتمتة التقارير المالية والتحليل الإحصائي.'
  }
];

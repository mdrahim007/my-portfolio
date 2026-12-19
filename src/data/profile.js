// Single source of truth for every fact shown on the site.
// Numbers here are the only numbers the site shows.

export const person = {
  name: 'Md. Abdur Rahim',
  first: 'Md. Abdur',
  last: 'Rahim',
  title: 'Project Coordinator',
  intro:
    'I coordinate software, website and process projects at UY Systems, after three years coordinating a2i’s national myGov ITSM project from requirements to live support.',
  email: 'mdrahim.cse@gmail.com',
  phone: '+880 1722-108281',
  phoneHref: 'tel:+8801722108281',
  whatsapp: 'https://wa.me/8801722108281',
  linkedin: 'https://www.linkedin.com/in/abrahim007',
  linkedinLabel: 'linkedin.com/in/abrahim007',
  github: 'https://github.com/mdrahim007',
  // His profile on the company site, linked both ways so search engines tie the two together.
  companyPage: 'https://www.uysys.com/uy-family/md-abdur-rahim/',
  location: 'Dhaka, Bangladesh',
  now: { project: 'CMMI appraisal and in-house projects', client: 'UY Systems' },
  // What he's looking for next. On a promotion, change these two lines.
  openTo: 'project coordination and management roles',
  nextRole: 'Coordination or management',
  strengths: ['IT project management', 'business analysis', 'requirement gathering', 'ITSM and operations', 'team leadership'],
};

// How search engines and link previews describe the site. The page title and description are
// built from person.name, person.title and person.location, plus `does` below, so a promotion
// only needs person.title changed.
export const seo = {
  site: 'https://mdrahim.com',
  does: 'coordinating software, website and process projects after three years on a2i’s myGov ITSM',
  // Other ways people write the name, so a search for any of them leads here.
  alsoKnownAs: ['Abdur Rahim', 'Md Abdur Rahim', 'MD Rahim', 'M A Rahim'],
  // The picture link previews show (1200 × 630), and the portrait search engines can show.
  image: { src: '/og.jpg?v=2', w: 1200, h: 630 }, // bump v when the picture changes: link previews cache it by address
  photo: '/portrait@2x.webp',
};

// The first screen. Each headline line is fitted to the same width, so keep it to four short lines.
export const hero = {
  where: 'at UY Systems, based in Dhaka',
  headline: ['Abdur Rahim', 'keeps national', 'platforms', 'on track.'],
  lede: 'For five years I’ve coordinated Bangladesh’s e-government platforms, from the first requirements workshop to the support desk that answers after launch.',
};

// Section headlines that state facts. Update them with the figures below.
export const record = {
  title: 'Five years, two national platforms.',
  lede: 'Both built for a2i, the Bangladesh government’s digital transformation programme.',
};

export const work = {
  lede: 'Two national platforms I’ve coordinated or supported, and one product I built myself.',
};

export const figures = [
  { id: 'years', label: 'Years in IT delivery', value: 5, suffix: '+', note: 'Implementation, support and coordination', status: 'Ongoing' },
  { id: 'team', label: 'Team members coordinated', value: 25, suffix: '+', note: 'Support, implementation, QA and call centre', status: 'Led' },
  { id: 'sla', label: 'SLA compliance', value: 99, suffix: '%', note: 'Across support and call-centre teams', status: 'Target met' },
  { id: 'platforms', label: 'National government platforms', value: 2, suffix: '', note: 'myGov ITSM and the National Portal Framework', status: 'Live' },
];

export const philosophy =
  'My approach to leadership is simple: I guide projects from start to finish with clear, honest communication. Success comes from aligning stakeholders, gathering accurate requirements, and managing risks before they become issues.';

export const tools = [
  'National myGov Platform',
  'National Portal Framework',
  'Jira & Confluence',
  'ClickUp',
  'MS Excel (Advanced)',
  'WordPress',
  'OTRS Support System',
];

export const focus = [
  {
    title: 'Project lifecycle coordination',
    text: 'I manage workflows, resources and timelines so every phase of a software implementation stays on track.',
  },
  {
    title: 'Business analysis and requirements',
    text: 'I translate complex stakeholder needs into clear technical plans so the final product meets its goals.',
  },
  {
    title: 'Team leadership and mentoring',
    text: 'I guide cross-functional teams to keep standards high and hit project milestones.',
  },
];

// Oldest first. `end: null` means current.
export const roles = [
  {
    id: 'business-automation',
    role: 'Sr. Executive (Implementation & Support)',
    company: 'Business Automation Ltd.',
    project: 'National Portal Framework (a2i)',
    start: '2021-03',
    end: '2023-11',
    summary:
      'Mentored QA and support teams for the National Portal Framework (a2i), from onboarding government websites to user training and 24/7 technical support for officials.',
    bullets: [
      'Guided daily support tasks and mentored team members to keep the portal running smoothly.',
      'Handled manual testing of government website features against requirements.',
      'Managed incoming technical issues, fixing root causes to reduce future tickets.',
      'Wrote user guides and led hands-on training on the National Portal Framework.',
    ],
  },
  {
    id: 'uy-systems',
    role: 'Project Coordinator & Support Manager',
    company: 'UY Systems Ltd.',
    project: 'myGov ITSM Project (a2i)',
    start: '2023-12',
    end: '2026-10',
    summary:
      'Led the support, implementation and call-centre QA teams for the national myGov ITSM project (a2i), from requirement gathering to live operations and training.',
    bullets: [
      'Led the support, implementation and call-centre QA teams, managing daily schedules and resources.',
      'Implemented the myGov system for government offices: configuration, user onboarding and live support.',
      'Built reporting that gives executives and government stakeholders accurate updates on team performance and project health.',
      'Kept support and call-centre teams within every client Service Level Agreement.',
    ],
  },
  {
    id: 'uy-systems-now',
    role: 'Project Coordinator, also Business Development Manager',
    company: 'UY Systems Ltd.',
    project: 'CMMI appraisal and in-house projects',
    start: '2026-11',
    end: null,
    summary:
      'Coordinating UY Systems’ own projects since myGov ITSM ended: the renewed CMMI Development Maturity Level 3 appraisal and software and website projects, alongside business development.',
    bullets: [
      'Coordinated the full process of UY Systems’ renewed CMMI Development Maturity Level 3 appraisal.',
      'Coordinate software development and website projects for UY Systems, from requirements to delivery.',
      'As Business Development Manager, meet prospective clients to understand what they need.',
    ],
  },
];

// Only the highest degree, without a year.
export const education = [{ degree: 'B.Sc. in CSE', short: 'B.Sc. CSE', school: 'Asian University of Bangladesh' }];

export const projects = [
  {
    id: 'mygov',
    title: 'myGov system implementation and support',
    client: 'a2i, Government of Bangladesh',
    role: 'Project Coordinator & Support Manager',
    url: 'https://www.mygov.bd',
    urlLabel: 'mygov.bd',
    media: { kind: 'browser', src: '/work-mygov.webp', w: 1600, h: 1255, alt: 'The myGov homepage, a single window for government services' },
    steps: {
      overview:
        'The myGov platform, developed by a2i, turns manual government services into accessible digital ones. As the ITSM partner, my team managed the whole journey of bringing offline services online so citizens can use them from home.',
      challenge:
        'Complex, offline government procedures had to be digitised accurately. We collected legacy data, mapped out a clear implementation plan, and made sure the new workflow worked for both the public and government offices.',
      solution:
        'I led the end-to-end digitisation: my team gathered requirements from government offices, digitised services and validated them rigorously. Before launch we trained officials on exactly how to process the new applications.',
      impact:
        'Citizens get services they can use from anywhere. After launch we kept supporting users and trained officials, and reported feedback and insights to a2i so the platform kept improving.',
    },
  },
  {
    id: 'national-portal',
    title: 'National Portal onboarding and support',
    client: 'a2i, Government of Bangladesh',
    role: 'Sr. Executive (Implementation & Support)',
    url: 'https://dhaka.gov.bd',
    urlLabel: 'dhaka.gov.bd',
    media: { kind: 'scroll', src: '/work-national-portal-long.webp', w: 1280, h: 3913, alt: 'A full-length district portal page on the National Portal Framework' },
    steps: {
      overview:
        'The National Portal Framework by a2i gives every government office one standard website platform for public information. I managed the QA and support teams that onboarded new agencies and maintained the portal ecosystem.',
      challenge:
        'Unconnected government offices had to move onto a standard framework: accurate agency data, cloned site structures, validated new features, and officials able to manage their own content.',
      solution:
        'I mentored the teams running that pipeline. We collected office data, set up domains, cloned the portal structure and tested every function, then trained officials to update their portals themselves.',
      impact:
        'The national portal network grew, giving citizens reliable access to government information. After launch my teams provided 24/7 technical support to keep every portal running.',
    },
  },
  {
    id: 'mywallet',
    title: 'MyWallet, a private finance assistant',
    client: 'Personal product, Android',
    role: 'Android Developer',
    url: 'https://mywalletapp.online',
    urlLabel: 'mywalletapp.online',
    store: 'https://play.google.com/store/apps/details?id=com.mdrahim.mywallet',
    media: { kind: 'browser', src: '/work-mywallet.webp?v=2', w: 1600, h: 1369, alt: 'The MyWallet website at mywalletapp.online: "Know your money. Keep it yours." beside the app on a phone' },
    steps: {
      overview:
        'MyWallet is a local-first Android app that manages your whole financial life with on-device AI, serverless cloud sync and an offline-first NoSQL database.',
      challenge:
        'Most finance apps depend on back-end servers, which costs users privacy, adds latency and needs a constant internet connection.',
      solution:
        'I built it offline-first: ObjectBox for fast local storage, a custom on-device language model for understanding requests, and Google ML Kit for scanning receipts.',
      impact:
        'Users get a private finance suite with biometric protection, automatic Google Drive sync and conversational AI, with no third-party servers involved.',
    },
  },
];

export const methods = [
  {
    id: 'stakeholders',
    title: 'Stakeholder alignment framework',
    tag: 'Communication',
    description:
      'On national projects, miscommunication is the biggest risk. This framework maps who needs to know what, and when.',
    points: [
      'Audience matrix: technical teams, domain experts and stakeholders.',
      'Cadence: daily stand-ups, weekly reviews and executive briefings.',
      'Feedback loops: requirement changes captured without derailing timelines.',
    ],
    impact: 'Developers and clients move in the same direction.',
  },
  {
    id: 'escalation',
    title: 'SLA escalation and risk matrix',
    tag: 'Risk management',
    description:
      'For digital public services, downtime is not an option. This is my blueprint for spotting risk early and resolving issues fast.',
    points: [
      'Tiered workflows: clear rules for moving a ticket from L1 to core development.',
      'Trigger points: alerts for tickets approaching an SLA breach.',
      'Action plans: pre-agreed responses for critical outages.',
    ],
    impact: 'Teams act fast and consistently, keeping SLA compliance at 99%.',
  },
  {
    id: 'dashboard',
    title: 'Executive delivery dashboard',
    tag: 'Reporting',
    description:
      'Leadership needs to see project health at a glance. This dashboard turns sprint data into clear business signals.',
    points: [
      'Milestones: planned against actual delivery dates.',
      'Resources: team bandwidth and bottlenecks, spotted early.',
      'Quality: bug-fix rates and successful deployments.',
    ],
    impact: 'Transparent progress reports that build trust with executives and sponsors.',
  },
];

export const quote = {
  text:
    'Data-driven and deeply strategic. Md. Abdur Rahim knows exactly how to balance strict project timelines with the flexibility required to navigate complex, large-scale government technology deployments.',
  author: 'Md. Moniruzzaman, PMP',
  role: 'Project Director & CTO, UY Systems Ltd.',
};

export const about = [
  'With 5 years in high-stakes IT service delivery, I coordinate national-scale digital transformation. Having run front-line support and implementation for the myGov ITSM ecosystem and the National Portal, I bring a ground-level view of operations to project management.',
  "I don't just track timelines. I bridge complex business requirements and technical execution: aligning cross-functional teams, setting up transparent reporting and dealing with risks early, so software is delivered smoothly and sustainably.",
];

export const nav = [
  { href: '#story', label: 'Story' },
  { href: '#work', label: 'Work' },
  { href: '#method', label: 'Method' },
  { href: '#about', label: 'About' },
];

// The career, told on the map. Each chapter sets what the map shows.
export const chapters = [
  {
    id: 'portal',
    years: '2021 – 2023',
    place: 'Dhaka, then all 64 districts',
    title: 'From Dhaka, a website for every district.',
    text:
      'At Business Automation Ltd. I mentored the QA and support teams for a2i’s National Portal Framework, the standard platform behind government office websites in all 64 districts. We onboarded offices, tested every feature, trained officials and supported them around the clock.',
    facts: [
      ['Sr. Executive, Implementation & Support', 'Business Automation Ltd., 2021 – 2023'],
      ['B.Sc. in CSE', 'Asian University of Bangladesh'],
    ],
  },
  {
    id: 'mygov',
    years: '2023 – now',
    place: 'myGov, nationwide',
    title: 'Now, government services that reach people at home.',
    text:
      'At UY Systems Ltd. I coordinate the myGov ITSM project for a2i. I lead the support, implementation and call-centre QA teams that take offline services online, train the officials who process them, and keep every team within its service levels.',
    facts: [
      ['Project Coordinator & Support Manager', 'UY Systems Ltd., since Dec 2023'],
      ['25+ people', 'across support, implementation and QA'],
      ['99% SLA compliance', 'support and call-centre teams'],
    ],
  },
];

// 'YYYY-MM' for the current month (the "now" end of the timeline).
export const nowYm = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

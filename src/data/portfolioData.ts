/**
 * Central editable portfolio configuration & data store.
 * Update placeholders, add projects, or adjust links here without touching layout components.
 */

export type ProjectCategory = 'web' | 'app' | 'uiux' | 'graphic';

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  year: string;
  stack: string[];
  summary: string;
  liveUrl?: string;
  repoUrl?: string;
  prototypeUrl?: string;
  aspectRatio?: '16/10' | '4/3' | '3/4' | '1/1';
}

export interface PlaceholderSlot {
  slotCode: string;
  titlePlaceholder: string;
  metaPlaceholder: string;
  descriptionPlaceholder: string;
}

export const PERSONAL_DETAILS = {
  name: 'Harris Devan G J',
  role: 'Student Developer',
  branch: 'Computer Science and Engineering',
  college: 'SRM TRP Engineering College',
  year: '1st Year',
  location: 'Thanjavur, India',
  skills: ['HTML', 'CSS', 'Python', 'SQL', 'JavaScript', 'Java'],
  email: 'harrisdevan2008@gmail.com',
  linkedin: 'https://www.linkedin.com/in/harris-devan-g-j-955316433',
  // Editable introduction placeholder — replace with your personal statement anytime
  heroIntroPlaceholder:
    '[ Editable Introduction Placeholder — Add a concise statement here describing your focus across software development, interface design, and visual craft. ]',
  // Editable story & education placeholders — replace with your own narrative
  storyParagraphs: [
    '[ Editable Story Paragraph 01 — Share what sparked your interest in Computer Science and Engineering and how you approach building software and interfaces. ]',
    '[ Editable Story Paragraph 02 — Describe what you are currently exploring during your 1st Year at SRM TRP Engineering College and what you aim to build next. ]',
  ],
  extraSocialLinks: [
    {
      label: 'GitHub',
      url: '',
      placeholder: '[ Editable GitHub URL Placeholder ]',
    },
    {
      label: 'Behance / Dribbble',
      url: '',
      placeholder: '[ Editable Design Portfolio URL Placeholder ]',
    },
  ],
} as const;

/**
 * Add your real projects below under each category.
 * Leave arrays empty while gathering work — the UI renders clean, editable placeholder slots
 * without inventing any fake projects or achievements.
 */
export const WEB_PROJECTS: ProjectItem[] = [];
export const APP_PROJECTS: ProjectItem[] = [];
export const UIUX_PROJECTS: ProjectItem[] = [];
export const GRAPHIC_PROJECTS: ProjectItem[] = [];

export const ALL_PROJECTS: ProjectItem[] = [
  ...WEB_PROJECTS,
  ...APP_PROJECTS,
  ...UIUX_PROJECTS,
  ...GRAPHIC_PROJECTS,
];

export const CATEGORY_PLACEHOLDER_SLOTS: Record<ProjectCategory, PlaceholderSlot[]> = {
  web: [
    {
      slotCode: 'WEB — 01',
      titlePlaceholder: '[ Website Project Title — Editable Placeholder ]',
      metaPlaceholder: '[ Year · HTML / CSS / JavaScript ]',
      descriptionPlaceholder:
        '[ Add project brief, architecture notes, and live/repository links in WEB_PROJECTS inside src/data/portfolioData.ts. ]',
    },
    {
      slotCode: 'WEB — 02',
      titlePlaceholder: '[ Website Project Title — Editable Placeholder ]',
      metaPlaceholder: '[ Year · Frontend / Full-Stack ]',
      descriptionPlaceholder:
        '[ Add responsive web application details, performance goals, or deployment URL in src/data/portfolioData.ts. ]',
    },
  ],
  app: [
    {
      slotCode: 'APP — 01',
      titlePlaceholder: '[ Application Title — Editable Placeholder ]',
      metaPlaceholder: '[ Year · Python / Java / SQL ]',
      descriptionPlaceholder:
        '[ Add software application purpose, core features, and source repository in APP_PROJECTS inside src/data/portfolioData.ts. ]',
    },
    {
      slotCode: 'APP — 02',
      titlePlaceholder: '[ Application Title — Editable Placeholder ]',
      metaPlaceholder: '[ Year · Desktop / Utility / Mobile ]',
      descriptionPlaceholder:
        '[ Add problem statement, data layer, or execution flow in src/data/portfolioData.ts. ]',
    },
  ],
  uiux: [
    {
      slotCode: 'UX — 01',
      titlePlaceholder: '[ Figma Interface / Prototype — Editable Placeholder ]',
      metaPlaceholder: '[ Year · Wireframes & Interactive Flow ]',
      descriptionPlaceholder:
        '[ Add user flow goals, design system notes, and Figma prototype URL in UIUX_PROJECTS inside src/data/portfolioData.ts. ]',
    },
    {
      slotCode: 'UX — 02',
      titlePlaceholder: '[ Product Concept / Case Study — Editable Placeholder ]',
      metaPlaceholder: '[ Year · Component System & Usability ]',
      descriptionPlaceholder:
        '[ Add screen breakdown, typography choices, and interactive prototype link in src/data/portfolioData.ts. ]',
    },
  ],
  graphic: [
    {
      slotCode: 'GD — 01',
      titlePlaceholder: '[ Poster / Visual Identity — Editable Placeholder ]',
      metaPlaceholder: '[ Year · Typography & Composition ]',
      descriptionPlaceholder:
        '[ Add poster concept, color system, or brand direction in GRAPHIC_PROJECTS inside src/data/portfolioData.ts. ]',
    },
    {
      slotCode: 'GD — 02',
      titlePlaceholder: '[ Branding / Editorial Artwork — Editable Placeholder ]',
      metaPlaceholder: '[ Year · Visual Direction ]',
      descriptionPlaceholder:
        '[ Add creative brief, print/digital format, and showcase notes in src/data/portfolioData.ts. ]',
    },
    {
      slotCode: 'GD — 03',
      titlePlaceholder: '[ Visual Experiment — Editable Placeholder ]',
      metaPlaceholder: '[ Year · Layout & Art Direction ]',
      descriptionPlaceholder:
        '[ Add artwork dimensions, tools used, and concept summary in src/data/portfolioData.ts. ]',
    },
  ],
};

export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'web-development', label: 'Web Development' },
  { id: 'app-development', label: 'App Development' },
  { id: 'ui-ux-design', label: 'UI/UX Design' },
  { id: 'graphic-design', label: 'Graphic Design' },
  { id: 'my-story', label: 'My Story' },
  { id: 'contact', label: 'Contact' },
] as const;

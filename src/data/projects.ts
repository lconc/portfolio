// Projects shown on Selected Projects, in Figma order.
// `tags`    — the grey line under the title (shown as written)
// `filters` — which filter chips the project appears under
// `slug`    — page address: /projects/<slug>
// `content` — which case study body to show (files in src/case-studies, kept in the vault)
// `image`   — file in /public/projects (tile stays grey until the file exists)
export const filters = ['All', 'SaaS', 'Mobile', 'AI', 'Solo Projects', 'Other'] as const;
export type Filter = Exclude<(typeof filters)[number], 'All'>;

export interface Project {
  title: string;
  tags: string;
  filters: Filter[];
  summary: string;
  slug: string;
  content: string;
  image?: string;
  /** Text on the hover sticker of the project tile (an arrow is added) */
  sticker?: string;
  /** Show the case study behind a password (see scripts/protect.mjs) */
  protected?: boolean;
}

export const projects: Project[] = [
  {
    title: 'Link Key People - AI Summary',
    tags: 'B2B, SaaS, Healthcare',
    filters: ['SaaS', 'AI'],
    summary: 'AI companion giving users insights about a specific Key Opinion Leader at a glance.',
    slug: 'lkp-ai-summary',
    sticker: 'TL;DR inside',
    content: 'lkp-ai-summary',
    image: '/projects/lkp-ai-summary.webp',
  },
  {
    title: 'MCKP',
    tags: 'B2C, Self Project',
    filters: ['Solo Projects'],
    summary: 'Mockup generator for mobile and desktop screens.',
    slug: 'mckp',
    sticker: 'Mock me up',
    content: 'lkp-ai-summary', // placeholder until this case study is written
    image: '/projects/mckp.webp',
  },
  {
    title: 'upday - Design System',
    tags: 'Website, B2C, News & Media',
    filters: ['Other'],
    summary:
      'Creation of a documented and shared UI Kit for the news app. Complete documentation and sharing with the development team ensure designers and developers have a unified reference.',
    slug: 'upday-design-system',
    sticker: 'Tokens galore',
    content: 'lkp-ai-summary', // placeholder until this case study is written
    image: '/projects/upday-design-system.webp',
  },
  {
    title: 'upday - upday News',
    tags: 'Website, B2C, News & Media',
    filters: ['Other'],
    summary:
      'Led the end-to-end launch of the upday News web platform, scaling online coverage through a high-performance, responsive ecosystem. By implementing customizable feeds and AI-driven summaries, I reduced information overload and improved daily active engagement (DAU).',
    slug: 'upday-news',
    sticker: 'Breaking: click here',
    content: 'lkp-ai-summary', // placeholder until this case study is written
    image: '/projects/upday-news.webp',
  },
  {
    title: 'Packsense',
    tags: 'B2C, Self Project',
    filters: ['Solo Projects'],
    summary:
      'Backpack trip planner with a sharing integrated function. Add your gear and get suggestions based on your upcoming trips',
    slug: 'packsense',
    sticker: 'Pack your bags',
    content: 'lkp-ai-summary', // placeholder until this case study is written
    image: '/projects/packsense.webp',
  },
  {
    title: 'Budgetzilla',
    tags: 'B2C, Self Project',
    filters: ['Solo Projects', 'Mobile'],
    summary:
      'Daily budget tracker from scratch using just 2 tools, Figma and Lovable, the app is currently live and free to use.',
    slug: 'budgetzilla',
    sticker: 'Costs you nothing',
    content: 'lkp-ai-summary', // placeholder until this case study is written
    image: '/projects/budgetzilla.webp',
  },
  {
    title: 'Jaxon',
    tags: 'App & Website, B2C, eSports',
    filters: ['Mobile'],
    summary:
      'Led the full-cycle design of a centralized news platform, bridging the gap between fragmented gaming sources and competitive enthusiasts. By prioritizing a real-time, "mobile-first" interface, the platform successfully scaled to 600,000 active users within the first 3 months of launch.',
    slug: 'jaxon',
    sticker: 'Press start',
    content: 'lkp-ai-summary', // placeholder until this case study is written
    image: '/projects/jaxon.webp',
  },
  {
    title: 'Daily Pages',
    tags: 'B2C, Self Project',
    filters: ['Solo Projects'],
    summary: 'Journaling prompt generator and digital Journal',
    slug: 'daily-pages',
    sticker: 'Dear diary…',
    content: 'lkp-ai-summary', // placeholder until this case study is written
    image: '/projects/daily-pages.webp',
  },
  {
    title: 'Link Key People - Profile Header',
    tags: 'SaaS, B2B, Healthcare',
    filters: ['SaaS'],
    summary:
      'Redesign the Key People header into a simplified structure that reduces visual clutter while maintaining essential functionality',
    slug: 'lkp-profile-header',
    sticker: 'Less clutter, promise',
    content: 'lkp-ai-summary', // placeholder until this case study is written
    image: '/projects/lkp-profile-header.webp',
  },
  {
    title: 'Link Key People - Newsfeed',
    tags: 'SaaS, B2B, Healthcare',
    filters: ['SaaS'],
    summary: 'Redesign the newsfeed page to improve readability, scannability, and user retention.',
    slug: 'lkp-newsfeed',
    sticker: 'Scroll-worthy',
    content: 'lkp-ai-summary', // placeholder until this case study is written
    image: '/projects/lkp-newsfeed.webp',
  },
  {
    title: 'Link Key Accounts',
    tags: 'B2B, SaaS',
    filters: ['SaaS'],
    summary:
      "Update the UX and the UI from an unreadable node graph to a navigable map of who's connected to who.",
    slug: 'link-key-accounts',
    sticker: 'Untangled',
    content: 'lkp-ai-summary', // placeholder until this case study is written
    image: '/projects/link-key-accounts.webp',
  },
  {
    title: 'Link Key Accounts - Metrics Tab',
    tags: 'SaaS, B2B, Healthcare',
    filters: ['SaaS'],
    summary:
      'Transformed complex metrics into actionable intelligence through a high-clarity information hierarchy. Redesigned the data layout to maximize scannability, drastically reducing user research time and increasing platform utility.',
    slug: 'lka-metrics-tab',
    sticker: 'Numbers, tamed',
    content: 'lkp-ai-summary', // placeholder until this case study is written
    image: '/projects/lka-metrics-tab.webp',
  },
  {
    title: 'Link Key Accounts - Key Contacts',
    tags: 'SaaS, B2B, AI, Healthcare',
    filters: ['SaaS', 'AI'],
    summary:
      'Revolutionizing account management by transforming a search-based platform into an all-in-one strategic workspace. By engineering a native "Lists & Groups" ecosystem, the project eliminated the friction of tool-switching and consolidated fragmented workflows into a single, high-retention environment.',
    slug: 'lka-key-contacts',
    sticker: 'Who\'s who',
    content: 'lkp-ai-summary', // placeholder until this case study is written
    image: '/projects/lka-key-contacts.webp',
  },
];

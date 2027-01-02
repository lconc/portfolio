// Projects shown on Case Studies, in Figma order.
// `tags`    — the grey line under the title (shown as written)
// `filters` — which filter chips the project appears under
// `slug`    — page address: /projects/<slug>
// `content` — which case study body to show (files in src/case-studies, kept in the vault)
// `image`   — file in /public/projects (tile stays grey until the file exists)
export const filters = ['All', 'B2B', 'B2C', 'SaaS', 'Mobile', 'AI', 'AR', 'Solo Project', 'Other'] as const;
export type Filter = Exclude<(typeof filters)[number], 'All'>;

export interface Project {
  title: string;
  tags: string;
  filters: Filter[];
  summary: string;
  slug: string;
  content: string;
  image?: string;
  /** Optional video in /public/projects that plays on hover on the Case Studies tile */
  hoverVideo?: string;
  /** Still frame shown on the tile before the hover video plays (defaults to `image`) */
  hoverPoster?: string;
  /** Text on the hover sticker of the project tile */
  sticker?: string;
  /** Show the case study behind a password (see scripts/protect.mjs) */
  protected?: boolean;
  badge?: string;
  /** Work in progress: left out of the live site; built only when SHOW_DRAFTS=1 (see scripts/drafts.mjs) */
  draft?: boolean;
}

const allProjects: Project[] = [
  {
    title: 'Sixth Man - Key Players',
    tags: 'B2B, SaaS, Data Viz, People Interactions',
    filters: ['B2B', 'SaaS', 'AI'],
    summary:
      'A scouting workspace for pro basketball front offices. Lists, notes and an AI summary of the last 90 days replace the note taking app scouts keep next to their software.',
    slug: 'sixth-man-key-players',
    draft: true,
    sticker: 'Off the bench',
    content: 'sixth-man-key-players',
    badge: 'Fictional product',
    image: '/projects/sixth-man-key-players.webp',
  },
  {
    title: 'Sixth Man - Stats Tab',
    tags: 'B2B, SaaS, Metrics, Data Viz',
    filters: ['B2B', 'SaaS'],
    summary:
      'The same scouting workspace, from the numbers side. One long table of 48 rows becomes 8 sections, each one click away, with trends and full player lists on demand.',
    slug: 'sixth-man-stats-tab',
    draft: true,
    sticker: 'Box score, tidied',
    content: 'sixth-man-stats-tab',
    badge: 'Fictional product',
    image: '/projects/sixth-man-stats-tab.webp',
  },
  {
    title: 'Link Key Accounts - Metrics Tab',
    tags: 'B2B, SaaS, Metrics, Data Viz',
    filters: ['B2B', 'SaaS'],
    summary:
      'Transformed complex metrics into actionable intelligence through a high-clarity information hierarchy. Redesigned the data layout to maximize scannability, drastically reducing user research time and increasing platform utility.',
    slug: 'lka-metrics-tab',
    protected: true, // under NDA: page content is encrypted behind a password
    sticker: 'Numbers, tamed',
    content: 'lka-metrics-tab',
    image: '/projects/lka-metrics-tab.webp',
  },
  {
    title: 'upday - App',
    tags: 'B2C, News & Media, News Aggregator',
    filters: ['B2C', 'Mobile'],
    summary:
      'Redesigned the upday news app for Samsung devices: a swipe-based onboarding that learns your interests in 8 cards, and a personal feed that mixes articles, stories, topic collections and polls.',
    slug: 'upday-app',
    sticker: 'Swipe right on news',
    content: 'upday-app',
    image: '/projects/upday-app.webp',
    hoverVideo: '/projects/upday-app-hover.mp4',
    hoverPoster: '/projects/upday-app-hover-poster.webp',
  },
  {
    title: 'Link Key Accounts - Key Contacts',
    tags: 'B2B, SaaS, Data Viz, People Interactions',
    filters: ['B2B', 'SaaS', 'AI'],
    summary:
      'Revolutionizing account management by transforming a search-based platform into an all-in-one strategic workspace. By engineering a native "Lists & Groups" ecosystem, the project eliminated the friction of tool-switching and consolidated fragmented workflows into a single, high-retention environment.',
    slug: 'lka-key-contacts',
    protected: true, // under NDA: page content is encrypted behind a password
    sticker: 'Who\'s who',
    content: 'lka-key-contacts',
    image: '/projects/lka-key-contacts.webp',
  },
  {
    title: 'Jaxon',
    tags: 'B2C, eSports, News & Media, Newsfeed',
    filters: ['B2C', 'Mobile'],
    summary:
      'Led the full-cycle design of a centralized news platform, bridging the gap between fragmented gaming sources and competitive enthusiasts. By prioritizing a real-time, "mobile-first" interface, the platform successfully scaled to 600,000 active users within the first 3 months of launch.',
    slug: 'jaxon',
    sticker: 'Press start',
    content: 'jaxon',
    image: '/projects/jaxon.webp',
    hoverVideo: '/projects/jaxon-hover.mp4',
    hoverPoster: '/projects/jaxon-hover-poster.webp',
  },
  {
    title: 'Lacebase',
    tags: 'B2C, Running, Tracking, Advisor',
    filters: ['B2C', 'AI', 'Solo Project', 'Mobile'],
    summary: 'Website for first time runners, helping with shoes and plans',
    slug: 'lacebase',
    sticker: 'Retire your shoes on time',
    content: 'lacebase',
    badge: 'Solo project',
    image: '/projects/lacebase.webp',
  },
  {
    title: 'Packsense',
    tags: 'B2C, AI, Travel, Planning',
    filters: ['B2C', 'AI', 'Solo Project', 'Mobile'],
    summary:
      'Backpack trip planner with a sharing integrated function. Add your gear and get suggestions based on your upcoming trips',
    slug: 'packsense',
    sticker: 'Pack your bags',
    content: 'packsense',
    badge: 'Solo project',
    image: '/projects/packsense.webp',
  },
  {
    title: 'Link Key People - AI Summary',
    tags: 'B2B, SaaS, Healthcare',
    filters: ['B2B', 'SaaS', 'AI'],
    summary: 'AI companion giving users insights about a specific Key Opinion Leader at a glance.',
    slug: 'lkp-ai-summary',
    protected: true, // under NDA: page content is encrypted behind a password
    sticker: 'TL;DR inside',
    content: 'lkp-ai-summary',
    image: '/projects/lkp-ai-summary.webp',
  },
  {
    title: 'Link Key Accounts - Network Graph',
    tags: 'B2B, SaaS, Network, Map',
    filters: ['B2B', 'SaaS'],
    summary:
      "Update the UX and the UI from an unreadable node graph to a navigable map of who's connected to who.",
    slug: 'link-key-accounts',
    protected: true, // under NDA: page content is encrypted behind a password
    sticker: 'Untangled',
    content: 'lka-network-graph',
    image: '/projects/link-key-accounts.webp',
  },
  {
    title: 'Budgetzilla',
    tags: 'B2C, AI, Finance, Savings',
    filters: ['B2C', 'AI', 'Solo Project', 'Mobile'],
    summary:
      'Daily budget tracker from scratch using just 2 tools, Figma and Lovable, the app is currently live and free to use.',
    slug: 'budgetzilla',
    sticker: 'Costs you nothing',
    content: 'budgetzilla',
    badge: 'Solo project',
    image: '/projects/budgetzilla.webp',
  },
  {
    title: 'Link Key People - Profile Header',
    tags: 'B2B, SaaS, Profile, Information Architecture',
    filters: ['B2B', 'SaaS'],
    summary:
      'Redesign the Key People header into a simplified structure that reduces visual clutter while maintaining essential functionality',
    slug: 'lkp-profile-header',
    protected: true, // under NDA: page content is encrypted behind a password
    sticker: 'Less clutter, promise',
    content: 'lkp-profile-header',
    image: '/projects/lkp-profile-header.webp',
  },
  {
    title: 'Link Key People - Newsfeed',
    tags: 'B2B, SaaS, News, Feed, Personalization',
    filters: ['B2B', 'SaaS'],
    summary: 'Redesign the newsfeed page to improve readability, scannability, and user retention.',
    slug: 'lkp-newsfeed',
    protected: true, // under NDA: page content is encrypted behind a password
    sticker: 'Scroll-worthy',
    content: 'lkp-newsfeed',
    image: '/projects/lkp-newsfeed.webp',
  },
  {
    title: 'John Frusciante - An Augmented Biography',
    tags: 'Editorial Design, Augmented Reality, Illustration',
    filters: ['AR', 'Solo Project', 'Other', 'B2C'],
    summary:
      'An illustrated biography of the guitarist that reads as a printed book and plays music and film over its pages through augmented reality.',
    slug: 'frusciante-ar-book',
    sticker: 'Now Playing',
    content: 'frusciante-ar-book',
    image: '/projects/frusciante-ar-book.webp',
  },
  {
    title: 'Daily Pages',
    tags: 'B2C, AI, Journaling, Self Growth',
    filters: ['B2C', 'AI', 'Solo Project', 'Mobile'],
    summary: 'Journaling prompt generator and digital Journal',
    slug: 'daily-pages',
    sticker: 'Dear diary…',
    content: 'daily-pages',
    badge: 'Solo project',
    image: '/projects/daily-pages.webp',
  },
  {
    title: 'upday - upday News',
    tags: 'Website, B2C, News & Media',
    filters: ['B2C', 'Mobile'],
    summary:
      'Led the end-to-end launch of the upday News web platform, scaling online coverage through a high-performance, responsive ecosystem. By implementing customizable feeds and AI-driven summaries, I reduced information overload and improved daily active engagement (DAU).',
    slug: 'upday-news',
    sticker: 'Breaking: click here',
    content: 'upday-news',
    image: '/projects/upday-news.webp',
  },
  {
    title: 'upday - Design System',
    tags: 'B2C, Design System, Atomic Design Method',
    filters: ['B2B', 'Other'],
    summary:
      'Creation of a documented and shared UI Kit for the news app. Complete documentation and sharing with the development team ensure designers and developers have a unified reference.',
    slug: 'upday-design-system',
    sticker: 'Tokens galore',
    content: 'upday-design-system',
    image: '/projects/upday-design-system.webp',
  },
  {
    title: 'MCKP',
    tags: 'B2C, Design, AI',
    filters: ['AI', 'Solo Project', 'Mobile'],
    summary: 'Mockup generator for mobile and desktop screens.',
    slug: 'mckp',
    sticker: 'Mock me up',
    content: 'mckp',
    badge: 'Solo project',
    image: '/projects/mckp.webp',
  },
];

const showDrafts = process.env.SHOW_DRAFTS === '1';
export const projects: Project[] = allProjects.filter((p) => showDrafts || !p.draft);

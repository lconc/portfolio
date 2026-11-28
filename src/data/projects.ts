// Projects shown on Selected Projects, in Figma order.
// `tags`    — the grey line under the title (shown as written)
// `filters` — which filter chips the project appears under
// `image`   — file in /public/projects (tile stays grey until the file exists)
export const filters = ['All', 'SaaS', 'Mobile', 'AI', 'Solo Projects', 'Other'] as const;
export type Filter = Exclude<(typeof filters)[number], 'All'>;

export interface Project {
  title: string;
  tags: string;
  filters: Filter[];
  summary: string;
  image?: string;
  href?: string;
}

export const projects: Project[] = [
  {
    title: 'Link Key People - AI Summary',
    tags: 'B2B, SaaS, Healthcare',
    filters: ['SaaS', 'AI'],
    summary: 'AI companion giving users insights about a specific Key Opinion Leader at a glance.',
    image: '/projects/p1.jpg',
    href: '/projects/lkp-ai-summary',
  },
  {
    title: 'MCKP',
    tags: 'B2C, Self Project',
    filters: ['Solo Projects'],
    summary: 'Mockup generator for mobile and desktop screens.',
    image: '/projects/p2.jpg',
  },
  {
    title: 'upday - Design System',
    tags: 'Website, B2C, News & Media',
    filters: ['Other'],
    summary:
      'Creation of a documented and shared UI Kit for the news app. Complete documentation and sharing with the development team ensure designers and developers have a unified reference.',
    image: '/projects/p3.jpg',
  },
  {
    title: 'upday - upday News',
    tags: 'Website, B2C, News & Media',
    filters: ['Other'],
    summary:
      'Led the end-to-end launch of the upday News web platform, scaling online coverage through a high-performance, responsive ecosystem. By implementing customizable feeds and AI-driven summaries, I reduced information overload and improved daily active engagement (DAU).',
    image: '/projects/p4.jpg',
  },
  {
    title: 'Packsense',
    tags: 'B2C, Self Project',
    filters: ['Solo Projects'],
    summary:
      'Backpack trip planner with a sharing integrated function. Add your gear and get suggestions based on your upcoming trips',
    image: '/projects/p5.jpg',
  },
  {
    title: 'Budgetzilla',
    tags: 'B2C, Self Project',
    filters: ['Solo Projects', 'Mobile'],
    summary:
      'Daily budget tracker from scratch using just 2 tools, Figma and Lovable, the app is currently live and free to use.',
    image: '/projects/p6.jpg',
  },
  {
    title: 'Jaxon',
    tags: 'App & Website, B2C, eSports',
    filters: ['Mobile'],
    summary:
      'Led the full-cycle design of a centralized news platform, bridging the gap between fragmented gaming sources and competitive enthusiasts. By prioritizing a real-time, "mobile-first" interface, the platform successfully scaled to 600,000 active users within the first 3 months of launch.',
    image: '/projects/p7.jpg',
  },
  {
    title: 'Daily Pages',
    tags: 'B2C, Self Project',
    filters: ['Solo Projects'],
    summary: 'Journaling prompt generator and digital Journal',
    image: '/projects/p8.jpg',
  },
  {
    title: 'Link Key People - Profile Header',
    tags: 'SaaS, B2B, Healthcare',
    filters: ['SaaS'],
    summary:
      'Redesign the Key People header into a simplified structure that reduces visual clutter while maintaining essential functionality',
    image: '/projects/p9.jpg',
  },
  {
    title: 'Link Key People - Newsfeed',
    tags: 'SaaS, B2B, Healthcare',
    filters: ['SaaS'],
    summary: 'Redesign the newsfeed page to improve readability, scannability, and user retention.',
    image: '/projects/p10.jpg',
  },
  {
    title: 'Link Key Accounts',
    tags: 'B2B, SaaS',
    filters: ['SaaS'],
    summary:
      "Update the UX and the UI from an unreadable node graph to a navigable map of who's connected to who.",
    image: '/projects/p11.jpg',
  },
  {
    title: 'Link Key Accounts - Metrics Tab',
    tags: 'SaaS, B2B, Healthcare',
    filters: ['SaaS'],
    summary:
      'Transformed complex metrics into actionable intelligence through a high-clarity information hierarchy. Redesigned the data layout to maximize scannability, drastically reducing user research time and increasing platform utility.',
    image: '/projects/p12.jpg',
  },
  {
    title: 'Link Key Accounts - Key Contacts',
    tags: 'SaaS, B2B, AI, Healthcare',
    filters: ['SaaS', 'AI'],
    summary:
      'Revolutionizing account management by transforming a search-based platform into an all-in-one strategic workspace. By engineering a native "Lists & Groups" ecosystem, the project eliminated the friction of tool-switching and consolidated fragmented workflows into a single, high-retention environment.',
    image: '/projects/p13.jpg',
  },
];

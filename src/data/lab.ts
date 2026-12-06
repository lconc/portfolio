// Lab: live apps I designed and built. Each card opens the app in a new tab.
export interface LabApp {
  slug: string;
  name: string;
  blurb: string;
  url: string;
  /** Image path under public/, without the base path */
  image: string;
  /** 'contain' shows the whole image (for portrait artwork) instead of cropping it */
  fit?: 'cover' | 'contain';
  /** Still being built: shows a "currently working on it" tag */
  wip?: boolean;
}

export const labApps: LabApp[] = [
  { slug: 'lacebase', name: 'Lacebase', blurb: 'Running shoe tracker and advisor', url: 'https://lacebase.lucaconcetti.workers.dev', image: '/lab/lacebase.webp', wip: true },
  { slug: 'mckp', name: 'MCKP', blurb: 'Flat realistic mockup generator', url: 'https://mckp.lucaconcetti.workers.dev', image: '/lab/mckp.webp' },
  { slug: 'packsense', name: 'Packsense', blurb: 'Backpacking organizer and advisor', url: 'https://packsense.lucaconcetti.workers.dev', image: '/lab/packsense.webp' },
  { slug: 'dailypages', name: 'Daily Pages', blurb: 'Digital journal and prompts', url: 'https://dailypages.lucaconcetti.workers.dev', image: '/lab/dailypages.webp' },
  { slug: 'budgetzilla', name: 'Budgetzilla', blurb: 'Expense and savings tracker', url: 'https://budgetzilla.lucaconcetti.workers.dev', image: '/lab/budgetzilla.webp' },
];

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
}

export const labApps: LabApp[] = [
  { slug: 'mckp', name: 'MCKP', blurb: 'Device mockups from a prompt', url: 'https://mckp.lucaconcetti.workers.dev', image: '/projects/mckp.webp' },
  { slug: 'manifest-ar', name: 'Manifest', blurb: 'Point your camera at a poster, it comes alive', url: 'https://manifest-ar.lucaconcetti.workers.dev', image: '/posters/houses-in-motion.webp', fit: 'contain' },
  { slug: 'lacebase', name: 'Lacebase', blurb: 'Running shoe tracker and advisor', url: 'https://lacebase.lucaconcetti.workers.dev', image: '/lab/lacebase.webp' },
  { slug: 'dailypages', name: 'Daily Pages', blurb: 'One journaling prompt a day', url: 'https://dailypages.lucaconcetti.workers.dev', image: '/projects/daily-pages.webp' },
  { slug: 'packsense', name: 'Packsense', blurb: 'Packing lists that know your gear', url: 'https://packsense.lucaconcetti.workers.dev', image: '/projects/packsense.webp' },
  { slug: 'budgetzilla', name: 'Budgetzilla', blurb: 'Your budget as a daily allowance', url: 'https://budgetzilla.lucaconcetti.workers.dev', image: '/projects/budgetzilla.webp' },
];

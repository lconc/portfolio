// About page content (intro, experience, education). Edit text here; the page is src/pages/about.astro.
// In `points`, [text](https://…) becomes a link.

export const intro =
  'Product, UX/UI and Visual Designer with 7+ years designing web, mobile and SaaS products for B2B and B2C. At Veeva I design AI-powered features (LLM chatbots, AI summaries, hybrid search) and data-heavy interfaces for enterprise pharma platforms. Before that I led design for upday (25M+ MAU) and Jaxon (800K+ users in 6 months), and introduced an Atomic Design System across mobile and web. I cover the full process, from user research and usability testing to prototyping, interaction and visual design, and I work closely with product, engineering and data science. My background in branding and motion graphics adds visual craft to product work.';

/** File in /public offered by the "Download resume" button */
export const resumeFile = '/Luca-Concetti-Resume.pdf';

export interface Entry {
  title: string;
  when: string;
  /** Company logo in public/logos, shown as an app-style tile */
  logo?: string;
  /** 'fill' for logos with their own background, 'fit' for logos on transparent */
  logoFit?: 'fill' | 'fit';
  summary?: string;
  points?: string[];
}

export const experience: Entry[] = [
  {
    title: 'Senior Product Designer at Veeva System Inc.',
    logo: 'veeva',
    logoFit: 'fit',
    when: 'Nov 2023 - Now / Berlin, DE',
    summary:
      'Lead product designer for Link Key People, Link Key Accounts and OpenData, Veeva’s enterprise B2B data cloud platforms for pharma medical, commercial and key account teams.',
    points: [
      'Designed LLM-powered features with ML and data science teams, including a conversational chatbot and AI-generated profile summaries, to reduce time to goal.',
      'Designed hybrid search for expert profiles that combines faceted filters with natural-language queries, improving search relevance and discoverability.',
      'Redesigned the Link Key Accounts network graph from an unstructured node layout into a hub-and-spoke relationship visualisation. Added topic filtering, in-graph search, entity branding and a geographic minimap to improve readability and reduce cognitive load.',
      'Designed native “Lists & Groups” for Link Key Accounts Key Contacts, bringing account workflows into the platform from external tools like OneNote to increase engagement and stickiness.',
      'Restructured the Link Key Accounts Metrics tab, which shows hospital quality ratings and performance trends, with a clearer information hierarchy and trend visualisations, improving scannability and retention.',
      'Rebuilt the Link Key People profile header as one scalable component used across all expert types (physicians, politicians, journalists, influencers), cutting visual noise and task completion time.',
      'Ran user interviews, usability testing and post-launch analytics reviews to validate design iterations, working in Agile with product managers, engineers and data scientists.',
    ],
  },
  {
    title: 'Senior Product Designer at upday (Axel Springer)',
    logo: 'upday',
    logoFit: 'fit',
    when: 'Jul 2020 - Oct 2023 / Berlin, DE',
    points: [
      'Led end-to-end UX/UI and product design for Upday (25M+ monthly active users), the Jaxon esports platform, and [Jaxon.gg](https://jaxon.gg), which attracted 800K+ users in just six months.',
      'Created and scaled a robust Atomic Design System to ensure product scalability, consistency, and efficiency. Delivered design solutions for mobile apps, websites, and marketing campaigns, including graphic design, motion graphics, and video assets.',
      'Worked in close partnership with cross-functional teams, product managers, and developers to drive usability, meet KPIs, and deliver engaging, user-focused experiences to a global audience.',
    ],
  },
  {
    title: 'Product Designer & Graphic Designer at MStudio Milano',
    logo: 'mstudio',
    logoFit: 'fill',
    when: 'Sep 2018 - Jul 2020 / Milan, IT',
    points: [
      'Led UI/UX initiatives for Truffini&Reggè in the pharma sector, while directing art direction for renowned brands including Edison Spa (energy) and F.A.I. – Fondo Ambiente Italiano (cultural heritage).',
      'Oversaw international exhibition design for Vitafoods 2018 & 2019 and successfully managed the rebranding of the Kolymbethra Garden, a landmark cultural site.',
      'Directed the UI/UX division of the studio, coordinating strategy, design execution, and development through a network of external developers. Delivered standout graphic design work for both local businesses and large-scale national campaigns.',
    ],
  },
  {
    title: 'Graphic Designer at Mumble Design',
    logo: 'mumble',
    logoFit: 'fill',
    when: 'Aug 2017 - Mar 2018 / Udine, IT',
    points: [
      'Delivered graphic design solutions for prestigious Northern Italian wineries, including Jermann and Felluga. Developed social media strategies and creative assets tailored to the food & beverage sector.',
      'Designed impactful wine labels aligned with brand identity and market positioning, helping brands stand out in a competitive industry.',
      'Successfully managed high-profile design projects, building deep expertise in wine industry branding and implementing strategic design approaches to strengthen brand recognition and market presence.',
    ],
  },
];

export const education: Entry[] = [
  {
    title: 'MA - Graphic Design and Multimedia Communication',
    when: '2015 - 2018 / Venice, IT',
    summary: 'University IUAV of Venice',
  },
  { title: 'BA - Architecture', when: '2012 - 2015 / Trieste, IT', summary: 'University of Trieste' },
];

export const certifications: Entry[] = [
  {
    title: 'Professional Certificate UI Design',
    when: 'Issued Jul 2022',
    summary: 'UX Design Institute',
    logo: 'ux-design-institute',
    logoFit: 'fill',
  },
  { title: 'Google UX Design', when: 'Issued Jan 2026', summary: 'Google', logo: 'google', logoFit: 'fit' },
];

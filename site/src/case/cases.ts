export type Shot = { src: string; caption: string; kind?: 'screen' | 'phone' | 'art' }

export type Case = {
  intro: string
  problem: string
  did: string[]
  shots: Shot[]
  note?: string
  via?: string
  stats?: { value: string; label: string }[]
}

export const cases: Record<string, Case> = {
  benefitflow: {
    intro: 'I design the tools benefits brokers use to find their next client. I own the design system, prototype in code and ship UI alongside our engineers.',
    problem: 'Why call this company today?',
    did: [
      'I put the reason under the company name and gave fit and signal strength separate columns. I built the rows in React to see how they held up with long names and multiple signals.',
      'I moved navigation into one sidebar. Search expands in place, and the sidebar folds down to icons to make room for the Agent.',
      'I designed the Agent’s welcome experience around tasks brokers already know. I put actions like drafting an email in the opening panel so brokers can get started with the account still in view.',
    ],
    shots: [
      { src: 'work/benefitflow-6.jpg', caption: 'Design system · Components and patterns' },
    ],
    note: 'Design studies recreated with fictional data.',
  },
  sofi: {
    intro: 'Sofi plans family trips to Disney and Universal. I built her website and the team of AI agents she works with every day.',
    problem: 'Sofi was answering the same questions in videos, travel guides and individual quotes. How could she spend more time helping families and less time redoing the work?',
    did: [
      'I designed the brand and built the site, then moved it from Webflow to Astro so Sofi could own it.',
      'I connected the guides to the quote form so a family reading about a park can start with that park already selected.',
      'I turned Sofi’s routines into instructions her agents can follow, from preparing a quote to editing a video.',
    ],
    stats: [
      { value: '80+', label: 'families have traveled with Sofi' },
      { value: '199', label: 'pages of guides, prices and trip planning' },
      { value: '10', label: 'AI agents in one conversation' },
    ],
    shots: [
      { src: 'work/sofi-1.jpg', caption: 'The home page', kind: 'screen' },
      { src: 'work/sofi-mobile.jpg', caption: 'Trip planning on mobile', kind: 'phone' },
      { src: 'work/sofi-s2.jpg', caption: 'Deals and news for each park', kind: 'screen' },
      { src: 'work/sofi-s3.jpg', caption: 'Notes that answer before families ask', kind: 'screen' },
    ],
  },
  megatrade: {
    intro: 'A magazine about ports, shipping and foreign trade, read across South America for more than thirty years.',
    problem: 'Two editors and no developers. The site had to look like the publication it stands for, and be simple enough for them to publish on their own.',
    did: [
      'Designed and built the website, with the latest issue and the newsletter one click from the front page.',
      'A reading layout for long news on ports and trade that works on a phone.',
      'Now designing the next version: a news platform with an editor in Spanish and a newsletter that builds itself.',
    ],
    stats: [
      { value: '30+', label: 'years in print, now on the web' },
      { value: '34', label: 'sponsors on the site' },
      { value: '2', label: 'editors, no developers needed' },
    ],
    shots: [
      { src: 'work/megatrade-1.jpg', caption: 'The front page', kind: 'screen' },
      { src: 'work/megatrade-mobile.jpg', caption: 'On the phone', kind: 'phone' },
      { src: 'work/megatrade-s1.jpg', caption: 'Featured news and the issue of the month', kind: 'screen' },
    ],
  },
  centr: {
    via: 'With Qubika',
    intro: 'The wellness app founded by Chris Hemsworth: workouts, nutrition and mindfulness in one place.',
    problem: 'One design system had to cover the app, the marketing site and the marketing materials. Three surfaces, different constraints, different teams.',
    did: [
      'Mapped where the design language broke down from one platform to the next.',
      'Documented every component and workflow, so a designer, a developer or a PM could pick up any piece without asking me first.',
      'One shared system instead of three: every component built once and reused, so the product reads as one thing wherever you meet it.',
    ],
    shots: [
      { src: 'work/centr-4.jpg', caption: 'The marketing site', kind: 'art' },
      { src: 'work/centr-3.jpg', caption: 'The app, home', kind: 'art' },
      { src: 'work/centr-2.jpg', caption: 'Color, type and components', kind: 'art' },
      { src: 'work/centr-6.jpg', caption: 'Collections', kind: 'art' },
      { src: 'work/centr-5.jpg', caption: 'One set of components for every surface', kind: 'art' },
      { src: 'work/centr-1.jpg', caption: 'Workout cards', kind: 'art' },
    ],
  },
  youscience: {
    via: 'With Qubika',
    intro: 'Career discovery for nearly a million students. It finds their aptitudes and connects them to real careers.',
    problem: 'Several products had grown apart, each with its own look. YouScience needed one system for a consistent experience across the whole platform.',
    did: [
      'Organized every product and feature into clear, separate files, so designers, developers and PMs could find anything.',
      'Standardized documentation and naming across the team.',
      'Built a reusable component library on Atomic Design principles.',
    ],
    shots: [
      { src: 'work/youscience-4.jpg', caption: 'Brightpath, for students', kind: 'art' },
      { src: 'work/youscience-3.jpg', caption: 'Managing certification exams', kind: 'art' },
      { src: 'work/youscience-1.jpg', caption: 'Components', kind: 'art' },
      { src: 'work/youscience-6.jpg', caption: 'Schools and pathways', kind: 'art' },
      { src: 'work/youscience-2.jpg', caption: 'Buttons, every state', kind: 'art' },
      { src: 'work/youscience-5.jpg', caption: 'The library', kind: 'art' },
    ],
  },
  ahead: {
    via: 'With Qubika',
    intro: 'Mobile banking and short-term loans for people with lower credit scores, by LendUp.',
    problem: 'The MVP launched without a design library, and the inconsistencies showed in every screen.',
    did: [
      'Research with the people the app was for shaped the approach from the first day.',
      'A custom design system on Atomic Design, so design and development moved together.',
      'After launch, research led to educational videos, gamification and Pockets, a way to save toward a goal.',
    ],
    shots: [
      { src: 'work/ahead-3.jpg', caption: 'Home', kind: 'art' },
      { src: 'work/ahead-4.jpg', caption: 'Onboarding', kind: 'art' },
      { src: 'work/ahead-1.jpg', caption: 'Getting started, one step at a time', kind: 'art' },
      { src: 'work/ahead-6.jpg', caption: 'Taking money out', kind: 'art' },
      { src: 'work/ahead-2.jpg', caption: 'Buttons, every state', kind: 'art' },
      { src: 'work/ahead-5.jpg', caption: 'The library', kind: 'art' },
    ],
  },
  vecindary: {
    via: 'Freelance',
    intro: 'A platform for real estate professionals to meet, share listings and manage their property portfolio.',
    problem: 'Agents and brokers needed one place to connect with each other and run their listings, without the busywork.',
    did: [
      'Surveys and interviews with real estate professionals shaped what we built.',
      'Led product design for search, discovery and listing management.',
      'Creating, advertising and sharing a property with your team, in one flow.',
    ],
    shots: [
      { src: 'work/vecindary-1.jpg', caption: 'The feed', kind: 'art' },
      { src: 'work/vecindary-2.jpg', caption: 'Listing a property, step one', kind: 'art' },
      { src: 'work/vecindary-5.jpg', caption: 'Photos, videos and blueprints', kind: 'art' },
      { src: 'work/vecindary-6.jpg', caption: 'Reviewing the post', kind: 'art' },
      { src: 'work/vecindary-3.jpg', caption: 'Forms', kind: 'art' },
      { src: 'work/vecindary-4.jpg', caption: 'Buttons, every state', kind: 'art' },
    ],
  },
  'creative-juice': {
    via: 'With Qubika',
    intro: 'Banking for content creators: earnings, brand payments and bookkeeping in one place.',
    problem: 'Creators get paid by many brands at once, and the usual banking tools were not made for that.',
    did: [
      'A banking web app on a design system built to scale.',
      'Features made for creators: taxes, sending invoices, multiple accounts and automatic bookkeeping.',
      'From early concepts to shipped features, with user interviews along the way.',
    ],
    shots: [
      { src: 'work/creative-juice-1.jpg', caption: 'The account', kind: 'art' },
      { src: 'work/creative-juice-2.jpg', caption: 'The card', kind: 'art' },
      { src: 'work/creative-juice-6.jpg', caption: 'Sending an invoice', kind: 'art' },
      { src: 'work/creative-juice-5.jpg', caption: 'Taxes, estimated for you', kind: 'art' },
      { src: 'work/creative-juice-4.jpg', caption: 'Paying contractors', kind: 'art' },
      { src: 'work/creative-juice-3.jpg', caption: 'Tracking a goal', kind: 'art' },
    ],
  },
}

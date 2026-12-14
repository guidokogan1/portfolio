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
    intro: 'A B2B intelligence platform for employee benefits brokers. It tells them who to call and why, not just who exists.',
    problem: 'BenefitFlow started as a research tool: brokers searched a database of employers to find who to pitch. Against much bigger data players that was not enough. The product had to move from showing data to showing who is ready to buy right now.',
    did: [
      'Redesigned the employer profile so a very dense page reads at a glance: reported and estimated figures told apart, the broker and carrier as anchors, tabs that keep your context.',
      'Designed Signals: a premium spike or a late filing, surfaced with why it matters in one line, so a broker gets the pitch angle without doing the math.',
      'Built the design system the product runs on, and ship UI code to production alongside the engineering team.',
    ],
    shots: [
      { src: 'work/benefitflow-2.jpg', caption: 'Search, filtered down to who renews next', kind: 'screen' },
      { src: 'work/benefitflow-1.jpg', caption: 'The employer profile', kind: 'screen' },
      { src: 'work/benefitflow-5.jpg', caption: 'A signal, and why it matters, up close', kind: 'art' },
      { src: 'work/benefitflow-3.jpg', caption: 'Asking about a company, right from its profile', kind: 'screen' },
      { src: 'work/benefitflow-4.jpg', caption: 'Lists that stay in sync with the CRM', kind: 'screen' },
      { src: 'work/benefitflow-6.jpg', caption: 'The design system', kind: 'screen' },
    ],
    note: 'Screens shown with invented data.',
  },
  sofi: {
    intro: 'Trip planning for families going to Disney and Universal, run by Sofi, a certified travel agent.',
    problem: 'Sofi sells trips one family at a time. She needed a site that ranks on Google, answers what families ask before they buy, and turns a reader into a quote request, without depending on anyone to keep it updated.',
    did: [
      'The brand and the site, designed and built from scratch, then moved from Webflow to Astro so it is faster and fully hers.',
      'Month-by-month guides and price notes, each one ending in a quote form already filled in with what the reader was looking at.',
      'A quote generator: she describes the trip in a chat and gets a branded PDF ready to send.',
    ],
    stats: [
      { value: '80+', label: 'families have traveled with Sofi' },
      { value: '199', label: 'pages live: guides, price notes and deals' },
      { value: '1 chat', label: 'to turn a trip into a branded quote' },
    ],
    shots: [
      { src: 'work/sofi-1.jpg', caption: 'The home page', kind: 'screen' },
      { src: 'work/sofi-mobile.jpg', caption: 'On the phone, where most families find her', kind: 'phone' },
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

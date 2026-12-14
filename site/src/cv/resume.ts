export const linkedin: string = 'https://www.linkedin.com/in/guido-kogan-8a25635a/'

export const email = 'guidokogan@gmail.com'

export const intro = 'I design products, websites and design systems, and I build them too. Mostly for US startups, from the first idea to the product people use every day.'

export const now = 'Currently Senior Product Designer at BenefitFlow.'

export const help = [
  'I design complex workflows, data-heavy interfaces and the design systems behind them, so teams move faster without losing consistency.',
  'I work where design meets engineering. I prototype in real code with AI agents, which closes the gap between the idea and what ships.',
  'Product thinking, a strong visual eye and system-level thinking: interfaces that are clear for the people who use them and efficient for the teams who build them.',
]

export type Client = { years: string; company: string; title: string; text: string; slug?: string }

export type Role = { years: string; company: string; title: string; points: string[]; slug?: string; clients?: Client[] }

export const experience: Role[] = [
  { years: '2025 – now', company: 'BenefitFlow', title: 'Senior Product Designer', slug: 'benefitflow', points: ['Core product experiences for a B2B intelligence platform for benefits brokers: search, employer profiles, signals and lists.', 'I own the design system, prototype in code and ship UI to production with the engineering team.'] },
  {
    years: '2020 – 2025',
    company: 'Qubika',
    title: 'Tech Lead & Senior Product Designer',
    points: ['A software company that builds products for US startups. Product design and design systems for its clients:'],
    clients: [
      { years: '2024 – 2025', company: 'Centr', title: 'UI Specialist & Product Designer', slug: 'centr', text: 'One design system for the app, the marketing site and the marketing materials of the wellness app founded by Chris Hemsworth.' },
      { years: '2023', company: 'YouScience', title: 'Design system', slug: 'youscience', text: 'One system to unify the products of a career discovery platform for nearly a million students.' },
      { years: '2023', company: 'Ahead by LendUp', title: 'Product design and design system', slug: 'ahead', text: 'Mobile banking and short-term loans: a design system for the MVP, then research-led features after launch.' },
      { years: '2021 – 2023', company: 'Creative Juice', title: 'Product Designer', slug: 'creative-juice', text: 'Banking for content creators, from early concepts to shipped features.' },
    ],
  },
  { years: '2023 – 2024', company: 'Vecindary', title: 'Senior Product Designer · Freelance', slug: 'vecindary', points: ['Led product design for a real estate platform: search, discovery and listing management.', 'Surveys and interviews with agents and brokers shaped what we built.'] },
]

export const skills: [string, string[]][] = [
  ['Design', ['Product design', 'Design systems', 'Data-heavy interfaces', 'Figma']],
  ['Build', ['Code with AI agents', 'React and TypeScript', 'Astro and Webflow']],
  ['Motion', ['After Effects', 'GSAP', 'three.js']],
  ['Languages', ['Spanish, native', 'English, advanced']],
]

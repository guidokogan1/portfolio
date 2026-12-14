export const linkedin: string = 'https://www.linkedin.com/in/guido-kogan-8a25635a/'

export const email = 'guidokogan@gmail.com'

export const intro = 'I design products, websites and design systems, and I build them too. Mostly for US startups, from the first idea to the product people use every day.'

export const now = 'Currently Senior Product Designer at BenefitFlow.'

export const help = [
  'I design complex workflows, data-heavy interfaces and the design systems behind them, so teams move faster without losing consistency.',
  'I work where design meets engineering. I prototype in real code with AI agents, which closes the gap between the idea and what ships.',
  'Product thinking, a strong visual eye and system-level thinking: interfaces that are clear for the people who use them and efficient for the teams who build them.',
]

export type Role = { years: string; company: string; title: string; points: string[]; slug?: string }

export const experience: Role[] = [
  { years: '2025 – now', company: 'BenefitFlow', title: 'Senior Product Designer', slug: 'benefitflow', points: ['Core product experiences for a B2B intelligence platform for benefits brokers: search, employer profiles, signals and lists.', 'I own the design system, prototype in code and ship UI to production with the engineering team.'] },
  { years: '2024 – 2025', company: 'Centr', title: 'UI Specialist & Product Designer', slug: 'centr', points: ['One design system for the app, the marketing site and the marketing materials of the wellness app founded by Chris Hemsworth.', 'Documented every component and workflow for designers, developers and PMs.'] },
  { years: '2023 – 2024', company: 'Vecindary', title: 'Senior Product Designer', slug: 'vecindary', points: ['Led product design for a real estate platform: search, discovery and listing management.', 'Surveys and interviews with agents and brokers shaped what we built.'] },
  { years: '2021 – 2023', company: 'Creative Juice', title: 'Product Designer', slug: 'creative-juice', points: ['Banking for content creators, from early concepts to shipped features.', 'Taxes, invoices, multiple accounts and automatic bookkeeping, on a design system built to scale.'] },
  { years: '2020 – 2025', company: 'Qubika', title: 'Tech Lead & Senior Product Designer', points: ['Product design and design systems for startups across industries, YouScience and Ahead among them.'] },
]

export const skills: [string, string[]][] = [
  ['Design', ['Product design', 'Design systems', 'Data-heavy interfaces', 'Figma']],
  ['Build', ['Code with AI agents', 'React and TypeScript', 'Astro and Webflow']],
  ['Motion', ['After Effects', 'GSAP', 'three.js']],
  ['Languages', ['Spanish, native', 'English, advanced']],
]

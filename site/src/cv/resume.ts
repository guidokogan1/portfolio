export const linkedin: string = ''

export const email = 'guidokogan@gmail.com'

export const intro = 'I design products, websites and design systems, and I build them too. Mostly for US startups, from the first idea to the product people use every day.'

export type Role = { years: string; company: string; title: string; text: string }

export const experience: Role[] = [
  { years: '2025 – now', company: 'BenefitFlow', title: 'Senior Product Designer', text: 'Core product experiences for a B2B intelligence platform for benefits brokers: search workflows, data-heavy interfaces and the design system. I prototype and build in code.' },
  { years: '2024 – 2025', company: 'Centr', title: 'UI Specialist & Product Designer', text: 'Interface consistency and the evolution of the design system across app, web and marketing for the wellness app founded by Chris Hemsworth.' },
  { years: '2023 – 2024', company: 'Vecindary', title: 'Senior Product Designer', text: 'Led product design for a real estate platform: search, discovery and listing management.' },
  { years: '2021 – 2023', company: 'Creative Juice', title: 'Product Designer', text: 'Product features for a fintech platform built for creators, from early concepts to shipped features.' },
  { years: '2020 – 2025', company: 'Qubika', title: 'Tech Lead & Senior Product Designer', text: 'Scalable product experiences for startups across industries, YouScience and Ahead among them.' },
]

export const built = [
  { name: 'Explorando con Sofi', url: 'https://explorandoconsofi.com', text: 'Brand, design and code' },
  { name: 'Megatrade', url: 'https://revistamegatrade.com.ar', text: 'Website, design and code' },
  { name: 'This site', url: './', text: 'Design and code, three.js' },
]

export const skills: [string, string[]][] = [
  ['Design', ['Product design', 'Design systems', 'Data-heavy interfaces', 'Figma']],
  ['Build', ['Code with AI agents', 'React and TypeScript', 'Webflow']],
  ['Motion', ['After Effects', 'GSAP', 'three.js']],
  ['Languages', ['Spanish, native', 'English, advanced']],
]

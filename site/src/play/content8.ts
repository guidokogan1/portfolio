export type Project = { slug: string; title: string; role: string; year: string; image: string; mobile?: string; url?: string; text: string; built: boolean }

export const projects: Project[] = [
  { slug: 'benefitflow', title: 'BenefitFlow', role: 'Product design, design system and UI code', year: '2025 – now', image: 'work/benefitflow-1.jpg', mobile: 'work/benefitflow-mobile.jpg', text: 'B2B intelligence for employee benefits brokers.', built: true },
  { slug: 'sofi', title: 'Explorando con Sofi', role: 'Brand, design and code', year: 'Live', image: 'work/sofi-1.jpg', mobile: 'work/sofi-mobile.jpg', url: 'explorandoconsofi.com', text: 'Trip planning for families going to Disney and Universal.', built: true },
  { slug: 'megatrade', title: 'Megatrade', role: 'Website', year: 'Live', image: 'work/megatrade-1.jpg', mobile: 'work/megatrade-mobile.jpg', url: 'revistamegatrade.com.ar', text: 'A magazine about ports, shipping and foreign trade.', built: true },
  { slug: 'centr', title: 'Centr', role: 'Design system for app, web and marketing', year: '2024', image: 'work/centr-4.jpg', text: 'The wellness app founded by Chris Hemsworth.', built: false },
  { slug: 'youscience', title: 'YouScience', role: 'Design system', year: '2023', image: 'work/youscience-4.jpg', text: 'Career discovery for nearly a million students.', built: false },
  { slug: 'ahead', title: 'Ahead', role: 'Product design and design system', year: '2023', image: 'work/ahead-3.jpg', text: 'Mobile banking and short-term loans, by LendUp.', built: false },
  { slug: 'vecindary', title: 'Vecindary', role: 'Product design', year: '2023', image: 'work/vecindary-1.jpg', text: 'Networking and portfolio management for real estate professionals.', built: false },
  { slug: 'creative-juice', title: 'Creative Juice', role: 'Product design and design system', year: '2023', image: 'work/creative-juice-1.jpg', text: 'Banking for content creators.', built: false },
]

export const story = "Products, websites and design systems. I design them and I build them too, with a small team of AI agents that write the code, check every detail and take it live. The same eye, all the way to production."

export type Move = { number: string; title: string; text: string; tools: string[] }

export const moves: Move[] = [
  { number: '01', title: 'I set the direction', text: 'The problem, the references, the tone. The taste stays mine.', tools: ['claude'] },
  { number: '02', title: 'Agents explore', text: 'Three directions in real code. I keep the one that feels right.', tools: ['claude', 'cursor'] },
  { number: '03', title: 'Agents build', text: 'It becomes the real product, on my own design system.', tools: ['claude', 'cursor'] },
  { number: '04', title: 'Critics check', text: 'Copy, layout and code get reviewed. I make the final call.', tools: ['claude', 'github'] },
  { number: '05', title: 'I ship and stay', text: 'It goes live. I watch how people use it and keep refining.', tools: ['vercel', 'github'] },
]

export type LogLine = { time: string; who: string; kind: 'me' | 'agent' | 'critic' | 'live'; text: string }

export const day: LogLine[] = [
  { time: '09:10', who: 'Guido', kind: 'me', text: 'Three directions for the landing. Warm, calm, lots of air.' },
  { time: '09:35', who: 'Agent', kind: 'agent', text: 'Three versions up on preview links.' },
  { time: '10:40', who: 'Guido', kind: 'me', text: 'The second one. Tighter type, bigger photos.' },
  { time: '11:15', who: 'Agent', kind: 'agent', text: 'Done. Same components, real content.' },
  { time: '11:30', who: 'Copy critic', kind: 'critic', text: '"Learn more" says nothing. Say what happens.' },
  { time: '11:32', who: 'Layout critic', kind: 'critic', text: 'The second row of cards misses the baseline.' },
  { time: '11:50', who: 'Agent', kind: 'agent', text: 'Both fixed.' },
  { time: '12:05', who: 'Code critic', kind: 'critic', text: 'Approved.' },
  { time: '12:20', who: 'Guido', kind: 'me', text: 'Ship it.' },
  { time: '12:24', who: 'Production', kind: 'live', text: 'Live.' },
]

export const review = [
  { x: 0.06, y: 0.48, who: 'Copy critic', text: 'Say what the button does.' },
  { x: 0.48, y: 0.12, who: 'Layout critic', text: 'Image and headline should share the top edge.' },
  { x: 0.42, y: 0.8, who: 'Guido', text: 'More air. Keep it calm.' },
]

export const buildCode = `export function Hero() {
  return (
    <Section layout="split">
      <Stack gap="lg">
        <Title>One clear promise</Title>
        <Text>What it does, in a line.</Text>
        <Button tone="accent">Get started</Button>
      </Stack>
      <Media ratio="4/5" />
      <Row columns={3}>
        <Card /> <Card /> <Card />
      </Row>
    </Section>
  )
}`

export const sofiCode = `export function Hero() {
  return (
    <Section tone="blush">
      <Badge>Agente oficial Disney & Universal</Badge>
      <Title>
        Tu viaje a Disney y Universal,
        <Accent>planificado de principio a fin</Accent>
      </Title>
      <Actions>
        <Button href="/precios-y-cotizaciones">Cotizá tu viaje</Button>
        <Link href="/guias-mes-a-mes">Explorar guías</Link>
      </Actions>
    </Section>
  )
}`

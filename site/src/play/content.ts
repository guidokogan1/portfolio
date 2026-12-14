export type Past = { title: string; role: string; year: string; images: [string, string] }

export const past: Past[] = [
  { title: 'Centr', role: 'Design system for app, web and marketing', year: '2024', images: ['work/centr-4.jpg', 'work/centr-6.jpg'] },
  { title: 'YouScience', role: 'Design system', year: '2023', images: ['work/youscience-4.jpg', 'work/youscience-2.jpg'] },
  { title: 'Ahead', role: 'Product design and design system', year: '2023', images: ['work/ahead-3.jpg', 'work/ahead-6.jpg'] },
  { title: 'Vecindary', role: 'Product design and design system', year: '2023', images: ['work/vecindary-1.jpg', 'work/vecindary-2.jpg'] },
  { title: 'Creative Juice', role: 'Product design and design system', year: '2023', images: ['work/creative-juice-3.jpg', 'work/creative-juice-2.jpg'] },
]

export type Member = { glyph: string; name: string; group: string; text: string; states: string[] }

export const studio: Member[] = [
  { glyph: 'G', name: 'Guido', group: 'Direction', text: 'Designs, decides and signs off on everything that ships.', states: ['Designing', 'Deciding', 'Signing off'] },
  { glyph: 'A', name: 'Alfred', group: 'Coordination', text: 'Talks with me on Slack, splits the work and hands it to the offices.', states: ['Splitting work', 'Asking Guido', 'Routing'] },
  { glyph: '▦', name: 'The offices', group: 'Coordination', text: 'Claude Code sessions working in parallel, eight to thirteen at a time, one project each.', states: ['Building', 'Building', 'Waiting on review'] },
  { glyph: 'Aa', name: 'Copy critic', group: 'Critics', text: 'Reads every string. Does it say what happens, once, in one voice?', states: ['Reading', 'Pushing back', 'Approved'] },
  { glyph: '⊞', name: 'Craft critic', group: 'Critics', text: 'Checks that the layout holds together: edges, spacing, baselines.', states: ['Measuring', 'Pushing back', 'Approved'] },
  { glyph: '{ }', name: 'Design system critic', group: 'Critics', text: 'Catches anything reinvented instead of taken from the system.', states: ['Checking tokens', 'Approved', 'Pushing back'] },
  { glyph: '↗', name: 'Patterns critic', group: 'Critics', text: 'Asks if it is the right pattern, next to the best products out there.', states: ['Comparing', 'Approved', 'Pushing back'] },
  { glyph: '◉', name: 'User critic', group: 'Critics', text: 'Judges the screen as the person who uses it every day.', states: ['Using it', 'Pushing back', 'Approved'] },
  { glyph: '#', name: 'Data critic', group: 'Critics', text: 'Asks if the data is real, filled in and reachable.', states: ['Querying', 'Approved', 'Pushing back'] },
  { glyph: '</>', name: 'Front-end critic', group: 'Critics', text: 'Reviews the code the way a senior engineer would.', states: ['Reviewing', 'Pushing back', 'Approved'] },
  { glyph: '20', name: 'The gates', group: 'Rules', text: 'Automatic checks that stop a mistake before it leaves my machine.', states: ['Watching', 'Blocked a push', 'Watching'] },
  { glyph: '45', name: 'The skills', group: 'Rules', text: 'Written playbooks: how I design, review, write and ship.', states: ['Loaded', 'Loaded', 'Updated'] },
  { glyph: '∞', name: 'The memory', group: 'Rules', text: 'Every decision written down, so nothing is learned twice.', states: ['Remembering', 'Saved a lesson', 'Remembering'] },
]

export type Shipped = { title: string; role: string; text: string; image?: string; mobile?: string; live?: boolean }

export const shipped: Shipped[] = [
  { title: 'BenefitFlow', role: 'Design lead, design system and UI code, 2025 to now', text: 'B2B intelligence for employee benefits brokers. I design the product, keep its design system and ship UI with the studio.', live: true },
  { title: 'Explorando con Sofi', role: 'Design and code, with the studio', text: 'Trip planning for Sofi, an official Disney and Universal agent. Guides for every park, itineraries, crowd calendars and news.', image: 'work/sofi-1.jpg', mobile: 'work/sofi-mobile.jpg' },
  { title: 'Megatrade', role: 'Website', text: 'A Buenos Aires magazine about ports, shipping and foreign trade, with its issues, news and newsletter.', image: 'work/megatrade-1.jpg', mobile: 'work/megatrade-mobile.jpg' },
]

export const story = 'Before AI, I designed products and design systems for teams in the US: Centr, YouScience, Ahead, Vecindary and Creative Juice. Today I design and I build. I run a small studio of AI agents that write the code, review every screen and take it to production, and I am the one who decides what ships.'

export const code = `export function Hero() {
  return (
    <Section tone="blush">
      <Badge icon={<Sparkle />}>
        Agente oficial Disney & Universal
      </Badge>
      <Title>
        Tu viaje a Disney y Universal,
        <Accent>planificado de principio a fin</Accent>
      </Title>
      <Lead>Soy Sofi, agente oficial…</Lead>
      <Actions>
        <Button href="/precios-y-cotizaciones">
          Cotizá tu viaje
        </Button>
        <Link href="/guias-mes-a-mes">
          Explorar guías gratuitas
        </Link>
      </Actions>
    </Section>
  )
}`

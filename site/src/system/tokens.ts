export type ColorRole = 'background' | 'surface' | 'ink' | 'muted' | 'line' | 'accent' | 'accentInk' | 'deep'

export type TypeRole = {
  family: string
  file: string
  weight: number
  tracking: string
  leading: number
  transform?: 'none' | 'uppercase'
}

export type MotionGrammar = {
  name: string
  principle: string
  curves: { enter: string; exit: string; emphasis: string }
  durations: { quick: number; base: number; slow: number; scene: number }
  stagger: number
  steps?: number
}

export type Resource = { id: string; name: string; summary: string; parameters: string[] }

export type IdentityId = 'trazo' | 'enjambre' | 'modulo'

export type Identity = {
  id: IdentityId
  name: string
  number: string
  tagline: string
  idea: string
  aboutYou: [string, string, string]
  words: [string, string, string]
  references: string[]
  color: Record<ColorRole, string>
  colorNames: Record<ColorRole, string>
  type: { display: TypeRole; text: TypeRole; label: TypeRole }
  scale: { ratio: number; base: number }
  radius: { small: number; large: number }
  motion: MotionGrammar
  resources: Resource[]
}

export const trazo: Identity = {
  id: 'trazo',
  name: 'Trazo',
  number: '01',
  tagline: 'From the first stroke to the shipped product.',
  idea: 'One continuous line carries the whole story. It sketches the idea, it bends into form, it becomes the product. Nothing on the page fades in; everything is drawn.',
  aboutYou: [
    'You hold the line end to end: sketch, lab, code, production.',
    'You correct like a teacher: one decisive line instead of a page of comments.',
    'Calm, editorial confidence instead of noise.',
  ],
  words: ['Continuous', 'Editorial', 'Crafted'],
  references: ['Gehry — sketch to building', 'Lusion — the ribbon', 'Tracing Art — one protagonist', 'The Shift — editorial serif'],
  color: {
    background: '#f2f1ec',
    surface: '#fbfaf7',
    ink: '#0f141a',
    muted: '#80838a',
    line: '#d8d6cf',
    accent: '#5d9bd5',
    accentInk: '#ffffff',
    deep: '#132c47',
  },
  colorNames: {
    background: 'Paper',
    surface: 'Sheet',
    ink: 'Ink',
    muted: 'Graphite',
    line: 'Rule',
    accent: 'Celeste',
    accentInk: 'White',
    deep: 'Night ink',
  },
  type: {
    display: { family: '"Instrument Serif", serif', file: 'fonts/instrument-serif.ttf', weight: 400, tracking: '-0.02em', leading: 0.88 },
    text: { family: '"Inter Tight Variable", sans-serif', file: 'fonts/inter-tight-500.ttf', weight: 400, tracking: '-0.005em', leading: 1.45 },
    label: { family: '"Inter Tight Variable", sans-serif', file: 'fonts/inter-tight-500.ttf', weight: 500, tracking: '0.01em', leading: 1.2 },
  },
  scale: { ratio: 1.333, base: 17 },
  radius: { small: 2, large: 4 },
  motion: {
    name: 'Draw',
    principle: 'Things are traced into place along a path, never faded in. Long, unhurried, symmetric curves.',
    curves: { enter: '0.65,0,0.35,1', exit: '0.55,0,1,0.45', emphasis: '0.33,0,0.1,1' },
    durations: { quick: 0.45, base: 0.9, slow: 1.6, scene: 3.2 },
    stagger: 0.08,
  },
  resources: [
    { id: 'stroke', name: 'Stroke', summary: 'A pressure-sensitive ink line that writes itself and lifts off, generated from a seed.', parameters: ['seed', 'loops', 'pressure', 'draw'] },
    { id: 'sketch', name: 'Sketch line', summary: 'A thin celeste construction line that always arrives first.', parameters: ['offset', 'weight', 'lead'] },
    { id: 'paper', name: 'Paper', summary: 'Warm sheet with a fine tooth; never under type.', parameters: ['grain', 'tone'] },
    { id: 'rule', name: 'Rule', summary: 'Hairlines that are drawn on enter and measure the page.', parameters: ['weight', 'draw', 'delay'] },
  ],
}

export const enjambre: Identity = {
  id: 'enjambre',
  name: 'Enjambre',
  number: '02',
  tagline: 'A crew of agents. One direction.',
  idea: 'Forty thousand points behave like a crew of agents. Scattered, they wait; directed, they assemble into a name, a cursor, an interface, a shipped product. The designer is the one who gives the direction.',
  aboutYou: [
    'What you do every day: direct agents and turn their output into product.',
    'Organized and structured: chaos always resolves into order.',
    'Technical and current, without a single stock illustration.',
  ],
  words: ['Directed', 'Systematic', 'Luminous'],
  references: ['Phantom — point-cloud portraits', 'Brice Lab — particles that morph per project', 'Igloo — particles that reform per link', 'Lama Lama — mono and grain'],
  color: {
    background: '#07090c',
    surface: '#0e1318',
    ink: '#e8edf3',
    muted: '#68727f',
    line: '#1b232d',
    accent: '#7db8ec',
    accentInk: '#06101a',
    deep: '#020304',
  },
  colorNames: {
    background: 'Field',
    surface: 'Panel',
    ink: 'Signal',
    muted: 'Idle',
    line: 'Grid',
    accent: 'Celeste agent',
    accentInk: 'Field ink',
    deep: 'Void',
  },
  type: {
    display: { family: '"Space Grotesk Variable", sans-serif', file: 'fonts/space-grotesk-500.ttf', weight: 500, tracking: '-0.045em', leading: 0.9 },
    text: { family: '"Space Grotesk Variable", sans-serif', file: 'fonts/space-grotesk-500.ttf', weight: 400, tracking: '-0.005em', leading: 1.5 },
    label: { family: '"JetBrains Mono", monospace', file: 'fonts/jetbrains-mono-500.ttf', weight: 400, tracking: '0.02em', leading: 1.3, transform: 'uppercase' },
  },
  scale: { ratio: 1.5, base: 15 },
  radius: { small: 0, large: 0 },
  motion: {
    name: 'Swarm',
    principle: 'Many small parts, one intent. Elements leave in a scatter and arrive in order, staggered by distance, locking with a hard stop.',
    curves: { enter: '0.85,0,0.15,1', exit: '0.7,0,1,0.5', emphasis: '1,0,0,1' },
    durations: { quick: 0.16, base: 0.32, slow: 0.64, scene: 2.4 },
    stagger: 0.016,
    steps: 8,
  },
  resources: [
    { id: 'swarm', name: 'Swarm', summary: 'Points sampled from any word, mark or screen, morphing between them in order.', parameters: ['count', 'target', 'scatter', 'stagger'] },
    { id: 'paths', name: 'Paths', summary: 'Agents travel in right angles, cell by cell, never in curves.', parameters: ['cell', 'speed', 'order'] },
    { id: 'matrix', name: 'Matrix type', summary: 'A 5×7 dot alphabet for the mark, counters and labels.', parameters: ['cell', 'gap', 'on color'] },
    { id: 'field', name: 'Field', summary: 'A quiet grid that measures everything and reacts to the cursor.', parameters: ['cell', 'reach'] },
  ],
}

export const modulo: Identity = {
  id: 'modulo',
  name: 'Módulo',
  number: '03',
  tagline: 'Everything is a component.',
  idea: 'A small set of flat shapes and one grid. Rules decide where every circle, quarter and bar goes, so the same system composes a hero, a post, a deck or a business card on its own. Order you can see.',
  aboutYou: [
    'Design engineer: you think in components, tokens and rules, not in one-off screens.',
    'Organized and structured: the grid is visible and it never breaks.',
    'It scales and automates: every piece is generated, nothing is drawn twice.',
  ],
  words: ['Modular', 'Generative', 'Clear'],
  references: ['Swiss posters — grid as content', 'Locomotive — custom glyphs', 'The Shift — editorial restraint', 'Niccolò — print discipline'],
  color: {
    background: '#eef2f6',
    surface: '#ffffff',
    ink: '#0a0e13',
    muted: '#66707c',
    line: '#d3dbe5',
    accent: '#4f97de',
    accentInk: '#ffffff',
    deep: '#0f2236',
  },
  colorNames: {
    background: 'Sky',
    surface: 'White',
    ink: 'Ink',
    muted: 'Steel',
    line: 'Grid',
    accent: 'Celeste',
    accentInk: 'White',
    deep: 'Depth',
  },
  type: {
    display: { family: '"Inter Tight Variable", sans-serif', file: 'fonts/inter-tight-500.ttf', weight: 500, tracking: '-0.05em', leading: 0.9 },
    text: { family: '"Inter Tight Variable", sans-serif', file: 'fonts/inter-tight-500.ttf', weight: 400, tracking: '-0.01em', leading: 1.45 },
    label: { family: '"JetBrains Mono", monospace', file: 'fonts/jetbrains-mono-500.ttf', weight: 500, tracking: '0', leading: 1.2, transform: 'uppercase' },
  },
  scale: { ratio: 1.414, base: 16 },
  radius: { small: 0, large: 0 },
  motion: {
    name: 'Press',
    principle: 'Every module has mass. It turns in quarter steps, lands with a small overshoot and settles. Changes travel through the grid in order.',
    curves: { enter: '0.34,1.56,0.64,1', exit: '0.5,0,0.75,0', emphasis: '0.2,1.8,0.4,1' },
    durations: { quick: 0.18, base: 0.42, slow: 0.7, scene: 1.6 },
    stagger: 0.035,
  },
  resources: [
    { id: 'grid', name: 'Grid', summary: 'Columns and rows derived from the format, so any size gets the same rhythm.', parameters: ['columns', 'gutter', 'margin'] },
    { id: 'modules', name: 'Modules', summary: 'Circle, half, quarter, bar and square, in four rotations.', parameters: ['shape', 'rotation', 'fill'] },
    { id: 'rules', name: 'Rules', summary: 'Weights and neighbours decide the composition; a seed makes it repeatable.', parameters: ['seed', 'density', 'accent share'] },
    { id: 'type', name: 'Type slot', summary: 'Cells reserved for the message, so text and shapes never collide.', parameters: ['span', 'align'] },
  ],
}

export const identities = [trazo, enjambre, modulo]

export function typeScale(identity: Identity) {
  const { ratio, base } = identity.scale
  return {
    label: base * 0.8125,
    body: base,
    lead: base * ratio,
    h3: base * ratio ** 2,
    h2: base * ratio ** 4,
    h1: base * ratio ** 6,
  }
}

export function tokenVariables(identity: Identity) {
  const variables: Record<string, string> = {}
  Object.entries(identity.color).forEach(([role, value]) => (variables[`--color-${role}`] = value))
  ;(['display', 'text', 'label'] as const).forEach((role) => {
    const token = identity.type[role]
    variables[`--${role}-family`] = token.family
    variables[`--${role}-weight`] = String(token.weight)
    variables[`--${role}-tracking`] = token.tracking
    variables[`--${role}-leading`] = String(token.leading)
    variables[`--${role}-transform`] = token.transform ?? 'none'
  })
  Object.entries(typeScale(identity)).forEach(([step, size]) => (variables[`--size-${step}`] = `${size / 16}rem`))
  variables['--radius-small'] = `${identity.radius.small}px`
  variables['--radius-large'] = `${identity.radius.large}px`
  variables['--ease-enter'] = `cubic-bezier(${identity.motion.curves.enter})`
  variables['--ease-exit'] = `cubic-bezier(${identity.motion.curves.exit})`
  variables['--ease-emphasis'] = `cubic-bezier(${identity.motion.curves.emphasis})`
  variables['--duration-quick'] = `${identity.motion.durations.quick}s`
  variables['--duration-base'] = `${identity.motion.durations.base}s`
  variables['--duration-slow'] = `${identity.motion.durations.slow}s`
  return variables
}

export function applyTokens(identity: Identity, root: HTMLElement = document.documentElement) {
  Object.entries(tokenVariables(identity)).forEach(([name, value]) => root.style.setProperty(name, value))
  root.dataset.identity = identity.id
}

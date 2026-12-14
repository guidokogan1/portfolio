import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { identities, tokenVariables, typeScale, type Identity, type IdentityId } from '../system/tokens'
import { Stage, type StageProps } from './Stage'
import { Monogram, Wordmark } from './Mark'
import { SistemaHero } from './heroes/SistemaHero'
import { TrazoHero } from './heroes/TrazoHero'
import { EnjambreHero } from './heroes/EnjambreHero'
import { useReveal } from './useReveal'
import { luminance, snapshotState } from './snapshot'

const HEROES: Record<IdentityId, { scene: () => ReactNode; stage: Omit<StageProps, 'children'> }> = {
  sistema: { scene: () => <SistemaHero />, stage: { fov: 30, position: [0, 0, 13], grain: 0.04, vignette: 0.18 } },
  trazo: { scene: () => <TrazoHero />, stage: { fov: 28, position: [0, 0, 14], grain: 0.07, vignette: 0.2, shadows: true } },
  enjambre: { scene: () => <EnjambreHero />, stage: { fov: 35, position: [0, 0, 12], grain: 0.06, vignette: 0.45, bloom: { intensity: 1.1, threshold: 0.35 } } },
}

const CASES = [
  { title: 'Navigation and ⌘K', meta: 'Product · Shipped 2025', line: 'One command bar for a whole B2B product.' },
  { title: 'Labs as living specs', meta: 'Process · 2025–26', line: 'Prototypes that replace the PRD.' },
  { title: 'A crew of design agents', meta: 'AI · 2026', line: 'Critics, builders and reviewers I direct every day.' },
]

function Section({ index, title, children, className = '' }: { index: string; title: string; children: ReactNode; className?: string }) {
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} className={`section ${className}`}>
      <header className="section-head">
        <span className="label">{index}</span>
        <span className="label">{title}</span>
        <span className="rule" />
      </header>
      {children}
    </section>
  )
}

function Curve({ curve, steps }: { curve: string; steps?: number }) {
  const [x1, y1, x2, y2] = curve.split(',').map(Number)
  const size = 120
  const path = steps
    ? Array.from({ length: steps }, (_, index) => {
        const x = (index / steps) * size
        const nextX = ((index + 1) / steps) * size
        const y = size - ((index + 1) / steps) * size
        return `${index === 0 ? `M0 ${size}` : ''} L${x} ${y} L${nextX} ${y}`
      }).join(' ')
    : `M0 ${size} C${x1 * size} ${size - y1 * size} ${x2 * size} ${size - y2 * size} ${size} 0`
  return (
    <svg className="curve" viewBox={`-6 -40 ${size + 12} ${size + 80}`}>
      <line x1="0" y1={size} x2={size} y2={size} />
      <line x1="0" y1="0" x2={size} y2="0" />
      <path className="draw" pathLength={1} d={path} />
    </svg>
  )
}

function MotionDemo({ identity }: { identity: Identity }) {
  const cells = Array.from({ length: 12 }, (_, index) => index)
  return (
    <div className="motion-demo" style={{ ['--stagger' as string]: `${identity.motion.stagger}s`, ['--steps' as string]: identity.motion.steps ?? 0 }}>
      {cells.map((cell) => (
        <span key={cell} className="motion-cell" style={{ ['--index' as string]: cell }} />
      ))}
    </div>
  )
}

function Posts({ identity, snapshot }: { identity: Identity; snapshot: string | null }) {
  const formats = [
    { id: 'square', label: 'Post 1:1', ratio: '1 / 1', focus: '50% 50%', item: CASES[0] },
    { id: 'portrait', label: 'Post 4:5', ratio: '4 / 5', focus: '72% 50%', item: CASES[1] },
    { id: 'story', label: 'Story 9:16', ratio: '9 / 16', focus: '30% 50%', item: CASES[2] },
    { id: 'wide', label: 'Link card 1.91:1', ratio: '1.91 / 1', focus: '50% 40%', item: { title: 'Guido Kogan', meta: 'Design engineer', line: identity.tagline } },
  ]
  return (
    <div className="posts">
      {formats.map((format) => (
        <figure key={format.id} className={`post post-${format.id}`}>
          <div className="post-frame" style={{ aspectRatio: format.ratio }}>
            {snapshot ? <img src={snapshot} alt="" style={{ objectPosition: format.focus }} /> : <span className="post-empty" />}
            <div className="post-layer">
              <div className="post-top">
                <Monogram identity={identity} size={22} />
                <span className="label">{format.item.meta}</span>
              </div>
              <div className="post-bottom">
                <h4>{format.item.title}</h4>
                <p>{format.item.line}</p>
              </div>
            </div>
          </div>
          <figcaption className="label">{format.label}</figcaption>
        </figure>
      ))}
    </div>
  )
}

function Components({ identity }: { identity: Identity }) {
  const [on, setOn] = useState(true)
  return (
    <div className="components">
      <div className="component-row">
        <button className="button primary">Start a project</button>
        <button className="button secondary">See the work</button>
        <a className="link" href="#">
          Read the case
        </a>
      </div>
      <div className="component-row">
        <button className={`toggle ${on ? 'is-on' : ''}`} onClick={() => setOn(!on)} aria-pressed={on}>
          <span />
        </button>
        <label className="search">
          <span>Search or jump to…</span>
          <kbd>⌘</kbd>
          <kbd>K</kbd>
        </label>
        <span className="tag">{identity.words[0]}</span>
        <span className="tag">{identity.words[1]}</span>
      </div>
    </div>
  )
}

function Tokens({ identity }: { identity: Identity }) {
  const json = useMemo(
    () => JSON.stringify({ name: identity.name, color: identity.color, type: identity.type, scale: identity.scale, radius: identity.radius, motion: identity.motion }, null, 2),
    [identity],
  )
  const [copied, setCopied] = useState(false)
  const copy = useCallback(() => {
    navigator.clipboard?.writeText(json)
    setCopied(true)
    setTimeout(() => setCopied(false), 1400)
  }, [json])
  return (
    <div className="tokens">
      <button className="button secondary" onClick={copy}>
        {copied ? 'Copied' : 'Copy tokens'}
      </button>
      <pre>{json}</pre>
    </div>
  )
}

export function Book({ identity }: { identity: Identity }) {
  const hero = HEROES[identity.id]
  const [snapshot, setSnapshot] = useState<string | null>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  const scale = typeScale(identity)
  const style = tokenVariables(identity) as CSSProperties

  useEffect(() => {
    document.documentElement.dataset.identity = identity.id
    document.title = `Guido Kogan — ${identity.name}`
    let frame = 0
    const timer = setTimeout(() => {
      snapshotState.hideName = true
      const capture = (remaining: number) => {
        frame = requestAnimationFrame(() => {
          if (remaining > 0) return capture(remaining - 1)
          const canvas = heroRef.current?.querySelector('canvas')
          if (canvas) setSnapshot(canvas.toDataURL('image/jpeg', 0.92))
          snapshotState.hideName = false
        })
      }
      capture(3)
    }, 5000)
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  }, [identity])

  return (
    <div className={`book book-${identity.id}`} style={style}>
      <div className="hero" ref={heroRef}>
        <Stage {...hero.stage}>{hero.scene()}</Stage>
        <header className="bar">
          <a className="brand" href="./index.html">
            <Monogram identity={identity} size={20} />
            <Wordmark identity={identity} />
          </a>
          <nav className="systems">
            {identities.map((candidate) => (
              <a key={candidate.id} href={`./${candidate.id}.html`} aria-current={candidate.id === identity.id ? 'page' : undefined}>
                <span className="label">{candidate.number}</span> {candidate.name}
              </a>
            ))}
          </nav>
        </header>
        <div className="hero-foot">
          <p className="hero-tagline">{identity.tagline}</p>
          <p className="label hero-meta">Design engineer · Buenos Aires · Working with US teams</p>
        </div>
      </div>

      <main className="manual">
        <Section index="01" title="Concept">
          <div className="concept">
            <p className="statement">{identity.idea}</p>
            <ol className="about">
              {identity.aboutYou.map((line, index) => (
                <li key={line}>
                  <span className="label">0{index + 1}</span>
                  {line}
                </li>
              ))}
            </ol>
            <div className="words">
              {identity.words.map((word) => (
                <span key={word}>{word}</span>
              ))}
            </div>
            <ul className="references label">
              {identity.references.map((reference) => (
                <li key={reference}>{reference}</li>
              ))}
            </ul>
          </div>
        </Section>

        <Section index="02" title="Mark">
          <div className="marks">
            <div className="mark-field">
              <Monogram identity={identity} size={140} />
            </div>
            <div className="mark-field inverse">
              <Monogram identity={identity} size={140} inverse />
            </div>
            <div className="mark-lockup">
              <Monogram identity={identity} size={44} />
              <Wordmark identity={identity} />
            </div>
          </div>
        </Section>

        <Section index="03" title="Color">
          <div className="swatches">
            {(Object.keys(identity.color) as (keyof Identity['color'])[]).map((role) => (
              <div key={role} className="swatch" style={{ background: identity.color[role], color: luminance(identity.color[role]) > 0.36 ? '#0b0d10' : '#ffffff' }}>
                <span className="label">{identity.colorNames[role]}</span>
                <span className="label">{identity.color[role].toUpperCase()}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section index="04" title="Type">
          <div className="type">
            <p className="specimen">Aa</p>
            <div className="scale">
              {(Object.entries(scale) as [string, number][]).reverse().map(([step, size]) => (
                <div key={step} className={`scale-row scale-${step}`}>
                  <span className="label">
                    {step} · {Math.round(size)}px
                  </span>
                  <span className="scale-sample" style={{ fontSize: `${size / 16}rem` }}>
                    {step === 'label' ? 'Shipped · 2025' : step === 'body' || step === 'lead' ? 'I design it, direct the agents and ship it.' : step === 'h1' ? 'Kogan' : 'Design engineer'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Section>

        <Section index="05" title={`Motion — ${identity.motion.name}`}>
          <div className="motion">
            <p className="statement small">{identity.motion.principle}</p>
            <div className="curves">
              {(['enter', 'emphasis', 'exit'] as const).map((curve) => (
                <figure key={curve}>
                  <Curve curve={identity.motion.curves[curve]} steps={curve === 'enter' ? identity.motion.steps : undefined} />
                  <figcaption className="label">
                    {curve} · {identity.motion.durations[curve === 'enter' ? 'base' : curve === 'exit' ? 'quick' : 'slow']}s
                  </figcaption>
                </figure>
              ))}
            </div>
            <MotionDemo identity={identity} />
          </div>
        </Section>

        <Section index="06" title="Resources">
          <ol className="resources">
            {identity.resources.map((resource, index) => (
              <li key={resource.id}>
                <span className="label">R{index + 1}</span>
                <h3>{resource.name}</h3>
                <p>{resource.summary}</p>
                <span className="parameters">
                  {resource.parameters.map((parameter) => (
                    <span key={parameter} className="tag">
                      {parameter}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ol>
        </Section>

        <Section index="07" title="Components">
          <Components identity={identity} />
        </Section>

        <Section index="08" title="Applications">
          <Posts identity={identity} snapshot={snapshot} />
        </Section>

        <Section index="09" title="Tokens">
          <Tokens identity={identity} />
        </Section>

        <footer className="next">
          {identities
            .filter((candidate) => candidate.id !== identity.id)
            .map((candidate) => (
              <a key={candidate.id} href={`./${candidate.id}.html`}>
                <span className="label">System {candidate.number}</span>
                <span className="next-name">{candidate.name}</span>
                <span className="label">{candidate.tagline}</span>
              </a>
            ))}
        </footer>
      </main>
    </div>
  )
}

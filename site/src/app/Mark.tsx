import type { Identity } from '../system/tokens'

const MATRIX: Record<string, string[]> = {
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
}

function MatrixMonogram({ on, off, size }: { on: string; off: string; size: number }) {
  const cell = 10
  const letters = ['G', 'K']
  const width = (5 * 2 + 1) * cell
  return (
    <svg width={size * (width / (7 * cell))} height={size} viewBox={`0 0 ${width} ${7 * cell}`} aria-label="GK">
      {letters.map((letter, letterIndex) =>
        MATRIX[letter].flatMap((row, rowIndex) =>
          row.split('').map((bit, columnIndex) => (
            <circle
              key={`${letter}-${rowIndex}-${columnIndex}`}
              className={bit === '1' ? 'dot on' : 'dot'}
              style={{ ['--order' as string]: rowIndex + columnIndex + letterIndex * 6 }}
              cx={(letterIndex * 6 + columnIndex) * cell + cell / 2}
              cy={rowIndex * cell + cell / 2}
              r={bit === '1' ? 3.9 : 1.2}
              fill={bit === '1' ? on : off}
            />
          )),
        ),
      )}
    </svg>
  )
}

function StrokeMonogram({ ink, size }: { ink: string; size: number }) {
  return (
    <svg width={size * 0.9} height={size} viewBox="0 0 90 100" aria-label="G">
      <path
        className="draw"
        pathLength={1}
        d="M58 30 C52 16 26 16 22 36 C18 56 46 62 56 44 L58 30 L56 68 C54 92 24 92 20 76 C18 68 30 62 46 68 C60 73 72 70 82 60"
        fill="none"
        stroke={ink}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ToggleMonogram({ accent, knob, size }: { accent: string; knob: string; size: number }) {
  return (
    <svg width={size * 1.7} height={size} viewBox="0 0 170 100" aria-label="On">
      <rect x="4" y="4" width="162" height="92" rx="46" fill={accent} />
      <circle className="knob" cx="120" cy="50" r="36" fill={knob} />
    </svg>
  )
}

export function Monogram({ identity, size = 48, inverse = false }: { identity: Identity; size?: number; inverse?: boolean }) {
  const { color } = identity
  const ink = inverse ? color.background : color.ink
  if (identity.id === 'enjambre') return <MatrixMonogram on={inverse ? color.ink : color.accent} off={inverse ? color.muted : color.line} size={size} />
  if (identity.id === 'trazo') return <StrokeMonogram ink={inverse ? color.accent : ink} size={size} />
  return <ToggleMonogram accent={color.accent} knob={inverse ? color.deep : '#ffffff'} size={size} />
}

export function Wordmark({ identity }: { identity: Identity }) {
  if (identity.id === 'enjambre') return <span className="wordmark">GUIDO_KOGAN</span>
  if (identity.id === 'trazo')
    return (
      <span className="wordmark">
        Guido <em>Kogan</em>
      </span>
    )
  return <span className="wordmark">Guido Kogan</span>
}

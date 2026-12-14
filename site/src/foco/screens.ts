export const SANS = '"Inter Tight Variable", sans-serif'
export const SERIF = '"Instrument Serif", serif'
export const MONO = '"JetBrains Mono", monospace'
export const CELESTE = '#5b9ee0'

export type ScreenKind = 'agents' | 'accounts' | 'release'
export type Box = { x: number; y: number; width: number; height: number }
export type Tone = { surface: string; side: string; text: string; muted: string; rule: string; wire: string; soft: string }

export const lightTone: Tone = { surface: '#ffffff', side: '#f3f6fa', text: '#0c1117', muted: '#6d7682', rule: '#dde4ec', wire: '#d3dbe4', soft: '#e8f1fb' }
export const darkTone: Tone = { surface: '#151a21', side: '#10141a', text: '#eef2f6', muted: '#7d8794', rule: '#252c36', wire: '#2b333e', soft: '#1a2a3d' }

export function roundRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  context.beginPath()
  context.roundRect(x, y, width, height, Math.max(0, Math.min(radius, width / 2, height / 2)))
}

export function label(context: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, weight: number, color: string, finished: boolean, wire: string, family = SANS) {
  context.font = `${weight} ${size}px ${family}`
  if (finished) {
    context.fillStyle = color
    context.fillText(text, x, y)
    return
  }
  const width = context.measureText(text).width
  context.fillStyle = wire
  roundRect(context, x, y - size * 0.72, width, size * 0.62, size * 0.31)
  context.fill()
}

const accounts = [
  ['Northwind Health', '2,410'],
  ['Harbor & Pike', '860'],
  ['Lumen Logistics', '5,120'],
  ['Calder Group', '1,340'],
  ['Brightwater Co', '3,905'],
  ['Kestrel Labs', '410'],
  ['Meridian Foods', '7,280'],
]

const checks = ['Tokens verified', 'Critics passed', 'States designed', 'Tests green', 'Preview deployed', 'Shipped']
const agentRows = ['critic.copy', 'builder · table states', 'critic.data', 'reviewer · release']
const agentStates = ['Running', 'Review', 'Shipped']

export function drawScreen(context: CanvasRenderingContext2D, box: Box, time: number, finished: boolean, kind: ScreenKind, tone: Tone) {
  const unit = box.height / 24
  const write = (text: string, x: number, y: number, size: number, weight: number, color: string, family = SANS) => label(context, text, x, y, size, weight, color, finished, tone.wire, family)

  context.save()
  roundRect(context, box.x, box.y, box.width, box.height, unit * 0.9)
  context.fillStyle = tone.surface
  context.fill()
  context.strokeStyle = tone.rule
  context.lineWidth = Math.max(1, unit * 0.06)
  context.stroke()
  context.clip()

  const side = box.width * 0.2
  context.fillStyle = tone.side
  context.fillRect(box.x, box.y, side, box.height)
  write('GK', box.x + unit, box.y + unit * 2, unit * 0.85, 600, tone.text)
  const items = ['Agents', 'Accounts', 'Labs', 'Release']
  const active = kind === 'agents' ? 0 : kind === 'accounts' ? 1 : 3
  items.forEach((item, index) => {
    const rowY = box.y + unit * (4.4 + index * 1.9)
    if (index === active) {
      context.fillStyle = finished ? CELESTE : tone.wire
      roundRect(context, box.x + unit * 0.55, rowY - unit * 1.05, side - unit * 1.1, unit * 1.55, unit * 0.45)
      context.fill()
    }
    write(item, box.x + unit * 1.05, rowY, unit * 0.68, 500, index === active ? '#ffffff' : tone.muted)
  })

  const main = box.x + side + unit * 1.2
  const mainWidth = box.width - side - unit * 2.4
  roundRect(context, main, box.y + unit * 0.9, mainWidth, unit * 1.8, unit * 0.9)
  context.strokeStyle = tone.rule
  context.stroke()
  write('Search or jump to…', main + unit * 0.8, box.y + unit * 2.05, unit * 0.66, 400, tone.muted)
  write('⌘K', main + mainWidth - unit * 1.9, box.y + unit * 2.05, unit * 0.62, 500, tone.muted)

  const titleY = box.y + unit * 5.2
  if (kind === 'agents') {
    write('Agents', main, titleY, unit * 1.35, 600, tone.text)
    write('4 running · 12 shipped this week', main, titleY + unit * 1.2, unit * 0.66, 400, tone.muted)
    const chartTop = titleY + unit * 2.2
    const chartHeight = unit * 6.5
    const bars = 18
    const barWidth = mainWidth / bars - unit * 0.22
    const highlight = Math.floor(time * 1.6) % bars
    for (let index = 0; index < bars; index++) {
      const value = 0.25 + 0.65 * Math.abs(Math.sin(index * 0.55 + time * 0.8))
      context.fillStyle = index === highlight ? (finished ? CELESTE : tone.muted) : tone.wire
      roundRect(context, main + index * (barWidth + unit * 0.22), chartTop + chartHeight * (1 - value), barWidth, chartHeight * value, unit * 0.18)
      context.fill()
    }
    agentRows.forEach((row, index) => {
      const rowY = chartTop + chartHeight + unit * (2.2 + index * 2)
      context.fillStyle = tone.rule
      context.fillRect(main, rowY + unit * 0.8, mainWidth, Math.max(1, unit * 0.05))
      write(row, main, rowY, unit * 0.72, 500, tone.text)
      const state = agentStates[(index + Math.floor(time * 0.7)) % 3]
      const pillWidth = unit * 4
      context.fillStyle = state === 'Shipped' ? (finished ? CELESTE : tone.wire) : tone.soft
      roundRect(context, main + mainWidth - pillWidth, rowY - unit * 0.9, pillWidth, unit * 1.3, unit * 0.65)
      context.fill()
      write(state, main + mainWidth - pillWidth + unit * 0.65, rowY - unit * 0.05, unit * 0.6, 500, state === 'Shipped' ? '#ffffff' : tone.text)
      if (state === 'Running') {
        const pulse = (time * 1.5) % 1
        context.fillStyle = finished ? CELESTE : tone.muted
        context.globalAlpha = 1 - pulse
        context.beginPath()
        context.arc(main + mainWidth - pillWidth - unit * 0.9, rowY - unit * 0.25, unit * (0.2 + pulse * 0.35), 0, Math.PI * 2)
        context.fill()
        context.globalAlpha = 1
      }
    })
  }

  if (kind === 'accounts') {
    write('Accounts', main, titleY, unit * 1.35, 600, tone.text)
    let chipX = main
    ;['Employees 500+', 'Has broker', 'Signal: hiring'].forEach((chip) => {
      context.font = `500 ${unit * 0.6}px ${SANS}`
      const width = context.measureText(chip).width + unit * 1.4
      roundRect(context, chipX, titleY + unit * 0.8, width, unit * 1.3, unit * 0.65)
      context.strokeStyle = tone.rule
      context.stroke()
      write(chip, chipX + unit * 0.7, titleY + unit * 1.67, unit * 0.6, 500, tone.text)
      chipX += width + unit * 0.5
    })
    const tableTop = titleY + unit * 3.6
    write('Company', main, tableTop, unit * 0.56, 500, tone.muted)
    write('Employees', main + mainWidth * 0.62, tableTop, unit * 0.56, 500, tone.muted)
    const highlight = Math.floor(time * 1.1) % accounts.length
    accounts.forEach(([name, size], index) => {
      const rowY = tableTop + unit * (1.9 + index * 1.75)
      if (index === highlight) {
        context.fillStyle = finished ? tone.soft : tone.side
        roundRect(context, main - unit * 0.4, rowY - unit * 1.05, mainWidth + unit * 0.8, unit * 1.55, unit * 0.35)
        context.fill()
      }
      context.fillStyle = index === highlight && finished ? CELESTE : tone.wire
      context.beginPath()
      context.arc(main + unit * 0.35, rowY - unit * 0.28, unit * 0.32, 0, Math.PI * 2)
      context.fill()
      write(name, main + unit * 1.2, rowY, unit * 0.68, 500, tone.text)
      write(size, main + mainWidth * 0.62, rowY, unit * 0.68, 400, tone.muted)
    })
  }

  if (kind === 'release') {
    write('Release 4.18', main, titleY, unit * 1.35, 600, tone.text)
    const progress = (time * 0.12) % 1.15
    const clamped = Math.min(progress, 1)
    context.fillStyle = tone.wire
    roundRect(context, main, titleY + unit * 1.2, mainWidth, unit * 0.5, unit * 0.25)
    context.fill()
    context.fillStyle = finished ? CELESTE : tone.muted
    roundRect(context, main, titleY + unit * 1.2, mainWidth * clamped, unit * 0.5, unit * 0.25)
    context.fill()
    const done = Math.floor(clamped * checks.length + 0.001)
    checks.forEach((check, index) => {
      const rowY = titleY + unit * (3.8 + index * 2)
      const complete = index < done
      context.beginPath()
      context.arc(main + unit * 0.5, rowY - unit * 0.3, unit * 0.5, 0, Math.PI * 2)
      if (complete) {
        context.fillStyle = finished ? CELESTE : tone.muted
        context.fill()
        write('✓', main + unit * 0.2, rowY, unit * 0.62, 600, '#ffffff')
      } else {
        context.strokeStyle = tone.rule
        context.stroke()
      }
      write(check, main + unit * 1.6, rowY, unit * 0.72, 500, complete ? tone.text : tone.muted)
    })
  }

  context.restore()
}

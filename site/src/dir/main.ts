import '@fontsource-variable/inter-tight'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/fraunces'
import '@fontsource/instrument-serif'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import './dir.css'
import { tinta } from './tinta'
import { puntos } from './puntos'
import { modulo } from './modulo'
import { diario } from './diario'
import { franjas } from './franjas'

export type Direction = {
  id: string
  name: string
  idea: string
  references: string
  mount: (frame: HTMLElement) => void
}

const directions: Direction[] = [tinta, puntos, modulo, diario, franjas]
const board = document.querySelector<HTMLElement>('#board')!

await document.fonts.ready

const only = new URLSearchParams(location.search).get('only')

directions
  .filter((direction) => !only || direction.id === only)
  .forEach((direction, index) => {
    const section = document.createElement('section')
    section.className = 'direction'
    section.innerHTML = `
      <div class="frame frame-${direction.id}"></div>
      <footer class="caption">
        <span class="caption-index">${String(index + 1).padStart(2, '0')}</span>
        <strong>${direction.name}</strong>
        <span>${direction.idea}</span>
        <span class="caption-refs">${direction.references}</span>
      </footer>`
    board.append(section)
    direction.mount(section.querySelector<HTMLElement>('.frame')!)
  })

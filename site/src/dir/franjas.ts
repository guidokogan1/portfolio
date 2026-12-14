import { gsap } from 'gsap'
import type { Direction } from './main'

const STRIPES = 9

export function mountFranjas(frame: HTMLElement) {
  const name = `<h1 class="name">Guido<br/>Kogan</h1>`
  frame.innerHTML = `
    <div class="layer white">${name}</div>
    <div class="layer celeste">${name}</div>
    <header class="bar"><span>Guido Kogan</span><nav><span>Work</span><span>About</span><span>Contact</span></nav></header>
    <div class="foot"><span>Design engineer. From the first sketch to production.</span><span>Buenos Aires · US teams</span></div>`
  const celeste = frame.querySelector<HTMLElement>('.layer.celeste')!
  const state = { shift: 0, open: 0, focus: 0.5 }

  const paint = () => {
    const stops: string[] = []
    const width = 100 / STRIPES
    for (let index = 0; index < STRIPES; index++) {
      if (index % 2 === 0) continue
      const center = (index + 0.5) * width + state.shift
      const distance = Math.abs(center / 100 - state.focus)
      const half = (width / 2) * state.open * (1 + (1 - Math.min(1, distance * 2.5)) * 0.35)
      stops.push(`${(center - half).toFixed(2)}% 0, ${(center + half).toFixed(2)}% 0, ${(center + half).toFixed(2)}% 100%, ${(center - half).toFixed(2)}% 100%, ${(center - half).toFixed(2)}% 0`)
    }
    celeste.style.clipPath = `polygon(evenodd, 0 0, ${stops.join(', ')}, 0 0)`
  }

  gsap.to(state, { open: 1, duration: 1.6, ease: 'expo.inOut', onUpdate: paint })
  gsap.to(state, { shift: width(), duration: 6, ease: 'sine.inOut', repeat: -1, yoyo: true, onUpdate: paint })
  frame.addEventListener('pointermove', (event) => {
    const bounds = frame.getBoundingClientRect()
    gsap.to(state, { focus: (event.clientX - bounds.left) / bounds.width, duration: 0.8, ease: 'power3.out', onUpdate: paint })
  })
  paint()

  function width() {
    return 100 / STRIPES / 2
  }
}

export const franjas: Direction = {
  id: 'franjas',
  name: 'Franjas',
  idea: 'Celeste and white bands that open like a shutter and slice the name in two colors. Bold, flat, personal: the colors you grew up with, never a crest.',
  references: 'Exo Ape · Locomotive · Swiss type',
  mount: mountFranjas,
}

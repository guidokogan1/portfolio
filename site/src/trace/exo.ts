import '@fontsource-variable/inter-tight'
import '@fontsource/instrument-serif/400-italic.css'
import '@fontsource/jetbrains-mono/500.css'
import './exo.css'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { darkTone, drawScreen, lightTone, type ScreenKind } from '../foco/screens'

gsap.registerPlugin(ScrollTrigger)

const lenis = new Lenis({ lerp: 0.09 })
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)

const cursor = document.querySelector<HTMLElement>('.cursor')!
const cursorLabel = cursor.querySelector('span')!
const cursorX = gsap.quickTo(cursor, 'x', { duration: 0.5, ease: 'power3.out' })
const cursorY = gsap.quickTo(cursor, 'y', { duration: 0.5, ease: 'power3.out' })
const pointer = { x: window.innerWidth * 0.08, y: 110 }
cursorX(pointer.x)
cursorY(pointer.y)

window.addEventListener('pointermove', (event) => {
  pointer.x = event.clientX
  pointer.y = event.clientY
  cursorX(pointer.x)
  cursorY(pointer.y)
})

function setCursorLabel(text: string, scale: number) {
  cursorLabel.textContent = text
  gsap.to(cursor, { scale, duration: 0.4, ease: 'power3.out' })
}

function splitWords(element: HTMLElement) {
  const words = element.textContent!.trim().split(/\s+/)
  element.innerHTML = words.map((word) => `<span class="word">${word}</span>`).join(' ')
  return element.querySelectorAll<HTMLElement>('.word')
}

function intro() {
  gsap.from('.giant .line > span', { yPercent: 105, duration: 1.4, ease: 'expo.out', stagger: 0.08, delay: 0.2 })
  gsap.from('.hero-lede, .top, .explore', { opacity: 0, y: 14, duration: 1.1, ease: 'power3.out', stagger: 0.08, delay: 0.55 })
  gsap.to('.giant', { yPercent: -38, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
  gsap.to('.hero-lede', { opacity: 0, y: -60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '45% top', scrub: true } })
}

function introCopy() {
  const words = splitWords(document.querySelector<HTMLElement>('.intro .split')!)
  gsap.fromTo(words, { opacity: 0.16 }, { opacity: 1, stagger: 0.06, ease: 'none', scrollTrigger: { trigger: '.intro', start: 'top 70%', end: 'center 45%', scrub: true } })
}

function work() {
  const section = document.querySelector<HTMLElement>('.work')!
  ScrollTrigger.create({
    trigger: section,
    start: 'top 50%',
    end: 'bottom 50%',
    onToggle: (self) => document.body.classList.toggle('on-light', self.isActive),
  })
  const items = gsap.utils.toArray<HTMLElement>('.work-list li')
  gsap.set(items, { yPercent: 60, opacity: 0 })
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    gsap.to(items, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.07, clearProps: 'opacity,transform' })
    observer.disconnect()
  }, { threshold: 0.15 })
  observer.observe(document.querySelector('.work-list')!)

  const preview = document.querySelector<HTMLCanvasElement>('.preview')!
  const context = preview.getContext('2d')!
  const scale = Math.min(window.devicePixelRatio, 2)
  preview.width = 380 * scale
  preview.height = 260 * scale
  const previewX = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3.out' })
  const previewY = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3.out' })
  let active: ScreenKind | null = null
  let color = '#5b9ee0'
  const colors: Record<string, string> = { agents: '#5b9ee0', accounts: '#e9dfcf', release: '#13243a' }

  section.querySelectorAll<HTMLElement>('.work-list li').forEach((item) => {
    item.addEventListener('pointerenter', () => {
      active = item.dataset.kind as ScreenKind
      color = colors[active]
      setCursorLabel('View', 1.5)
      gsap.to(preview, { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' })
    })
    item.addEventListener('pointerleave', () => {
      setCursorLabel('', 1)
      gsap.to(preview, { opacity: 0, scale: 0.92, duration: 0.4, ease: 'power3.out' })
    })
  })

  gsap.ticker.add((time) => {
    previewX(pointer.x + 40)
    previewY(pointer.y - 130)
    if (!active) return
    context.setTransform(scale, 0, 0, scale, 0, 0)
    context.fillStyle = color
    context.fillRect(0, 0, 380, 260)
    drawScreen(context, { x: 44, y: 40, width: 380, height: 245 }, time, true, active, active === 'release' ? darkTone : lightTone)
  })
}

function reel() {
  const frame = document.querySelector<HTMLElement>('.reel-frame')!
  const canvas = document.querySelector<HTMLCanvasElement>('.reel-canvas')!
  const context = canvas.getContext('2d')!
  const kinds: ScreenKind[] = ['agents', 'accounts', 'release']
  const backgrounds = ['#1a2c44', '#e9dfcf', '#5b9ee0']

  const timeline = gsap.timeline({ scrollTrigger: { trigger: '.reel', start: 'top top', end: 'bottom bottom', scrub: true } })
  timeline
    .to('.word-left', { xPercent: -140, ease: 'none' }, 0)
    .to('.word-right', { xPercent: 140, ease: 'none' }, 0)
    .to(frame, { width: '100vw', height: '100vh', borderRadius: 0, ease: 'power2.inOut' }, 0)
    .to('.reel-words', { opacity: 0, ease: 'none' }, 0.55)

  ScrollTrigger.create({ trigger: '.reel', start: 'top 60%', end: 'bottom 40%', onToggle: (self) => setCursorLabel(self.isActive ? 'Play' : '', self.isActive ? 1.2 : 1) })

  gsap.ticker.add((time) => {
    const scale = Math.min(window.devicePixelRatio, 2)
    const width = frame.clientWidth
    const height = frame.clientHeight
    if (canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) {
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
    }
    const index = Math.floor(time / 3.2) % kinds.length
    context.setTransform(scale, 0, 0, scale, 0, 0)
    context.fillStyle = backgrounds[index]
    context.fillRect(0, 0, width, height)
    const screenHeight = Math.max(height * 0.72, 60)
    const screenWidth = screenHeight * 1.56
    const drift = ((time % 3.2) / 3.2) * 40
    drawScreen(context, { x: width / 2 - screenWidth / 2 + 20 - drift, y: height * 0.2, width: screenWidth, height: screenHeight }, time, true, kinds[index], index === 0 ? darkTone : lightTone)
  })
}

function story() {
  gsap.from('.story h2 .line > span', { yPercent: 105, duration: 1.3, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.story', start: 'top 70%' } })
  gsap.from('.steps li', { opacity: 0, y: 40, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.steps', start: 'top 80%' } })
}

async function start() {
  await document.fonts.ready
  intro()
  introCopy()
  work()
  reel()
  story()
  document.querySelectorAll('a').forEach((link) => {
    link.addEventListener('pointerenter', () => gsap.to(cursor, { scale: 0.5, duration: 0.3 }))
    link.addEventListener('pointerleave', () => gsap.to(cursor, { scale: 1, duration: 0.3 }))
  })
  ScrollTrigger.create({ start: 80, onEnter: () => setCursorLabel('', 1), onLeaveBack: () => setCursorLabel('Scroll', 1) })
}

start()

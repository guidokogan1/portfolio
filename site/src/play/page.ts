import gsap from 'gsap'
import { meanings, type SymbolKey } from './symbols'
import { paintWork, postsMarkup, story, works } from './common'

export type WorkLayout = 'rows' | 'grid' | 'alternate'

const order: SymbolKey[] = ['pointer', 'pen', 'frame', 'code', 'braces', 'claude', 'cursor', 'g', 'k']

function workMarkup(layout: WorkLayout, index: number) {
  const work = works[index]
  if (layout === 'rows') return `<article class="work"><span class="index">${String(index + 1).padStart(2, '0')}</span><h3>${work.title}</h3><p>${work.tag}<span>${work.year}</span></p><canvas data-thread-x="0.5" data-thread-y="0.5"></canvas></article>`
  if (layout === 'grid') return `<figure class="work"><canvas data-thread-x="0.5" data-thread-y="0.5"></canvas><figcaption>${work.title}<span>${work.tag}, ${work.year}</span></figcaption></figure>`
  const side = index % 2 ? 'right' : 'left'
  return `<article class="work ${side}"><canvas data-thread-x="${index % 2 ? 0.15 : 0.85}" data-thread-y="0.5"></canvas><div class="work-text"><h3>${work.title}</h3><p>${work.tag}, ${work.year}</p></div></article>`
}

export function fillPage(layout: WorkLayout) {
  document.querySelectorAll('.story-text').forEach((element) => (element.textContent = story))
  const list = document.querySelector('.meaning-list')
  if (list) {
    list.innerHTML = order.map((key, index) => `<li${index === 0 || index === order.length - 1 ? ' data-thread-x="0.5" data-thread-y="0.5"' : ''}><h3>${meanings[key].title}</h3><p>${meanings[key].text}</p></li>`).join('')
  }
  const slot = document.querySelector('.posts-slot')
  if (slot) slot.outerHTML = postsMarkup()
  const workList = document.querySelector('.work-list')!
  workList.innerHTML = works.map((_, index) => workMarkup(layout, index)).join('')
  workList.querySelectorAll('canvas').forEach((canvas, index) => paintWork(canvas, works[index], index))
}

export function revealPage() {
  gsap.from('.story-text', { opacity: 0, y: 40, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.story-text', start: 'top 85%' } })
  gsap.utils.toArray<HTMLElement>('.meanings .line > span, .posts .line > span').forEach((line) => gsap.from(line, { yPercent: 110, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: line, start: 'top 88%' } }))
  gsap.from('.meaning-list li', { y: 50, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: '.meaning-list', start: 'top 82%' } })
  gsap.from('.post', { y: 120, rotate: (index) => [-6, 0, 6][index], opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.post-row', start: 'top 88%' } })
  gsap.utils.toArray<HTMLElement>('.work').forEach((work) => gsap.from(work, { y: 70, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: work, start: 'top 90%' } }))
}

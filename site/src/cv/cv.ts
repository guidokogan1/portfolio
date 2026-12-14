import '@fontsource-variable/inter-tight'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import '../play/play.css'
import '../play/r7.css'
import '../play/r8.css'
import './cv.css'
import gsap from 'gsap'
import { built, email, experience, intro, linkedin, skills } from './resume'

const links = [`<a class="pill light" href="mailto:${email}">${email}</a>`, linkedin && `<a class="pill light" href="${linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>`].filter(Boolean).join('')

const roles = experience
  .map((role) => `<li class="cv-row reveal"><span class="cv-years">${role.years}</span><div><h3>${role.company}</h3><p class="cv-title">${role.title}</p></div><p class="cv-text">${role.text}</p></li>`)
  .join('')

const shipped = built
  .map((item) => `<li class="cv-row reveal"><span class="cv-years"><i class="tag built">Designed and built</i></span><div><h3><a href="${item.url}"${item.url.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${item.name}</a></h3></div><p class="cv-text">${item.text}</p></li>`)
  .join('')

const groups = skills.map(([group, items]) => `<li class="reveal"><h4>${group}</h4>${items.map((item) => `<span>${item}</span>`).join('')}</li>`).join('')

document.querySelector('main')!.innerHTML = `
  <section class="cv-head">
    <h1><span class="line"><span>Guido Kogan</span></span><span class="line"><span>Product designer <em>who&nbsp;builds.</em></span></span></h1>
    <p class="cv-intro reveal">${intro}</p>
    <div class="cv-links reveal">${links}</div>
  </section>
  <section class="cv-section"><h2 class="reveal">Experience</h2><ol class="cv-list">${roles}</ol></section>
  <section class="cv-section"><h2 class="reveal">Also <em>shipped</em></h2><ol class="cv-list">${shipped}</ol></section>
  <section class="cv-section"><h2 class="reveal">Skills</h2><ul class="cv-skills">${groups}</ul></section>
  <footer class="cv-foot reveal">Guido Kogan · ${email}${linkedin ? ` · ${linkedin.replace(/^https?:\/\/(www\.)?/, '')}` : ''}</footer>`

const aura = document.createElement('div')
aura.className = 'aura'
aura.setAttribute('aria-hidden', 'true')
aura.innerHTML = '<i></i><i></i><i></i>'
document.body.prepend(aura)

document.querySelector('.print')!.addEventListener('click', () => window.print())

gsap.from('.cv-head .line > span', { yPercent: 100, duration: 1.6, ease: 'expo.out', stagger: 0.12 })

const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      entry.target.classList.add('in')
      observer.unobserve(entry.target)
    }),
  { rootMargin: '0px 0px -8% 0px' },
)
document.querySelectorAll('.reveal').forEach((element) => observer.observe(element))

import '@fontsource-variable/inter-tight'
import '@fontsource/instrument-serif/400.css'
import '@fontsource/instrument-serif/400-italic.css'
import '../play/play.css'
import '../play/r7.css'
import '../play/r8.css'
import './cv.css'
import gsap from 'gsap'
import { projects } from '../play/content8'
import { email, experience, help, intro, linkedin, now, skills } from './resume'

const linkedinLabel = linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

const links = [`<a class="pill dark" href="mailto:${email}">${email} <i>•</i></a>`, linkedin && `<a class="pill light" href="${linkedin}" target="_blank" rel="noopener">LinkedIn ↗</a>`].filter(Boolean).join('')

const roles = experience
  .map(
    (role) => `<li class="cv-row reveal"><span class="cv-years">${role.years}</span><div><h3>${role.slug ? `<a href="case.html?p=${role.slug}">${role.company}</a>` : role.company}</h3><p class="cv-title">${role.title}</p></div><div class="cv-detail"><ul class="cv-points">${role.points.map((point) => `<li>${point}</li>`).join('')}</ul>${role.clients ? `<ol class="cv-clients">${role.clients.map((client) => `<li><div class="cv-client-head"><h4>${client.slug ? `<a href="case.html?p=${client.slug}">${client.company}</a>` : client.company}</h4><span>${client.years}</span></div><p class="cv-client-title">${client.title}</p><p>${client.text}</p></li>`).join('')}</ol>` : ''}</div></li>`,
  )
  .join('')

const work = projects
  .map(
    (project) => `<li class="cv-work reveal"><a href="case.html?p=${project.slug}"><span class="cv-work-shot"><img src="${project.image}" alt="" loading="lazy" /></span><span class="cv-work-name">${project.title}</span><span class="cv-work-role">${project.role} · ${project.year}</span>${project.built ? '<i class="tag built">Designed and built</i>' : '<i class="tag">Designed</i>'}</a></li>`,
  )
  .join('')

const groups = skills.map(([group, items]) => `<li class="reveal"><h4>${group}</h4>${items.map((item) => `<span>${item}</span>`).join('')}</li>`).join('')

document.querySelector('main')!.innerHTML = `
  <section class="cv-head">
    <div class="cv-head-text">
      <h1><span class="line"><span>Guido Kogan</span></span><span class="line"><span>Product designer <em>who&nbsp;builds.</em></span></span></h1>
      <p class="cv-intro reveal">${intro}</p>
      <p class="cv-now reveal"><i></i>${now}</p>
      <div class="cv-links reveal">${links}</div>
    </div>
    <figure class="cv-photo reveal"><img src="guido.webp" alt="Guido Kogan" /></figure>
  </section>
  <section class="cv-section cv-help"><h2 class="reveal">How I can <em>help</em></h2><div class="cv-help-text">${help.map((paragraph) => `<p class="reveal">${paragraph}</p>`).join('')}</div></section>
  <section class="cv-section"><h2 class="reveal">Experience</h2><ol class="cv-list">${roles}</ol></section>
  <section class="cv-section cv-work-section"><h2 class="reveal">Selected <em>work</em></h2><ul class="cv-work-list">${work}</ul></section>
  <section class="cv-section"><h2 class="reveal">Skills</h2><ul class="cv-skills">${groups}</ul></section>
  <footer class="cv-foot reveal">Guido Kogan · <a href="mailto:${email}">${email}</a>${linkedin ? ` · <a href="${linkedin}" target="_blank" rel="noopener">${linkedinLabel}</a>` : ''}</footer>`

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

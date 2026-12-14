import '@fontsource-variable/inter-tight'
import '@fontsource/jetbrains-mono/500.css'
import '@fontsource/instrument-serif/400.css'
import './foco.css'
import * as THREE from 'three'
import gsap from 'gsap'
import { scenes, type Input, type SceneId } from './scenes'

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

const fragmentShader = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uRaw;
uniform sampler2D uSharp;
uniform sampler2D uName;
uniform sampler2D uNameBlur;
uniform vec2 uResolution;
uniform vec2 uSharpOrigin;
uniform float uSharpSize;
uniform vec2 uLens;
uniform float uRadius;
uniform vec2 uVelocity;
uniform float uFocusName;
uniform vec3 uNameColor;
uniform float uDark;
uniform float uMagnify;

const vec3 celeste = vec3(0.357, 0.62, 0.878);

vec3 sharpAt(vec2 position) {
  return texture2D(uSharp, clamp((position - uSharpOrigin) / uSharpSize, 0.0, 1.0)).rgb;
}

void main() {
  vec2 position = vUv * uResolution;
  vec3 raw = texture2D(uRaw, vUv).rgb;
  float nameAlpha = mix(texture2D(uNameBlur, vUv).a * 0.85, texture2D(uName, vUv).a, uFocusName);
  vec3 base = mix(raw, uNameColor, nameAlpha);

  vec2 offset = position - uLens;
  float speed = length(uVelocity);
  vec2 direction = speed > 0.001 ? uVelocity / speed : vec2(1.0, 0.0);
  float stretch = 1.0 + min(speed * 0.012, 0.32);
  float along = dot(offset, direction) / stretch;
  float across = dot(offset, vec2(-direction.y, direction.x)) * mix(1.0, stretch, 0.6);
  vec2 shaped = direction * along + vec2(-direction.y, direction.x) * across;
  float distanceRatio = length(shaped) / uRadius;

  vec2 lightDirection = normalize(vec2(-0.55, 0.65));
  vec2 causticCenter = uLens - lightDirection * uRadius * 1.15;
  float caustic = exp(-pow(length(position - causticCenter) / (uRadius * 0.75), 2.0));
  float shadow = exp(-pow(length(position - (uLens - lightDirection * uRadius * 0.35)) / (uRadius * 1.2), 4.0));
  vec3 outside = base * (1.0 - shadow * mix(0.07, 0.25, uDark)) + mix(vec3(1.0), celeste, 0.55) * caustic * mix(0.16, 0.22, uDark);

  float edgeWidth = 1.5 / uRadius;
  float inside = 1.0 - smoothstep(1.0 - edgeWidth, 1.0, distanceRatio);
  if (inside <= 0.0) {
    gl_FragColor = vec4(outside, 1.0);
    return;
  }

  float r = clamp(distanceRatio, 0.0, 1.0);
  float height = sqrt(max(1.0 - r * r, 0.0));
  vec3 normal = normalize(vec3(shaped / uRadius, height));
  float magnify = uMagnify + (1.0 - uMagnify) * pow(r, 2.2);
  vec2 samplePoint = uLens + offset * magnify;
  float split = pow(r, 3.0) * 0.022;
  vec3 seen = vec3(
    sharpAt(uLens + offset * (magnify - split)).r,
    sharpAt(samplePoint).g,
    sharpAt(uLens + offset * (magnify + split)).b
  );

  float fresnel = pow(r, 4.0);
  vec3 body = mix(seen, mix(seen, celeste, 0.35), fresnel * 0.55);
  float specular = pow(max(dot(normal, normalize(vec3(lightDirection, 0.9))), 0.0), 38.0);
  float softLight = pow(max(dot(normal, normalize(vec3(lightDirection, 1.4))), 0.0), 6.0);
  float rim = smoothstep(0.86, 0.995, r);
  float darkRim = smoothstep(0.93, 1.0, r) * (1.0 - softLight);
  vec3 glass = body + vec3(1.0) * specular * 0.75 + vec3(1.0) * softLight * 0.06 + vec3(1.0) * rim * mix(0.22, 0.3, uDark) - vec3(0.06) * darkRim;

  gl_FragColor = vec4(mix(outside, glass, inside), 1.0);
}
`

const sceneIds = Object.keys(scenes) as SceneId[]
const requested = new URLSearchParams(location.search).get('v') as SceneId | null
const scene = scenes[requested && sceneIds.includes(requested) ? requested : 'profundidad']
document.body.classList.add(`v-${scene.id}`)
document.querySelectorAll<HTMLAnchorElement>('.variants a').forEach((link) => link.toggleAttribute('aria-current', link.dataset.variant === scene.id))

const hero = document.querySelector<HTMLElement>('.hero')!
const canvas = document.querySelector<HTMLCanvasElement>('canvas.glass')!
const hint = document.querySelector<HTMLElement>('.hint')!
const coarsePointer = window.matchMedia('(pointer: coarse)').matches
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false })
const camera = new THREE.Camera()
const stage = new THREE.Scene()

const rawCanvas = document.createElement('canvas')
const sharpCanvas = document.createElement('canvas')
const nameCanvas = document.createElement('canvas')
const nameBlurCanvas = document.createElement('canvas')
const rawScale = 0.6
const textures = [rawCanvas, sharpCanvas, nameCanvas, nameBlurCanvas].map((source) => {
  const texture = new THREE.CanvasTexture(source)
  texture.minFilter = THREE.LinearFilter
  texture.generateMipmaps = false
  return texture
})

const uniforms = {
  uRaw: { value: textures[0] },
  uSharp: { value: textures[1] },
  uName: { value: textures[2] },
  uNameBlur: { value: textures[3] },
  uResolution: { value: new THREE.Vector2() },
  uSharpOrigin: { value: new THREE.Vector2() },
  uSharpSize: { value: 1 },
  uLens: { value: new THREE.Vector2() },
  uRadius: { value: 70 },
  uVelocity: { value: new THREE.Vector2() },
  uFocusName: { value: 0 },
  uNameColor: { value: new THREE.Color(scene.nameColor) },
  uDark: { value: scene.dark ? 1 : 0 },
  uMagnify: { value: scene.magnify },
}

stage.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms })))

const lens = { x: 0, y: 0, radius: 70 }
const previous = { x: 0, y: 0 }
const state = { width: 0, height: 0, introDone: false, lastPointer: 0, pointerInside: false }
const restingRadius = () => (state.width < 760 ? 76 : 118)
const rawContext = rawCanvas.getContext('2d')!
const sharpContext = sharpCanvas.getContext('2d')!

function drawNameLayer(target: HTMLCanvasElement, scale: number, blur: number) {
  const context = target.getContext('2d')!
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, target.width, target.height)
  context.setTransform(scale, 0, 0, scale, 0, 0)
  context.filter = blur ? `blur(${blur}px)` : 'none'
  scene.drawName(context, state.width, state.height, '#000000')
  context.filter = 'none'
}

function layout() {
  const scale = Math.min(window.devicePixelRatio, 2)
  state.width = hero.clientWidth
  state.height = hero.clientHeight
  renderer.setPixelRatio(scale)
  renderer.setSize(state.width, state.height, false)
  for (const source of [nameCanvas, nameBlurCanvas]) {
    source.width = Math.round(state.width * scale)
    source.height = Math.round(state.height * scale)
  }
  rawCanvas.width = Math.round(state.width * rawScale)
  rawCanvas.height = Math.round(state.height * rawScale)
  drawNameLayer(nameCanvas, scale, 0)
  drawNameLayer(nameBlurCanvas, scale, 14)
  textures[2].needsUpdate = true
  textures[3].needsUpdate = true
  uniforms.uResolution.value.set(state.width * scale, state.height * scale)
}

const input: Input = { lensX: 0, lensY: 0, lensRadius: 100, lensSpeed: 0, blurScale: rawScale }

function drawRaw(seconds: number) {
  rawContext.setTransform(rawScale, 0, 0, rawScale, 0, 0)
  rawContext.fillStyle = scene.paper
  rawContext.fillRect(0, 0, state.width, state.height)
  scene.draw(rawContext, false, seconds, state.width, state.height, { ...input, blurScale: rawScale })
  textures[0].needsUpdate = true
}

function drawSharp(seconds: number, scale: number) {
  const size = Math.ceil((lens.radius * 2.8) / 32) * 32
  const pixels = Math.round(size * scale)
  if (sharpCanvas.width !== pixels) {
    sharpCanvas.width = pixels
    sharpCanvas.height = pixels
    textures[1].dispose()
  }
  const left = lens.x - size / 2
  const top = lens.y - size / 2
  sharpContext.setTransform(scale, 0, 0, scale, -left * scale, -top * scale)
  sharpContext.fillStyle = scene.lensPaper
  sharpContext.fillRect(left, top, size, size)
  scene.draw(sharpContext, true, seconds, state.width, state.height, input)
  scene.drawName(sharpContext, state.width, state.height, scene.nameColor)
  textures[1].needsUpdate = true
  uniforms.uSharpOrigin.value.set(left * scale, (state.height - top - size) * scale)
  uniforms.uSharpSize.value = pixels
}

const moveX = gsap.quickTo(lens, 'x', { duration: 0.55, ease: 'power3.out' })
const moveY = gsap.quickTo(lens, 'y', { duration: 0.55, ease: 'power3.out' })

hero.addEventListener('pointermove', (event) => {
  if (!state.introDone || event.pointerType === 'touch') return
  const bounds = hero.getBoundingClientRect()
  moveX(event.clientX - bounds.left)
  moveY(event.clientY - bounds.top)
  state.lastPointer = performance.now()
  state.pointerInside = true
  hint.style.opacity = '0'
})

hero.addEventListener('pointerleave', () => (state.pointerInside = false))

function intro() {
  const startRadius = Math.min(state.width, state.height) * (state.width < 760 ? 0.36 : 0.3)
  const resting = scene.wander(0, state.width, state.height)
  Object.assign(lens, { x: -startRadius, y: scene.nameCenter(state.width, state.height), radius: startRadius })
  if (reducedMotion) {
    uniforms.uFocusName.value = 1
    Object.assign(lens, { ...resting, radius: restingRadius() })
    state.introDone = true
    return
  }
  gsap
    .timeline({ delay: 0.35, onComplete: () => (state.introDone = true) })
    .to(lens, { x: state.width * 0.7, duration: 2.1, ease: 'power2.inOut' })
    .to(uniforms.uFocusName, { value: 1, duration: 1.4, ease: 'power2.out' }, 0.5)
    .to(lens, { x: resting.x, y: resting.y, radius: restingRadius() * 1.5, duration: 1.2, ease: 'power3.inOut' })
    .to(lens, { radius: restingRadius(), duration: 0.8, ease: 'elastic.out(1, 0.5)' })
    .from('.intro > *', { filter: 'blur(10px)', opacity: 0, y: 8, duration: 0.9, stagger: 0.12, ease: 'power2.out' }, 1.2)
    .from('.bar, .hint', { filter: 'blur(8px)', opacity: 0, duration: 0.8, ease: 'power2.out' }, 1.6)
}

function frame(time: number) {
  const seconds = time / 1000
  const idle = coarsePointer || !state.pointerInside || performance.now() - state.lastPointer > 2600
  if (state.introDone && idle) {
    const target = scene.wander(seconds - 4.5, state.width, state.height)
    moveX(target.x)
    moveY(target.y)
  }
  const scale = renderer.getPixelRatio()
  Object.assign(input, { lensX: lens.x, lensY: lens.y, lensRadius: lens.radius, lensSpeed: Math.hypot(lens.x - previous.x, lens.y - previous.y) })
  scene.update(seconds, input, state.width, state.height)
  drawRaw(seconds)
  drawSharp(seconds, scale)
  uniforms.uVelocity.value.lerp(new THREE.Vector2((lens.x - previous.x) * scale, -(lens.y - previous.y) * scale), 0.25)
  previous.x = lens.x
  previous.y = lens.y
  uniforms.uLens.value.set(lens.x * scale, (state.height - lens.y) * scale)
  uniforms.uRadius.value = lens.radius * scale
  renderer.render(stage, camera)
  requestAnimationFrame(frame)
}

async function start() {
  await Promise.all([
    document.fonts.load('500 100px "Inter Tight Variable"'),
    document.fonts.load('500 20px "JetBrains Mono"'),
    document.fonts.load('400 100px "Instrument Serif"'),
  ])
  layout()
  intro()
  requestAnimationFrame(frame)
  let resizeTimer = 0
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(layout, 150)
  })
  gsap.utils.toArray<HTMLElement>('.legend li').forEach((item) => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      gsap.fromTo(item, { filter: 'blur(12px)', opacity: 0.2 }, { filter: 'blur(0px)', opacity: 1, duration: 0.9, ease: 'power2.out' })
      observer.disconnect()
    }, { threshold: 0.4 })
    observer.observe(item)
  })
}

start()

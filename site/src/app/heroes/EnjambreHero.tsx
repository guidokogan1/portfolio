import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { enjambre } from '../../system/tokens'

const { color, motion } = enjambre

const COUNT = 26000
const FIELD_WIDTH = 11.5
const FIELD_HEIGHT = 6.9
const SAMPLE_WIDTH = 600
const SAMPLE_HEIGHT = 360
const CELL = 4

type Formation = (context: CanvasRenderingContext2D) => void

const roundedRect = (context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) => {
  context.beginPath()
  context.roundRect(x, y, width, height, radius)
}

const FORMATIONS: Formation[] = [
  (context) => {
    context.font = '500 150px "Space Grotesk Variable"'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText('Guido', SAMPLE_WIDTH / 2, SAMPLE_HEIGHT / 2 - 70)
    context.fillText('Kogan', SAMPLE_WIDTH / 2, SAMPLE_HEIGHT / 2 + 70)
  },
  (context) => {
    context.translate(SAMPLE_WIDTH / 2 - 70, SAMPLE_HEIGHT / 2 - 140)
    context.beginPath()
    context.moveTo(0, 0)
    context.lineTo(0, 250)
    context.lineTo(62, 192)
    context.lineTo(104, 282)
    context.lineTo(144, 262)
    context.lineTo(104, 176)
    context.lineTo(186, 168)
    context.closePath()
    context.fill()
  },
  (context) => {
    context.lineWidth = 9
    roundedRect(context, 90, 40, 420, 280, 18)
    context.stroke()
    context.fillRect(90, 40, 104, 280)
    ;[86, 132, 178, 224, 270].forEach((y, index) => {
      context.fillRect(222, y, index === 0 ? 180 : 250 - index * 18, 14)
    })
    context.fillRect(404, 70, 80, 30)
  },
  (context) => {
    context.font = '500 230px "JetBrains Mono"'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText('⌘K', SAMPLE_WIDTH / 2, SAMPLE_HEIGHT / 2 + 10)
  },
]

function sampleFormation(formation: Formation, random: () => number) {
  const canvas = document.createElement('canvas')
  canvas.width = SAMPLE_WIDTH
  canvas.height = SAMPLE_HEIGHT
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff'
  context.strokeStyle = '#fff'
  formation(context)
  const pixels = context.getImageData(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT).data
  const points: number[] = []
  for (let y = 0; y < SAMPLE_HEIGHT; y += CELL) {
    for (let x = 0; x < SAMPLE_WIDTH; x += CELL) {
      if (pixels[(y * SAMPLE_WIDTH + x) * 4 + 3] > 128) {
        points.push((x / SAMPLE_WIDTH - 0.5) * FIELD_WIDTH, -(y / SAMPLE_HEIGHT - 0.5) * FIELD_HEIGHT)
      }
    }
  }
  const target = new Float32Array(COUNT * 3)
  const shapeCount = points.length / 2
  for (let index = 0; index < COUNT; index++) {
    if (index < shapeCount * 3) {
      const pick = index % shapeCount
      target[index * 3] = points[pick * 2]
      target[index * 3 + 1] = points[pick * 2 + 1]
      target[index * 3 + 2] = index < shapeCount ? 0 : -0.6 - random() * 2.5
    } else {
      target[index * 3] = (random() - 0.5) * FIELD_WIDTH * 2.4
      target[index * 3 + 1] = (random() - 0.5) * FIELD_HEIGHT * 2.2
      target[index * 3 + 2] = -3 - random() * 10
    }
  }
  return { target, shapeCount }
}

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

const vertexShader = `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute float aSeed;
  uniform float uProgress;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uPointer;
  uniform float uShapeCount;
  varying float vEnergy;
  varying float vAccent;

  float easeSnap(float t) {
    return t < 0.5 ? 8.0 * t * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 4.0) / 2.0;
  }

  void main() {
    float delay = aSeed * 0.45 + length(aTo.xy) * 0.025;
    float local = clamp((uProgress - delay) / 0.5, 0.0, 1.0);
    float eased = easeSnap(local);
    vec3 scatter = vec3(sin(aSeed * 91.0), cos(aSeed * 47.0), sin(aSeed * 13.0)) * 2.4 * sin(local * 3.14159);
    vec3 position = mix(aFrom, aTo, eased) + scatter;
    float idle = step(uShapeCount, float(gl_VertexID));
    position.xy += vec2(sin(uTime * 0.3 + aSeed * 40.0), cos(uTime * 0.25 + aSeed * 30.0)) * 0.12 * idle;
    vec2 away = position.xy - uPointer.xy;
    float reach = smoothstep(1.6, 0.0, length(away)) * (1.0 - idle * 0.6);
    position.xy += normalize(away + 0.0001) * reach * 0.9;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * view;
    float onShape = 1.0 - step(uShapeCount, float(gl_VertexID));
    vAccent = step(0.86, fract(aSeed * 7.31)) * onShape;
    vEnergy = onShape * (0.55 + 0.45 * eased) + reach * 0.8;
    gl_PointSize = (onShape > 0.5 ? 6.0 : 3.0 + aSeed * 3.0) * uPixelRatio * (8.0 / -view.z);
  }
`

const fragmentShader = `
  uniform vec3 uInk;
  uniform vec3 uAccent;
  uniform vec3 uIdle;
  varying float vEnergy;
  varying float vAccent;

  void main() {
    vec2 centered = gl_PointCoord - 0.5;
    float dist = length(centered);
    float disc = smoothstep(0.5, 0.36, dist);
    if (disc < 0.01) discard;
    vec3 base = mix(uIdle, uInk, clamp(vEnergy, 0.0, 1.0));
    vec3 tint = mix(base, uAccent * 1.6, vAccent);
    float alpha = disc * mix(0.35, 1.0, clamp(vEnergy, 0.0, 1.0));
    gl_FragColor = vec4(tint * (0.6 + vEnergy * 0.9), alpha);
  }
`

export function EnjambreHero() {
  const material = useRef<THREE.ShaderMaterial>(null!)
  const geometry = useRef<THREE.BufferGeometry>(null!)
  const viewport = useThree((state) => state.viewport)
  const state = useRef({ formation: 0, cycleStart: 0, hold: 2.6 })
  const random = useMemo(() => seeded(11), [])
  const pointerActive = useRef(false)

  useEffect(() => {
    const activate = () => (pointerActive.current = true)
    window.addEventListener('pointermove', activate, { once: true })
    return () => window.removeEventListener('pointermove', activate)
  }, [])

  const formations = useMemo(() => FORMATIONS.map((formation) => sampleFormation(formation, random)), [random])

  const attributes = useMemo(() => {
    const from = new Float32Array(COUNT * 3)
    for (let index = 0; index < COUNT; index++) {
      from[index * 3] = (random() - 0.5) * FIELD_WIDTH * 2.4
      from[index * 3 + 1] = (random() - 0.5) * FIELD_HEIGHT * 2.2
      from[index * 3 + 2] = -3 - random() * 10
    }
    const seeds = new Float32Array(COUNT).map(() => random())
    return { from, to: formations[0].target.slice(), seeds }
  }, [formations, random])

  const uniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uPointer: { value: new THREE.Vector3(99, 99, 0) },
      uShapeCount: { value: formations[0].shapeCount },
      uInk: { value: new THREE.Color(color.ink) },
      uAccent: { value: new THREE.Color(color.accent) },
      uIdle: { value: new THREE.Color(color.muted) },
    }),
    [formations],
  )

  useEffect(() => {
    document.fonts.ready.then(() => {
      const refreshed = FORMATIONS.map((formation) => sampleFormation(formation, seeded(11)))
      refreshed.forEach((value, index) => (formations[index] = value))
      const toAttribute = geometry.current.getAttribute('aTo') as THREE.BufferAttribute
      ;(toAttribute.array as Float32Array).set(formations[state.current.formation].target)
      toAttribute.needsUpdate = true
      uniforms.uShapeCount.value = formations[state.current.formation].shapeCount
    })
  }, [formations, uniforms])

  useFrame(({ clock, pointer }) => {
    const elapsed = clock.elapsedTime
    const morphDuration = motion.durations.scene
    const cycle = state.current
    const progress = (elapsed - cycle.cycleStart) / morphDuration
    uniforms.uTime.value = elapsed
    uniforms.uProgress.value = Math.min(progress, 1.2)
    if (pointerActive.current) uniforms.uPointer.value.set((pointer.x * viewport.width) / 2, (pointer.y * viewport.height) / 2, 0)
    if (progress > 1 + cycle.hold / morphDuration) {
      const fromAttribute = geometry.current.getAttribute('aFrom') as THREE.BufferAttribute
      const toAttribute = geometry.current.getAttribute('aTo') as THREE.BufferAttribute
      ;(fromAttribute.array as Float32Array).set(toAttribute.array as Float32Array)
      cycle.formation = (cycle.formation + 1) % formations.length
      ;(toAttribute.array as Float32Array).set(formations[cycle.formation].target)
      fromAttribute.needsUpdate = true
      toAttribute.needsUpdate = true
      uniforms.uShapeCount.value = Math.max(formations[cycle.formation].shapeCount, 0)
      cycle.cycleStart = elapsed
    }
  })

  return (
    <>
      <color attach="background" args={[color.background]} />
      <points frustumCulled={false}>
        <bufferGeometry ref={geometry}>
          <bufferAttribute attach="attributes-position" args={[attributes.from, 3]} />
          <bufferAttribute attach="attributes-aFrom" args={[attributes.from, 3]} />
          <bufferAttribute attach="attributes-aTo" args={[attributes.to, 3]} />
          <bufferAttribute attach="attributes-aSeed" args={[attributes.seeds, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  )
}

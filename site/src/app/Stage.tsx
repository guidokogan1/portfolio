import { Suspense, type ReactNode } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { EffectComposer, Noise, SMAA, ToneMapping, Vignette, Bloom } from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'

export type StageProps = {
  children: ReactNode
  fov?: number
  position?: THREE.Vector3Tuple
  grain?: number
  bloom?: { intensity: number; threshold: number } | null
  vignette?: number
  shadows?: boolean
}

export function Stage({ children, fov = 30, position = [0, 0, 13], grain = 0.045, bloom = null, vignette = 0.25, shadows = false }: StageProps) {
  return (
    <Canvas
      className="stage"
      dpr={[1, 2]}
      camera={{ fov, position, near: 0.1, far: 100 }}
      gl={{ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }}
      flat
      shadows={shadows}
    >
      <Suspense fallback={null}>
        {children}
        <EffectComposer multisampling={0} frameBufferType={THREE.HalfFloatType}>
          <SMAA />
          {bloom ? <Bloom mipmapBlur intensity={bloom.intensity} luminanceThreshold={bloom.threshold} luminanceSmoothing={0.2} /> : <></>}
          <ToneMapping mode={ToneMappingMode.NEUTRAL} />
          <Vignette eskil={false} offset={0.35} darkness={vignette} />
          <Noise premultiply blendFunction={BlendFunction.OVERLAY} opacity={grain} />
        </EffectComposer>
      </Suspense>
    </Canvas>
  )
}

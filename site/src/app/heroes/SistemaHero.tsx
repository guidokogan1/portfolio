import { useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Float, MeshTransmissionMaterial, RoundedBox, Text } from '@react-three/drei'
import { easing } from 'maath'
import { sistema } from '../../system/tokens'
import { Studio } from '../studio'
import { snapshotState } from '../snapshot'

const { color, type } = sistema
const fontDisplay = type.display.file
const fontLabel = type.label.file
const LABEL_LAYER = 1

function LabelLayerGate() {
  useFrame(({ camera }) => camera.layers.disable(LABEL_LAYER), -1)
  useFrame(({ camera }) => camera.layers.enable(LABEL_LAYER), 0.5)
  return null
}

function Glass({ tint = '#ffffff', thickness = 0.55 }: { tint?: string; thickness?: number }) {
  return (
    <MeshTransmissionMaterial
      samples={4}
      resolution={512}
      thickness={thickness}
      roughness={0.06}
      ior={1.35}
      chromaticAberration={0.08}
      anisotropicBlur={0.15}
      distortion={0.18}
      distortionScale={0.4}
      temporalDistortion={0.04}
      clearcoat={1}
      clearcoatRoughness={0.05}
      color={tint}
      attenuationColor={'#cfe3f7'}
      attenuationDistance={2.4}
      background={new THREE.Color(color.background)}
    />
  )
}

function Solid({ tint, roughness = 0.25 }: { tint: string; roughness?: number }) {
  return <meshPhysicalMaterial color={tint} roughness={roughness} clearcoat={1} clearcoatRoughness={0.12} />
}

function Pressable({ children, position, rotation }: { children: ReactNode; position: THREE.Vector3Tuple; rotation?: THREE.Vector3Tuple }) {
  const group = useRef<THREE.Group>(null!)
  const [pressed, setPressed] = useState(false)
  const [hovered, setHovered] = useState(false)
  useFrame((_, delta) => {
    const depth = pressed ? -0.22 : hovered ? 0.12 : 0
    const scale = pressed ? 0.95 : hovered ? 1.03 : 1
    easing.damp(group.current.position, 'z', position[2] + depth, 0.12, delta)
    easing.damp3(group.current.scale, [scale, scale, scale], 0.1, delta)
  })
  return (
    <group
      ref={group}
      position={position}
      rotation={rotation}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => {
        setHovered(false)
        setPressed(false)
      }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
    >
      {children}
    </group>
  )
}

type LabelProps = { children: ReactNode; size?: number; tint?: string; position?: THREE.Vector3Tuple; font?: string; anchorX?: 'left' | 'center' | 'right' }

function Label({ children, size = 0.26, tint = color.ink, position = [0, 0, 0.19], font = fontDisplay, anchorX = 'center' }: LabelProps) {
  return (
    <Text layers-mask={1 << LABEL_LAYER} font={font} fontSize={size} letterSpacing={-0.02} color={tint} anchorX={anchorX} anchorY="middle" position={position}>
      {children}
    </Text>
  )
}

function ButtonComponent() {
  return (
    <Pressable position={[-3.3, 1.6, 1.6]} rotation={[0.08, 0.32, -0.06]}>
      <RoundedBox args={[2.5, 0.86, 0.34]} radius={0.17} smoothness={8}>
        <Solid tint={color.accent} roughness={0.18} />
      </RoundedBox>
      <Label tint={color.accentInk} size={0.3}>
        Ship it
      </Label>
    </Pressable>
  )
}

function ToggleComponent() {
  const knob = useRef<THREE.Mesh>(null!)
  const track = useRef<THREE.Mesh>(null!)
  const fill = useMemo(() => new THREE.Color(), [])
  useFrame(({ clock }, delta) => {
    const on = Math.floor(clock.elapsedTime / 2.2) % 2 === 0
    easing.damp(knob.current.position, 'x', on ? 0.36 : -0.36, 0.09, delta)
    const material = track.current.material as THREE.MeshPhysicalMaterial
    fill.set(on ? color.accent : '#ffffff')
    easing.dampC(material.color, fill, 0.12, delta)
  })
  return (
    <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.5}>
      <Pressable position={[3.7, 2.2, 0.6]} rotation={[0.18, -0.42, 0.1]}>
        <RoundedBox ref={track} args={[1.6, 0.86, 0.36]} radius={0.17} smoothness={8}>
          <Glass tint={color.accent} thickness={0.8} />
        </RoundedBox>
        <mesh ref={knob} position={[0.36, 0, 0.12]}>
          <sphereGeometry args={[0.34, 48, 48]} />
          <Solid tint="#ffffff" roughness={0.15} />
        </mesh>
      </Pressable>
    </Float>
  )
}

function SearchComponent() {
  return (
    <Float speed={1.1} rotationIntensity={0.18} floatIntensity={0.4}>
      <Pressable position={[1.2, -1.95, 2.0]} rotation={[-0.12, -0.18, 0.02]}>
        <RoundedBox args={[4.6, 0.96, 0.36]} radius={0.17} smoothness={8}>
          <Glass />
        </RoundedBox>
        <Label size={0.24} tint={color.muted} position={[-2.0, 0, 0.19]} anchorX="left" font={fontDisplay}>
          Search or jump to…
        </Label>
        {['⌘', 'K'].map((legend, index) => (
          <group key={legend} position={[1.45 + index * 0.6, 0, 0.2]}>
            <RoundedBox args={[0.48, 0.48, 0.18]} radius={0.08} smoothness={6}>
              <Solid tint="#ffffff" roughness={0.3} />
            </RoundedBox>
            <Label size={0.22} position={[0, 0, 0.1]} font={fontLabel}>
              {legend}
            </Label>
          </group>
        ))}
      </Pressable>
    </Float>
  )
}

function SliderComponent() {
  const knob = useRef<THREE.Mesh>(null!)
  const fill = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }) => {
    const value = 0.5 + Math.sin(clock.elapsedTime * 0.9) * 0.38
    const x = -1.3 + value * 2.6
    knob.current.position.x = x
    fill.current.scale.x = Math.max(0.02, value)
    fill.current.position.x = -1.3 + (value * 2.6) / 2
  })
  return (
    <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.5}>
      <group position={[-3.9, -1.3, 0.4]} rotation={[0.1, 0.36, 0.08]}>
        <RoundedBox args={[3.0, 0.34, 0.3]} radius={0.15} smoothness={8}>
          <Glass thickness={0.4} />
        </RoundedBox>
        <mesh ref={fill} position={[0, 0, 0]}>
          <boxGeometry args={[2.6, 0.12, 0.12]} />
          <Solid tint={color.accent} />
        </mesh>
        <mesh ref={knob} position={[0, 0, 0.1]}>
          <sphereGeometry args={[0.26, 48, 48]} />
          <Solid tint="#ffffff" roughness={0.15} />
        </mesh>
      </group>
    </Float>
  )
}

function MessageComponent() {
  return (
    <Float speed={1} rotationIntensity={0.22} floatIntensity={0.6}>
      <Pressable position={[3.9, 0.15, 1.4]} rotation={[0.06, -0.5, -0.04]}>
        <RoundedBox args={[2.9, 1.2, 0.34]} radius={0.17} smoothness={8}>
          <Glass />
        </RoundedBox>
        <mesh position={[-1.08, 0.22, 0.2]}>
          <sphereGeometry args={[0.1, 32, 32]} />
          <meshBasicMaterial color={color.accent} toneMapped={false} />
        </mesh>
        <Label size={0.17} tint={color.muted} position={[-0.9, 0.22, 0.19]} anchorX="left" font={fontLabel}>
          AGENT · DONE
        </Label>
        <Label size={0.24} position={[-1.18, -0.18, 0.19]} anchorX="left">
          3 screens shipped.
        </Label>
      </Pressable>
    </Float>
  )
}

function CheckComponent() {
  return (
    <Float speed={1.6} rotationIntensity={0.4} floatIntensity={0.7}>
      <Pressable position={[-1.2, 2.75, -0.2]} rotation={[0.3, 0.2, -0.2]}>
        <RoundedBox args={[0.82, 0.82, 0.34]} radius={0.16} smoothness={8}>
          <Glass tint={color.accent} thickness={0.7} />
        </RoundedBox>
        <Label size={0.46} tint="#ffffff" position={[0, -0.02, 0.19]}>
          ✓
        </Label>
      </Pressable>
    </Float>
  )
}

function Name() {
  const group = useRef<THREE.Group>(null!)
  useFrame(() => (group.current.visible = !snapshotState.hideName))
  return (
    <group ref={group} position={[0, 0.05, -1.6]}>
      <Text font={fontDisplay} fontSize={2.55} letterSpacing={-0.06} lineHeight={0.86} color={color.ink} anchorX="center" anchorY="middle" textAlign="center">
        {'Guido\nKogan'}
      </Text>
    </group>
  )
}

export function SistemaHero() {
  const rig = useRef<THREE.Group>(null!)
  useFrame(({ pointer }, delta) => {
    easing.dampE(rig.current.rotation, [-pointer.y * 0.08, pointer.x * 0.12, 0], 0.35, delta)
  })
  return (
    <>
      <color attach="background" args={[color.background]} />
      <Studio intensity={1.05} />
      <directionalLight position={[-4, 6, 8]} intensity={1.4} />
      <LabelLayerGate />
      <Name />
      <group ref={rig} scale={0.82}>
        <ButtonComponent />
        <ToggleComponent />
        <SearchComponent />
        <SliderComponent />
        <MessageComponent />
        <CheckComponent />
      </group>
    </>
  )
}

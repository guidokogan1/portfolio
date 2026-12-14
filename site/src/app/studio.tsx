import { Environment, Lightformer } from '@react-three/drei'

type StudioProps = { tint?: string; intensity?: number; backdrop?: string }

export function Studio({ tint = '#cfe4f8', intensity = 1, backdrop = '#1a1d22' }: StudioProps) {
  return (
    <Environment resolution={256} frames={1} environmentIntensity={intensity}>
      <color attach="background" args={[backdrop]} />
      <Lightformer form="rect" intensity={4} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[12, 6, 1]} />
      <Lightformer form="rect" intensity={3} position={[-7, 1, 2]} rotation-y={Math.PI / 2} scale={[2, 10, 1]} />
      <Lightformer form="rect" intensity={2} position={[7, 1, -1]} rotation-y={-Math.PI / 2} scale={[2, 10, 1]} />
      <Lightformer form="ring" intensity={2.5} color={tint} position={[3, 2, 6]} scale={3} />
      <Lightformer form="rect" intensity={1.2} color={tint} position={[0, -4, 4]} rotation-x={-Math.PI / 2} scale={[14, 4, 1]} />
    </Environment>
  )
}

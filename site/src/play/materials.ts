import * as THREE from 'three'
import type RAPIER from '@dimforge/rapier3d-compat'

export type Rapier = typeof RAPIER

export type Shape = {
  object: () => THREE.Object3D
  colliders: (scale: number, rapier: Rapier) => RAPIER.ColliderDesc[]
}

export function glossy(color: string, roughness = 0.28) {
  return new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.9, clearcoatRoughness: 0.18 })
}

export const holeMaterial = new THREE.MeshStandardMaterial({ color: '#050506', roughness: 0.9 })

export function heroBackdrop() {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')!
  context.fillStyle = '#e3eaf7'
  context.fillRect(0, 0, size, size)
  const glow = (x: number, y: number, radius: number, color: string) => {
    const gradient = context.createRadialGradient(x * size, y * size, 0, x * size, y * size, radius * size)
    gradient.addColorStop(0, color)
    gradient.addColorStop(1, 'rgba(227, 234, 247, 0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, size, size)
  }
  glow(0.18, 0.12, 0.75, 'rgba(255, 255, 255, 0.95)')
  glow(0.92, 0.96, 0.72, 'rgba(61, 127, 224, 0.62)')
  glow(0.02, 1, 0.5, 'rgba(31, 79, 209, 0.28)')
  glow(0.72, 0.18, 0.35, 'rgba(156, 195, 255, 0.45)')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

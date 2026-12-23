import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// A brilliant-cut stone built from four rings of points.
export function gemGeometry() {
  const ring = (n, r, y, offset = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = ((i + offset) / n) * Math.PI * 2
      return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)
    })
  const table = ring(8, 0.85, 0.72)
  const crown = ring(8, 1.3, 0.48, 0.5)
  const girdle = ring(16, 1.6, 0.05)
  const tip = new THREE.Vector3(0, -1.55, 0)
  const top = new THREE.Vector3(0, 0.72, 0)
  const points = []
  const tri = (a, b, c) => points.push(a, b, c)
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8
    const g = i * 2
    tri(top, table[j], table[i])
    tri(table[i], table[j], crown[i])
    tri(crown[i], table[j], crown[j])
    tri(table[i], crown[i], girdle[g])
    tri(table[j], girdle[(g + 2) % 16], crown[i])
    tri(crown[i], girdle[g + 1], girdle[g])
    tri(crown[i], girdle[(g + 2) % 16], girdle[g + 1])
  }
  for (let i = 0; i < 16; i++) tri(girdle[i], girdle[(i + 1) % 16], tip)
  const geo = new THREE.BufferGeometry().setFromPoints(points)
  geo.computeVertexNormals()
  return geo
}

export default function Gem({ color }) {
  const host = useRef(null)
  const material = useRef(null)
  const redraw = useRef(() => {})
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const el = host.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setFailed(true)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.02).texture
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50)
    camera.position.set(0, 0.6, 6.4)
    camera.lookAt(0, -0.2, 0)

    material.current = new THREE.MeshPhysicalMaterial({
      color, metalness: 0.65, roughness: 0.08, clearcoat: 1,
      iridescence: 0.7, iridescenceIOR: 1.6, flatShading: true,
      envMapIntensity: 1.5, side: THREE.DoubleSide,
    })
    const geometry = gemGeometry()
    const gem = new THREE.Mesh(geometry, material.current)
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(geometry, 1),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28 }),
    )
    gem.add(edges)
    gem.rotation.x = 0.25
    scene.add(gem)
    const light = new THREE.DirectionalLight(0xffffff, 2.5)
    light.position.set(3, 4, 5)
    scene.add(light)

    const render = () => renderer.render(scene, camera)
    redraw.current = render

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      render()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el)

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let drag = null
    let spin = 0.004
    const down = (e) => { drag = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId) }
    const move = (e) => {
      if (!drag) return
      gem.rotation.y += (e.clientX - drag[0]) * 0.01
      gem.rotation.x = Math.max(-0.8, Math.min(1.1, gem.rotation.x + (e.clientY - drag[1]) * 0.006))
      spin = Math.sign(e.clientX - drag[0] || 1) * 0.004
      drag = [e.clientX, e.clientY]
      render()
    }
    const up = () => { drag = null }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)

    if (!still) renderer.setAnimationLoop(() => { if (!drag) gem.rotation.y += spin; render() })

    return () => {
      observer.disconnect()
      renderer.setAnimationLoop(null)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      geometry.dispose()
      material.current.dispose()
      pmrem.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  useEffect(() => {
    material.current?.color.set(color)
    redraw.current()
  }, [color])

  return (
    <div ref={host} className="gem" role="img" aria-label="Rotating 3D gemstone. Drag to turn it.">
      {failed && <div className="gem-flat" style={{ background: color }} />}
    </div>
  )
}

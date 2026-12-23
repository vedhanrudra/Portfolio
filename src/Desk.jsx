import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { gemGeometry } from './Gem.jsx'
import { profile, experience } from './data.js'

export const spots = [
  { id: 'computer', label: 'About and projects', object: 'computer' },
  { id: 'frame', label: 'Experience', object: 'frame' },
  { id: 'gem', label: 'Skills', object: 'gemstone' },
  { id: 'book', label: 'Education', object: 'book' },
  { id: 'phone', label: 'Contact', object: 'phone' },
  { id: 'ledger', label: 'SocioLedger', object: 'ring' },
  { id: 'pharmacy', label: 'Pharmacy app', object: 'bottle' },
  { id: 'cricket', label: 'CricVerse', object: 'cricket ball' },
]

export const colors = { computer: '#7c8cff', frame: '#ffc04d', gem: '#5b73ff', book: '#ff4fa3', phone: '#2fe0a8', ledger: '#ffc94d', pharmacy: '#19d3a2', cricket: '#ff5470' }

const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra })

function box(parent, [w, h, d], material, [x, y, z], radius = 0.03) {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, w / 2.1, h / 2.1, d / 2.1)), material)
  mesh.position.set(x, y, z)
  mesh.castShadow = mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

function cylinder(parent, top, bottom, height, material, [x, y, z]) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, 32), material)
  mesh.position.set(x, y, z)
  mesh.castShadow = mesh.receiveShadow = true
  parent.add(mesh)
  return mesh
}

// A flat surface with its own drawing: screens, frame, book cover.
function picture(parent, [w, h], draw, position) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * 400)
  canvas.height = Math.round(h * 400)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  const paint = () => {
    draw(canvas.getContext('2d'), canvas.width, canvas.height)
    texture.needsUpdate = true
  }
  paint()
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }))
  mesh.position.set(...position)
  parent.add(mesh)
  return paint
}

function text(g, lines, x, y) {
  for (const [value, size, color, gap = size * 1.4, weight = 700] of lines) {
    g.font = `${weight} ${size}px Figtree, sans-serif`
    g.fillStyle = color
    g.fillText(value, x, y)
    y += gap
  }
}

const neonColors = ['#ff4fa3', '#37e6ff']

function glowSprite(parent, color, size, position, opacity = 0.5) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const g = canvas.getContext('2d')
  const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  fade.addColorStop(0, '#ffffff'); fade.addColorStop(1, '#ffffff00')
  g.fillStyle = fade; g.fillRect(0, 0, 128, 128)
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(canvas), color, opacity, transparent: true,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }))
  sprite.scale.set(size, size, 1)
  sprite.position.set(...position)
  sprite.raycast = () => {} // glows must not block clicks
  parent.add(sprite)
  return sprite
}

// Lines the computer types out, one character at a time.
const code = [
  ['const developer = {', '#c792ff'],
  ["  name: 'Vedhan Rudra',", '#8ff0c8'],
  ["  stack: ['React', 'Next.js'],", '#8ff0c8'],
  ["  lookingFor: 'junior role',", '#ffd479'],
  ['}', '#c792ff'],
  ['', '#fff'],
  ['// click to see my projects', '#7f86c9'],
]
const codeLength = code.reduce((n, [line]) => n + line.length + 1, 0)

function buildScene(scene) {
  const painters = []
  const items = {}
  const group = (id, x, y, z) => {
    const g = new THREE.Group()
    g.position.set(x, y, z)
    g.userData.id = id
    scene.add(g)
    if (id) items[id] = g
    return g
  }
  const dark = mat('#20223a', { roughness: 0.4, metalness: 0.3 })
  const silver = mat('#c9ccdc', { roughness: 0.35, metalness: 0.6 })
  const wood = mat('#6b3f63', { roughness: 0.35, metalness: 0.15 })

  // Room and desk. The desk top is at height 0.
  const room = group(null, 0, 0, 0)
  const wall = mat('#241c5c', { roughness: 0.95 })
  box(room, [20, 14, 0.2], wall, [0, 2, -2.1])
  box(room, [20, 0.2, 12], mat('#120e33'), [0, -3.1, 2])
  box(room, [7.4, 0.2, 4], wood, [0, -0.1, 0.45], 0.06)
  // Neon strip along the front edge of the desk
  const strip = box(room, [7.2, 0.04, 0.03], new THREE.MeshBasicMaterial({ color: neonColors[1] }), [0, -0.12, 2.46], 0.01)
  strip.castShadow = false
  for (const x of [-3.4, 3.4]) for (const z of [-1.2, 2.1]) box(room, [0.18, 2.8, 0.18], dark, [x, -1.6, z])

  // Computer
  const pc = group('computer', 0, 0, -0.35)
  box(pc, [0.9, 0.06, 0.55], silver, [0, 0.03, 0])
  box(pc, [0.16, 0.6, 0.08], silver, [0, 0.33, -0.08])
  box(pc, [2.5, 1.45, 0.1], dark, [0, 1.3, 0], 0.05)
  let typed = codeLength
  const paintScreen = picture(pc, [2.36, 1.31], (g, w, h) => {
    g.fillStyle = '#0b0c26'; g.fillRect(0, 0, w, h)
    g.fillStyle = '#1d1f4d'; g.fillRect(0, 0, w, 54)
    ;['#ff4fa3', '#ffc04d', '#37e6a0'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(34 + i * 30, 27, 9, 0, 7); g.fill() })
    let left = typed
    g.font = '600 42px ui-monospace, Menlo, Consolas, monospace'
    code.forEach(([line, color], i) => {
      if (left <= 0) return
      g.fillStyle = color
      const shown = line.slice(0, left)
      g.fillText(shown, 50, 126 + i * 58)
      if (left <= line.length) { g.fillStyle = '#fff'; g.fillRect(54 + g.measureText(shown).width, 92 + i * 58, 18, 42) }
      left -= line.length + 1
    })
  }, [0, 1.3, 0.056])
  painters.push(paintScreen)
  const typeTo = (n) => { if (n !== typed) { typed = n; paintScreen() } }
  glowSprite(pc, '#5b6cff', 4.6, [0, 1.3, -0.25], 0.55)
  box(pc, [1.7, 0.07, 0.55], silver, [-0.15, 0.035, 0.95])
  const keys = []
  for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) {
    const key = box(pc, [0.11, 0.035, 0.09], mat('#171830', { emissiveIntensity: 0.8 }), [-0.92 + c * 0.14, 0.085, 0.77 + r * 0.12], 0.01)
    keys.push({ material: key.material, at: c + r * 0.6 })
  }
  box(pc, [0.24, 0.1, 0.36], silver, [1, 0.05, 0.95], 0.05)

  // Experience frame on the wall, above and behind the computer
  const frame = group('frame', 0, 2.95, -1.95)
  box(frame, [2.5, 1.45, 0.1], mat('#d9a441', { metalness: 0.7, roughness: 0.3 }), [0, 0, 0])
  painters.push(picture(frame, [2.3, 1.25], (g, w, h) => {
    g.fillStyle = '#fbf8ff'; g.fillRect(0, 0, w, h)
    text(g, [['Experience', 64, '#17154a']], 50, 92)
    experience.forEach((job, i) => text(g, [
      [job.role, 38, '#17154a', 44],
      [i ? 'Aanyor Technologies, Surat' : job.place, 30, '#565a7d', 40, 500],
      [job.when, 30, '#4f6bff', 0, 500],
    ], 50, 178 + i * 160))
  }, [0, 0, 0.056]))

  // Phone, leaning on a small stand
  const phone = group('phone', 2.05, 0, 0.55)
  phone.rotation.y = -0.35
  box(phone, [0.5, 0.08, 0.4], wood, [0, 0.04, -0.05])
  const handset = new THREE.Group()
  handset.position.set(0, 0.52, 0)
  handset.rotation.x = -0.25
  phone.add(handset)
  box(handset, [0.55, 1.05, 0.07], dark, [0, 0, 0], 0.08)
  painters.push(picture(handset, [0.49, 0.95], (g, w, h) => {
    const fill = g.createLinearGradient(0, 0, 0, h)
    fill.addColorStop(0, '#10b58c'); fill.addColorStop(1, '#17154a')
    g.fillStyle = fill; g.fillRect(0, 0, w, h)
    g.textAlign = 'center'
    g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, 100, 48, 0, 7); g.fill()
    text(g, [['VR', 40, '#17154a']], w / 2, 114)
    text(g, [['Contact me', 32, '#fff', 50], ['Tap to open', 24, '#d7fff3', 0, 500]], w / 2, 220)
    g.textAlign = 'left'
  }, [0, 0, 0.04]))

  // Education book on top of two others
  const book = group('book', -2.25, 0, 0.45)
  book.rotation.y = 0.3
  box(book, [1.15, 0.14, 0.85], mat('#10b58c'), [0.04, 0.07, 0])
  box(book, [1.08, 0.12, 0.8], mat('#f2eee3'), [-0.02, 0.2, 0])
  box(book, [1.1, 0.16, 0.82], mat('#e23d7a'), [0, 0.34, 0])
  const cover = new THREE.Group()
  cover.position.set(0, 0.425, 0)
  cover.rotation.x = -Math.PI / 2
  book.add(cover)
  painters.push(picture(cover, [1, 0.72], (g, w, h) => {
    g.fillStyle = '#e23d7a'; g.fillRect(0, 0, w, h)
    g.strokeStyle = '#ffe1ec'; g.lineWidth = 6; g.strokeRect(18, 18, w - 36, h - 36)
    g.textAlign = 'center'
    text(g, [['Education', 62, '#fff', 66], ['MCA and BCA', 36, '#ffe1ec']], w / 2, h / 2)
    g.textAlign = 'left'
  }, [0, 0, 0]))

  // Gemstone paperweight: skills
  const gem = group('gem', -1.3, 0, 0.95)
  cylinder(gem, 0.26, 0.3, 0.1, dark, [0, 0.05, 0])
  const stone = new THREE.Mesh(gemGeometry(), mat('#5b73ff', { metalness: 0.5, roughness: 0.1, flatShading: true, emissive: '#1b2478', side: THREE.DoubleSide }))
  stone.scale.setScalar(0.19)
  stone.position.y = 0.42
  stone.castShadow = true
  gem.add(stone)

  // Lamp, mug and plant
  const deco = group(null, 0, 0, 0)
  const lamp = group(null, 0, 0, 0)
  cylinder(lamp, 0.26, 0.3, 0.07, dark, [-2.9, 0.035, -0.8])
  cylinder(lamp, 0.035, 0.035, 1.5, silver, [-2.9, 0.8, -0.8])
  const shade = cylinder(lamp, 0.14, 0.36, 0.38, mat('#f0a322', { emissive: '#6b4200' }), [-2.72, 1.62, -0.7])
  shade.rotation.z = 0.5
  const glow = new THREE.PointLight('#ffc46b', 7, 6)
  glow.position.set(-2.55, 1.35, -0.55)
  deco.add(glow)
  cylinder(deco, 0.17, 0.15, 0.36, mat('#eef0f9'), [1.45, 0.18, -0.1])
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.028, 12, 24), mat('#eef0f9'))
  handle.position.set(1.63, 0.19, -0.1)
  deco.add(handle)
  cylinder(deco, 0.28, 0.2, 0.4, mat('#c8643f'), [2.95, 0.2, -0.7])
  for (let i = 0; i < 9; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), mat(i % 2 ? '#1f9d6b' : '#2fbf87'))
    const a = i * 2.4
    leaf.scale.set(0.7, 2, 0.35)
    leaf.position.set(2.95 + Math.cos(a) * 0.17, 0.6 + (i % 3) * 0.13, -0.7 + Math.sin(a) * 0.17)
    leaf.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6)
    leaf.castShadow = true
    deco.add(leaf)
  }
  // Neon sign
  const sign = group(null, -2.75, 2.85, -1.96)
  const signCanvas = document.createElement('canvas')
  signCanvas.width = 800; signCanvas.height = 440
  const signTexture = new THREE.CanvasTexture(signCanvas)
  signTexture.colorSpace = THREE.SRGBColorSpace
  const paintSign = () => {
    const g = signCanvas.getContext('2d')
    g.clearRect(0, 0, 800, 440)
    g.textAlign = 'center'
    g.font = "800 150px 'Bricolage Grotesque', sans-serif"
    ;[['I build', 180, neonColors[0]], ['screens', 340, neonColors[1]]].forEach(([word, y, color]) => {
      g.shadowColor = color; g.shadowBlur = 45; g.fillStyle = color
      g.fillText(word, 400, y); g.fillText(word, 400, y)
      g.shadowBlur = 8; g.fillStyle = '#ffffff'; g.globalAlpha = 0.75; g.fillText(word, 400, y); g.globalAlpha = 1
    })
    signTexture.needsUpdate = true
  }
  paintSign()
  painters.push(paintSign)
  const signMaterial = new THREE.MeshBasicMaterial({ map: signTexture, transparent: true, toneMapped: false })
  sign.add(new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.27), signMaterial))
  const pinkLight = new THREE.PointLight(neonColors[0], 12, 7)
  pinkLight.position.set(-2.7, 2.6, -1.2)
  const blueLight = new THREE.PointLight(neonColors[1], 9, 7)
  blueLight.position.set(2.9, 1.2, -0.2)
  scene.add(pinkLight, blueLight)

  // Window with a city skyline. Click the lamp to change between night and day.
  const view = group(null, 2.75, 2.65, -1.97)
  box(view, [2.1, 1.7, 0.06], mat('#e9e6ff'), [0, 0, -0.02])
  let day = false
  const paintSky = picture(view, [1.95, 1.55], (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, day ? '#5ec8ff' : '#0a0b2e'); sky.addColorStop(1, day ? '#ffe3b0' : '#5b2a86')
    g.fillStyle = sky; g.fillRect(0, 0, w, h)
    if (!day) for (let i = 0; i < 70; i++) { g.fillStyle = '#ffffffaa'; g.fillRect((i * 137) % w, (i * 89) % (h * 0.6), 3, 3) }
    g.fillStyle = day ? '#ffd23f' : '#fdf6d8'; g.beginPath(); g.arc(w * 0.74, h * 0.23, 48, 0, 7); g.fill()
    for (let i = 0; i < 9; i++) {
      const x = i * (w / 9), tall = 130 + ((i * 97) % 190)
      g.fillStyle = day ? '#7b7fb8' : '#0d0a24'; g.fillRect(x, h - tall, w / 9 - 6, tall)
      g.fillStyle = day ? '#dfe6ff' : '#ffc96b'
      for (let y = h - tall + 18; y < h - 16; y += 32) for (let k = 0; k < 3; k++) if ((i + y + k) % 3) g.fillRect(x + 12 + k * 22, y, 9, 13)
    }
    g.fillStyle = '#e9e6ff'; g.fillRect(w / 2 - 6, 0, 12, h); g.fillRect(0, h / 2 - 6, w, 12)
  }, [0, 0, 0.02])

  // SocioLedger: a gold ring and coins
  const ring = group('ledger', -2.75, 0, 1.15)
  const gold = mat('#ffc94d', { metalness: 0.8, roughness: 0.22, emissive: '#4a3000' })
  for (let i = 0; i < 4; i++) cylinder(ring, 0.17, 0.17, 0.05, gold, [0.22 + (i % 2) * 0.015, 0.027 + i * 0.053, -0.05])
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 16, 40), gold)
  band.position.set(-0.14, 0.23, 0.08); band.rotation.y = 0.5; band.castShadow = true
  ring.add(band)
  const solitaire = new THREE.Mesh(gemGeometry(), mat('#d8f6ff', { metalness: 0.4, roughness: 0.05, flatShading: true, emissive: '#2a6a88', side: THREE.DoubleSide }))
  solitaire.scale.setScalar(0.055); solitaire.position.set(-0.14, 0.51, 0.08)
  ring.add(solitaire)

  // Pharmacy app: a medicine bottle and capsules
  const bottle = group('pharmacy', 2.75, 0, 0.8)
  cylinder(bottle, 0.2, 0.2, 0.46, mat('#12c296', { roughness: 0.2 }), [0, 0.23, 0])
  cylinder(bottle, 0.14, 0.14, 0.12, mat('#f7f7ff'), [0, 0.52, 0])
  cylinder(bottle, 0.205, 0.205, 0.22, mat('#f7f7ff'), [0, 0.22, 0])
  box(bottle, [0.13, 0.04, 0.02], mat('#0b8f6d'), [0, 0.22, 0.21], 0.008)
  box(bottle, [0.04, 0.13, 0.02], mat('#0b8f6d'), [0, 0.22, 0.21], 0.008)
  ;[[0.3, 0.1, '#ff4fa3'], [0.22, 0.28, '#ffc04d']].forEach(([x, z, color]) => {
    const pill = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.11, 6, 12), mat(color, { roughness: 0.25 }))
    pill.position.set(x, 0.045, z); pill.rotation.set(Math.PI / 2, 0, x * 4); pill.castShadow = true
    bottle.add(pill)
  })

  // CricVerse: ball and bat
  const cricket = group('cricket', 1.55, 0, 1.2)
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.19, 32, 24), mat('#d9233f', { roughness: 0.3 }))
  ball.position.set(0, 0.19, 0); ball.rotation.z = 0.5; ball.castShadow = true
  cricket.add(ball)
  for (const off of [-0.022, 0.022]) {
    const seam = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.006, 8, 48), mat('#fff4d6'))
    seam.position.y = off; seam.rotation.x = Math.PI / 2
    ball.add(seam)
  }
  const willow = mat('#e8c58a')
  const bat = new THREE.Group()
  bat.position.set(0.12, 0.05, 0.34); bat.rotation.y = -0.25
  box(bat, [0.62, 0.07, 0.19], willow, [0, 0, 0], 0.03)
  const grip = cylinder(bat, 0.03, 0.03, 0.34, mat('#3b46d6'), [0.48, 0, 0])
  grip.rotation.z = Math.PI / 2
  cricket.add(bat)

  // Coffee steam
  const steam = [0, 1, 2, 3].map(() => glowSprite(scene, '#ffffff', 0.2, [1.45, 0.5, -0.1], 0.2))

  lamp.userData.id = 'lamp'
  const setDay = (value) => {
    day = value
    paintSky()
    wall.color.set(day ? '#8d86e8' : '#241c5c')
    scene.background.set(day ? '#8d86e8' : '#120e33')
    pinkLight.intensity = day ? 3 : 12
    blueLight.intensity = day ? 2 : 9
  }

  const animate = (time) => {
    typeTo(Math.floor(time / 70) % (codeLength + 40))
    keys.forEach((k) => k.material.emissive.setHSL((k.at / 16 + time / 6000) % 1, 0.9, 0.35))
    stone.rotation.y = time * 0.0006
    stone.position.y = 0.45 + Math.sin(time / 600) * 0.05
    steam.forEach((puff, i) => {
      const t = (time / 2200 + i / 4) % 1
      puff.position.set(1.45 + Math.sin(t * 7 + i) * 0.05, 0.4 + t * 0.6, -0.1)
      puff.material.opacity = 0.28 * (1 - t)
      puff.scale.setScalar(0.12 + t * 0.25)
    })
    // A short neon flicker every few seconds
    signMaterial.opacity = time % 5200 < 90 || (time % 5200 > 160 && time % 5200 < 220) ? 0.35 : 1
  }
  return { items, painters, animate, setDay, sign, view }
}

// Where each floating label sits, relative to its object.
const labelAt = { computer: [0, 2.12, 0], frame: [0, 0.82, 0], phone: [0, 1.22, 0], book: [0, 0.75, 0], gem: [0, 0.85, 0], ledger: [-0.2, 0.78, 0], pharmacy: [0.1, 0.85, 0], cricket: [-0.1, 0.55, 0] }
// Where the camera looks, and how much width it shows, when an object is open.
const focus = {
  computer: [[0, 1.2, -0.35], 3], frame: [[0, 2.95, -1.9], 3], phone: [[2.05, 0.55, 0.55], 1.6],
  book: [[-2.25, 0.35, 0.45], 1.9], gem: [[-1.3, 0.35, 0.95], 1.5],
  ledger: [null, 1.5], pharmacy: [null, 1.5], cricket: [null, 1.6],
}

export default function Desk({ open, onSelect, onFail }) {
  const host = useRef(null)
  const labels = useRef({})
  const state = useRef({ open, onSelect })
  state.current = { open, onSelect }

  useEffect(() => {
    const el = host.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true })
    } catch {
      onFail()
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    el.prepend(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#120e33')
    scene.add(new THREE.HemisphereLight('#b9b4ff', '#3a1f55', 1.2))
    const sun = new THREE.DirectionalLight('#ffffff', 1.3)
    sun.position.set(3, 6, 5)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4 })
    scene.add(sun)
    const { items, painters, animate, setDay, sign, view } = buildScene(scene)
    let day = false
    document.fonts.ready.then(() => painters.forEach((paint) => paint()))

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const look = new THREE.Vector3(0, 1.3, 0)
    const goalLook = new THREE.Vector3()
    const goalPos = new THREE.Vector3()
    const pointer = new THREE.Vector2()
    const ray = new THREE.Raycaster()
    let w = 1, h = 1, narrow = false, first = true, down = null
    camera.position.set(-9, 8, 18)

    const resize = () => {
      w = el.clientWidth; h = el.clientHeight
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      narrow = camera.aspect < 0.85
      // On a tall phone screen, pull the side objects in front of the computer.
      items.phone.position.set(narrow ? 0.95 : 2.05, 0, narrow ? 1.05 : 0.55)
      items.book.position.set(narrow ? -0.9 : -2.25, 0, narrow ? 1.2 : 0.45)
      items.gem.position.set(narrow ? 0.1 : -1.35, 0, narrow ? 1.9 : 0.95)
      items.ledger.position.set(narrow ? -0.75 : -2.75, 0, narrow ? 2.05 : 1.15)
      items.pharmacy.position.set(narrow ? 1.2 : 2.75, 0, narrow ? 0.2 : 0.8)
      items.cricket.position.set(narrow ? 0.75 : 1.55, 0, narrow ? 2 : 1.2)
      sign.position.set(narrow ? -0.82 : -2.75, narrow ? 4.12 : 2.85, -1.96)
      view.position.set(narrow ? 0.9 : 2.75, narrow ? 4.18 : 2.65, -1.97)
      sign.scale.setScalar(narrow ? 0.65 : 1)
      view.scale.setScalar(narrow ? 0.55 : 1)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(el)
    resize()

    const distanceFor = (width, aspect) => width / 2 / (Math.tan(THREE.MathUtils.degToRad(20)) * aspect)

    const pick = (e) => {
      const r = renderer.domElement.getBoundingClientRect()
      const at = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(at, camera)
      let node = ray.intersectObjects(scene.children, true)[0]?.object
      while (node && !node.userData.id) node = node.parent
      return node?.userData.id
    }
    const onMove = (e) => {
      pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
      renderer.domElement.style.cursor = pick(e) ? 'pointer' : 'default'
    }
    const onDown = (e) => { down = [e.clientX, e.clientY] }
    const onUp = (e) => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return
      const id = pick(e)
      if (id === 'lamp') { day = !day; setDay(day) }
      else if (id) state.current.onSelect(id)
    }
    const canvas = renderer.domElement
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointerup', onUp)

    const v = new THREE.Vector3()
    let before = 0
    renderer.setAnimationLoop((time) => {
      const id = state.current.open
      if (id) {
        const width = focus[id][1]
        items[id].getWorldPosition(goalLook)
        if (id === 'computer') goalLook.y += 1.2
        else if (id !== 'frame') goalLook.y += 0.4
        // Shift the view so the panel does not cover the object.
        const free = narrow ? 1 : Math.max(0.4, (w - 480) / w)
        const d = Math.max(distanceFor(width, camera.aspect * free), 3.2)
        goalPos.copy(goalLook).add(v.set(0, id === 'frame' || id === 'computer' ? 0.1 : d * 0.5, d))
        const half = d * Math.tan(THREE.MathUtils.degToRad(20))
        if (narrow) { goalLook.y -= half * 0.55; goalPos.y -= half * 0.55 }
        else { const shift = half * camera.aspect * (1 - free); goalLook.x += shift; goalPos.x += shift }
      } else {
        goalLook.set(0, narrow ? 1.68 : 1.45, 0)
        const d = Math.max(distanceFor(narrow ? 4 : 7.2, camera.aspect), 7)
        const sway = still ? 0 : 1
        goalPos.set(pointer.x * 0.9 * sway, goalLook.y + d * (narrow ? 0.32 : 0.2) - pointer.y * 0.35 * sway, d)
      }
      // Time-based easing, so slow devices move at the same speed as fast ones.
      const ease = still ? 1 : first ? 0 : 1 - Math.exp(-(time - before) / 300)
      before = time
      first = false
      camera.position.lerp(goalPos, ease)
      look.lerp(goalLook, ease)
      camera.lookAt(look)
      if (!still) animate(time)
      renderer.render(scene, camera)

      for (const spot of spots) {
        const label = labels.current[spot.id]
        label.style.setProperty('--c', colors[spot.id])
        items[spot.id].getWorldPosition(v).add(new THREE.Vector3(...labelAt[spot.id])).project(camera)
        label.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`
        label.style.visibility = id ? 'hidden' : 'visible'
      }
    })

    return () => {
      observer.disconnect()
      renderer.setAnimationLoop(null)
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose() })
      renderer.dispose()
      canvas.remove()
    }
  }, [])

  return (
    <div ref={host} className="desk">
      {spots.map((s) => (
        <button key={s.id} ref={(node) => (labels.current[s.id] = node)} className="label" tabIndex={-1} aria-hidden="true" onClick={() => onSelect(s.id)}>
          {s.label}
        </button>
      ))}
    </div>
  )
}

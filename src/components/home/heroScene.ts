import {
  ACESFilmicToneMapping, CanvasTexture, CapsuleGeometry, CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, Group,
  LatheGeometry, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, PointLight, RepeatWrapping, Scene, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry,
  Vector2, Vector3, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// كل الموديلات متعملة بالكود، فمفيش ملفات 3D بتتحمّل

const COLORS = { dark: 0x161f36, darker: 0x0b1120, key: 0x24304d, accent: 0x2f6bf0, cyan: 0x00d4ff, violet: 0x7c5cff }

const UNIT = 0.25
const KEY_ROWS: { widths: number[]; legends: string }[] = [
  { widths: [...Array<number>(13).fill(1), 2], legends: '`1234567890-=' },
  { widths: [1.5, ...Array<number>(12).fill(1), 1.5], legends: ' QWERTYUIOP[]' },
  { widths: [1.75, ...Array<number>(11).fill(1), 2.25], legends: ' ASDFGHJKL;\'' },
  { widths: [2.25, ...Array<number>(10).fill(1), 2.75], legends: ' ZXCVBNM,./' },
  { widths: [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25], legends: '' },
]

const plastic = (color: number, roughness = 0.45) =>
  new MeshPhysicalMaterial({ color, roughness, metalness: 0.15, clearcoat: 0.4, clearcoatRoughness: 0.35 })
const glow = (color: number) => new MeshBasicMaterial({ color, toneMapped: false })

// تدرج ألوان الموقع بيلف تحت المفاتيح
function glowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 1
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createLinearGradient(0, 0, 256, 0)
  ;['#2f6bf0', '#00d4ff', '#5eead4', '#7c5cff', '#2f6bf0'].forEach((c, i, all) => gradient.addColorStop(i / (all.length - 1), c))
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 256, 1)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = RepeatWrapping
  return texture
}

// كل الحروف في صورة واحدة، وكل مفتاح بياخد خانته منها
const ATLAS = 8
function legendAtlas(chars: string[]) {
  const cell = 64
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = ATLAS * cell
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#dbe7ff'
  ctx.font = '600 40px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  chars.forEach((c, i) => ctx.fillText(c, (i % ATLAS + 0.5) * cell, (Math.floor(i / ATLAS) + 0.5) * cell))
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function buildKeyboard() {
  const group = new Group()
  const width = 15 * UNIT
  const depth = 5 * UNIT

  const base = new Mesh(new RoundedBoxGeometry(width + 0.26, 0.26, depth + 0.26, 5, 0.09), plastic(COLORS.dark, 0.35))
  base.position.y = -0.08
  group.add(base)

  const gradient = glowTexture()
  const plate = new Mesh(new PlaneGeometry(width + 0.06, depth + 0.06), new MeshBasicMaterial({ map: gradient, toneMapped: false }))
  plate.rotation.x = -Math.PI / 2
  plate.position.y = 0.056
  group.add(plate)

  const keyMaterial = plastic(COLORS.key, 0.55)
  const accentMaterial = plastic(COLORS.accent, 0.4)
  const chars = [...new Set(KEY_ROWS.flatMap((r) => [...r.legends]))].filter((c) => c !== ' ')
  const legendMaterial = new MeshBasicMaterial({ map: legendAtlas(chars), transparent: true, depthWrite: false })
  const geometries = new Map<number, RoundedBoxGeometry>()
  const keys: Mesh[] = []

  KEY_ROWS.forEach((row, r) => {
    let x = -width / 2
    row.widths.forEach((w, c) => {
      const size = w * UNIT
      if (!geometries.has(w)) geometries.set(w, new RoundedBoxGeometry(size - 0.035, 0.15, UNIT - 0.035, 3, 0.035))
      const isAccent = (r === 0 && c === 0) || (r === 2 && c === row.widths.length - 1)
      const key = new Mesh(geometries.get(w), isAccent ? accentMaterial : keyMaterial)
      key.position.set(x + size / 2, 0.14, -depth / 2 + (r + 0.5) * UNIT)
      const legend = row.legends[c]
      if (legend && legend !== ' ') {
        const index = chars.indexOf(legend)
        const geometry = new PlaneGeometry(0.15, 0.15)
        const uv = geometry.attributes.uv
        for (let i = 0; i < uv.count; i++) {
          uv.setXY(i, (index % ATLAS + uv.getX(i)) / ATLAS, 1 - (Math.floor(index / ATLAS) + 1 - uv.getY(i)) / ATLAS)
        }
        const label = new Mesh(geometry, legendMaterial)
        label.rotation.x = -Math.PI / 2
        label.position.y = 0.077
        key.add(label)
      }
      group.add(key)
      keys.push(key)
      x += size
    })
  })

  const update = (t: number) => {
    gradient.offset.x = -t * 0.12
    for (const key of keys) {
      // موجة بتعدي على المفاتيح من الشمال لليمين
      const wave = Math.sin(t * 1.8 - key.position.x * 2.2 - key.position.z * 1.4)
      key.position.y = 0.14 - Math.max(0, wave - 0.72) * 0.22
    }
  }
  return { group, update }
}

function buildMouse() {
  const group = new Group()
  const half = { x: 0.58, y: 0.5, z: 0.98 }
  const floor = -0.14
  // شكل الجسم: أعرض من ورا، وخصر خفيف في النص، ومفلطح من تحت
  const waist = (z: number) => 1 - 0.07 * Math.exp(-(((z + 0.12) / 0.45) ** 2)) + z * 0.03
  const slope = (z: number) => 0.9 + z * 0.14

  const geometry = new SphereGeometry(1, 72, 48)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const z = position.getZ(i)
    position.setXYZ(i, position.getX(i) * half.x * waist(z), Math.max(floor, position.getY(i) * half.y * slope(z)), z * half.z)
  }
  geometry.computeVertexNormals()
  group.add(new Mesh(geometry, plastic(0x1b2642, 0.42)))

  const topAt = (z: number) => Math.sqrt(Math.max(0, 1 - z * z)) * half.y * slope(z)
  const seam = Array.from({ length: 14 }, (_, i) => {
    const z = -0.93 + i * 0.075
    return new Vector3(0, topAt(z) - 0.002, z * half.z)
  })
  group.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(seam), 40, 0.012, 6), new MeshStandardMaterial({ color: 0x05070d, roughness: 1 })))

  const wheel = new Group()
  const tire = new Mesh(new CylinderGeometry(0.13, 0.13, 0.12, 32), plastic(COLORS.darker, 0.8))
  const rim = new Mesh(new TorusGeometry(0.128, 0.014, 8, 40), glow(COLORS.cyan))
  tire.rotation.z = Math.PI / 2
  rim.rotation.y = Math.PI / 2
  wheel.add(tire, rim)
  wheel.position.set(0, topAt(-0.55) - 0.075, -0.55 * half.z)
  group.add(wheel)

  const strip = Array.from({ length: 64 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2
    const z = Math.sin(a)
    return new Vector3(Math.cos(a) * half.x * waist(z) * 0.975, floor + 0.035, z * half.z * 0.975)
  })
  const stripMaterial = glow(COLORS.cyan)
  group.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(strip, true), 160, 0.018, 8, true), stripMaterial))

  const from = new Color(COLORS.cyan)
  const to = new Color(COLORS.violet)
  const update = (t: number) => {
    stripMaterial.color.lerpColors(from, to, 0.5 + Math.sin(t * 0.9) * 0.5)
    wheel.rotation.x = t * 0.8
  }
  return { group, update }
}

function buildHeadset() {
  const group = new Group()
  const shell = plastic(COLORS.dark, 0.34)
  const cushion = plastic(COLORS.darker, 0.85)
  const ringMaterial = glow(COLORS.accent)

  const band = new Mesh(new TorusGeometry(0.92, 0.055, 16, 64, Math.PI), shell)
  const pad = new Mesh(new TorusGeometry(0.83, 0.075, 16, 64, Math.PI * 0.62), cushion)
  pad.rotation.z = Math.PI * 0.19
  pad.scale.z = 1.7
  group.add(band, pad)

  const cup = new LatheGeometry(
    [[0, 0.17], [0.2, 0.17], [0.3, 0.14], [0.39, 0.06], [0.4, -0.04], [0.36, -0.08], [0, -0.08]].map(([x, y]) => new Vector2(x, y)),
    48,
  )
  const earPad = new TorusGeometry(0.28, 0.1, 18, 48)
  const ring = new TorusGeometry(0.215, 0.014, 8, 48)
  for (const side of [-1, 1]) {
    const ear = new Group()
    const body = new Mesh(cup, shell)
    const soft = new Mesh(earPad, cushion)
    const light = new Mesh(ring, ringMaterial)
    soft.rotation.x = light.rotation.x = Math.PI / 2
    soft.position.y = -0.13
    light.position.y = 0.17
    ear.add(body, soft, light)
    ear.rotation.z = (-side * Math.PI) / 2
    ear.position.set(side * 0.93, -0.32, 0)
    ear.scale.setScalar(1.08)
    const arm = new Mesh(new CapsuleGeometry(0.05, 0.3, 6, 12), shell)
    arm.position.set(side * 0.92, -0.02, 0)
    group.add(ear, arm)
  }

  const boom = new CatmullRomCurve3([
    new Vector3(-0.98, -0.5, 0.16), new Vector3(-0.96, -0.78, 0.42), new Vector3(-0.7, -0.95, 0.72), new Vector3(-0.42, -0.98, 0.84),
  ])
  group.add(new Mesh(new TubeGeometry(boom, 32, 0.022, 8), shell))
  const mic = new Mesh(new CapsuleGeometry(0.065, 0.12, 8, 16), cushion)
  mic.position.set(-0.36, -0.98, 0.86)
  mic.rotation.z = Math.PI / 2
  group.add(mic)

  const update = (t: number) => {
    ringMaterial.color.setHex(COLORS.accent).multiplyScalar(1.1 + Math.sin(t * 2) * 0.35)
  }
  return { group, update }
}

interface Placement {
  x: number
  y: number
  scale: number
}

// أماكن القطع كنسبة من مساحة المشهد: على الجنبين في الشاشات الكبيرة، وتحت الكلام في الموبايل
const WIDE: Record<'keyboard' | 'mouse' | 'headset', Placement> = {
  keyboard: { x: -0.362, y: -0.12, scale: 0.98 },
  mouse: { x: 0.345, y: -0.25, scale: 0.95 },
  headset: { x: 0.385, y: 0.15, scale: 0.98 },
}
const NARROW: typeof WIDE = {
  keyboard: { x: -0.1, y: -0.32, scale: 0.6 },
  mouse: { x: 0.35, y: -0.35, scale: 0.52 },
  headset: { x: 0, y: 0, scale: 0 },
}

export function createHeroScene(container: HTMLElement, { animate }: { animate: boolean }): () => void {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.domElement.style.display = 'block'
  container.appendChild(renderer.domElement)

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, 0.04)
  scene.environment = environment.texture
  scene.environmentIntensity = 0.5
  room.dispose()
  pmrem.dispose()

  const camera = new PerspectiveCamera(32, 1, 0.1, 60)
  camera.position.z = 14

  const sun = new DirectionalLight(0xdfe9ff, 2.2)
  sun.position.set(3, 7, 8)
  const blue = new PointLight(COLORS.accent, 90)
  blue.position.set(7, 3, 3)
  const cyan = new PointLight(COLORS.cyan, 70)
  cyan.position.set(-8, -2, 4)
  scene.add(sun, blue, cyan)

  const items = {
    keyboard: { ...buildKeyboard(), tilt: [0.95, 0.42, 0.12] },
    mouse: { ...buildMouse(), tilt: [0.62, Math.PI - 0.5, 0.1] },
    headset: { ...buildHeadset(), tilt: [0.18, -0.55, -0.1] },
  }
  const world = new Group()
  const holders = Object.entries(items).map(([name, item], i) => {
    const holder = new Object3D()
    item.group.rotation.set(item.tilt[0], item.tilt[1], item.tilt[2])
    holder.add(item.group)
    world.add(holder)
    return { name: name as keyof typeof WIDE, holder, item, phase: i * 2.1, base: new Vector3() }
  })
  scene.add(world)

  const layout = () => {
    const { clientWidth: w, clientHeight: h } = container
    if (!w || !h) return
    renderer.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const viewHeight = 2 * camera.position.z * Math.tan(MathUtils.degToRad(camera.fov / 2))
    const viewWidth = viewHeight * camera.aspect
    const wide = w >= 1280
    const fit = wide ? MathUtils.clamp(viewWidth / 17, 0.72, 1.12) : MathUtils.clamp(viewWidth / 4.2, 0.8, 1.4)
    for (const { name, holder, base } of holders) {
      const place = (wide ? WIDE : NARROW)[name]
      base.set(place.x * viewWidth, place.y * viewHeight, 0)
      holder.position.copy(base)
      holder.visible = place.scale > 0
      holder.scale.setScalar(place.scale * fit || 1)
    }
  }

  const pointer = new Vector2()
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
  }

  let time = 0
  let last = 0
  const draw = (delta: number) => {
    time += delta
    const ease = 1 - Math.exp(-delta * 4)
    world.rotation.y += (pointer.x * 0.09 - world.rotation.y) * ease
    world.rotation.x += (pointer.y * 0.06 - world.rotation.x) * ease
    // دخول القطع أول ما الصفحة تفتح
    const intro = animate ? 1 - (1 - Math.min(time / 1.4, 1)) ** 3 : 1
    for (const { holder, item, phase, base } of holders) {
      item.update(time)
      holder.position.y = base.y + Math.sin(time * 0.8 + phase) * 0.11 - (1 - intro) * 2.5
      holder.rotation.y = Math.sin(time * 0.45 + phase) * 0.16 + pointer.x * 0.12 + (1 - intro) * 1.6
      holder.rotation.x = Math.sin(time * 0.6 + phase) * 0.05 + pointer.y * 0.08
    }
    renderer.render(scene, camera)
  }

  // الرسم بيقف لما المشهد يخرج من الشاشة أو التاب يتقفل، عشان البطارية
  let onScreen = true
  const sync = () => {
    const active = animate && onScreen && !document.hidden
    last = performance.now()
    renderer.setAnimationLoop(
      active
        ? (now: number) => {
            draw(MathUtils.clamp((now - last) / 1000, 0, 0.05))
            last = now
          }
        : null,
    )
  }
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    sync()
  })
  const resize = new ResizeObserver(() => {
    layout()
    draw(0)
  })

  layout()
  draw(0)
  visibility.observe(container)
  resize.observe(container)
  if (animate) window.addEventListener('pointermove', onPointer, { passive: true })
  document.addEventListener('visibilitychange', sync)

  return () => {
    renderer.setAnimationLoop(null)
    visibility.disconnect()
    resize.disconnect()
    window.removeEventListener('pointermove', onPointer)
    document.removeEventListener('visibilitychange', sync)
    scene.traverse((object) => {
      if (!(object instanceof Mesh)) return
      object.geometry.dispose()
      const material = object.material as MeshBasicMaterial
      material.map?.dispose()
      material.dispose()
    })
    environment.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}

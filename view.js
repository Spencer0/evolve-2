'use strict'
let W,
  H,
  scale,
  clock = 0,
  targets = [],
  buttons = [],
  hover = null,
  mouse = { x: -9999, y: -9999 }
const camera = { x: 0, y: 0, z: 1 }
const cream = '#fff5d9',
  gold = '#ffcc68',
  ink = '#122f34',
  mint = '#7bf2c4'
// Bound the backing store on HiDPI displays. Downshift only on sustained
// missed frames. Leave the logical viewport and pointer coordinates alone.
let renderScale = 1,
  sampleCount = 0,
  missed = 0,
  qualityDelay = 0,
  smoothWindows = 0
function adaptFrameBudget(ms) {
  if (document.hidden || ms > 150 || clock < qualityDelay) return
  sampleCount++
  if (ms > 22) missed++
  if (sampleCount < 90) return
  smoothWindows = missed < 2 ? smoothWindows + 1 : 0
  const change = missed > 18 ? -1 : smoothWindows >= 5 ? 1 : 0
  const next = clamp(round(renderScale * 10 + change) / 10, 0.7, 1)
  if (renderScale !== next) {
    renderScale = next
    smoothWindows = 0
    resize()
    qualityDelay = clock + 2
  }
  missed = sampleCount = 0
}
function resize() {
  scale = clamp(min(innerWidth / 1320, innerHeight / 780), 0.62, 1.5)
  let ratio = renderScale * min(2, devicePixelRatio, Math.sqrt(2600000 / (innerWidth * innerHeight)))
  canvas.width = round(innerWidth * ratio)
  canvas.height = round(innerHeight * ratio)
  W = innerWidth / scale
  H = innerHeight / scale
  c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
}
resize()
onresize = () => {
  renderScale = 1
  missed = sampleCount = 0
  resize()
}
const screen = (p) => ({ x: (p.x - camera.x) * camera.z + W / 2, y: (p.y - camera.y) * camera.z + H / 2 })
const world = (p) => ({ x: (p.x - W / 2) / camera.z + camera.x, y: (p.y - H / 2) / camera.z + camera.y })
function poly(points, fill, stroke, width = 2) {
  c.beginPath()
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke()
  }
}
function oval(x, y, w, h, color, stroke, lw = 1) {
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, TAU)
  if (color) {
    c.fillStyle = color
    c.fill()
  }
  if (stroke) {
    c.lineWidth = lw
    c.strokeStyle = stroke
    c.stroke()
  }
}
function rect(x, y, w, h, r, color, border, lw = 1) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  if (color) {
    c.fillStyle = color
    c.fill()
  }
  if (border) {
    c.lineWidth = lw
    c.strokeStyle = border
    c.stroke()
  }
}
function label(str, x, y, size = 17, color = cream, align = 'center', limit = 999) {
  c.font = size + 'px Nunito, sans-serif'
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.fillText(str, x, y, limit)
}
function sprite(k, x, y, w, h = w) {
  c.drawImage(art[k], x - w * 0.5, y - h * 0.75, w, h)
}
const colorVariants = new Map()
function variant(k, tint) {
  const key = k + ':' + tint
  if (!colorVariants.has(key)) {
    let src = art[k],
      g = surface(src.width),
      ctx = g.getContext('2d')
    ctx.filter = 'hue-rotate(' + tint + 'deg)'
    ctx.drawImage(src, 0, 0)
    art[key] = g
    colorVariants.set(key, true)
  }
  return key
}
const shadowImage = surface(128)
{
  const ctx = shadowImage.getContext('2d')
  const g = ctx.createRadialGradient(64, 64, 3, 64, 64, 64)
  g.addColorStop(0, '#15282299')
  g.addColorStop(0.68, '#122f303e')
  g.addColorStop(1, '#1c3d3000')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
}
function shadow(x, y, w, h, ctx = c) {
  ctx.drawImage(shadowImage, x - w, y - h, 2 * w, 2 * h)
}
function glow(x, y, r, col) {
  let g = c.createRadialGradient(x, y, 1, x, y, r)
  g.addColorStop(0, col)
  g.addColorStop(1, '#ffda5600')
  oval(x, y, r, r, g)
}
function ring(x, y, r, color, start = -PI / 2, end = 1.5 * PI, w = 3) {
  c.beginPath()
  c.arc(x, y, r, start, end)
  c.lineWidth = w
  c.strokeStyle = color
  c.stroke()
}
function mark(p, w, h, off = 0) {
  let a = screen(p),
    z = camera.z
  targets.push({ p, x: a.x - (w * z) / 2, y: a.y - (h + off) * z, w: w * z, h: (h + 13) * z })
}
function bar(x, y, w, f, col, h = 6) {
  rect(x - w / 2, y, w, h, h / 2, '#112632cc')
  rect(x - w / 2 + 1, y + 1, (w - 2) * clamp(f, 0, 1), h - 2, h / 2, col)
}
function fire(x, y) {
  sprite('fire', x, y, 80)
  glow(x, y - 19, 64 + sin(clock * 6) * 4, '#ff9622aa')
  for (let i = 0; i < 9; i++) {
    let t = clock * 6 + i * 17
    let dx = x + sin(i * 2.6) * 9,
      dy = y - 5 - sin(t) * 3 - i
    let h = 22 + sin(t * 0.61) * 10
    let col = i < 5 ? '#ff6512' : i < 8 ? '#ffca18' : '#ffffae'
    oval(dx, dy, 9, 10, col)
    poly([dx - 8, dy - 4, dx + sin(t) * 7, dy - h, dx + 8, dy - 4], col)
  }
  for (let i = 0; i < 7; i++) {
    let t = (clock * 0.74 + i * 0.31) % 1
    oval(x + sin(t * 12 + i) * 11 + t * 14, y - 17 - t * 58, 2 * (1 - t), 3 * (1 - t), gold)
  }
}
// The ground cache already contains the trees. Cut just their opaque pixels
// out of the actor layer so leaves and trunks occlude without repainting the forest.
const actorLayer = surface(144, 144),
  coverLayer = surface(144, 144)
const actorCtx = actorLayer.getContext('2d'),
  coverCtx = coverLayer.getContext('2d')
const outlines = new Map()
function outline(k) {
  if (outlines.has(k)) return outlines.get(k)
  const src = art['unit' + k],
    g = surface(src.width),
    ctx = g.getContext('2d')
  // Generate the rim once per species from the silhouette, including ears and tail.
  for (const [radius, color] of [
    [10, '#144238'],
    [6, '#ffffcb'],
  ]) {
    const stamp = surface(src.width),
      brush = stamp.getContext('2d')
    for (let i = 0; i < 16; i++) brush.drawImage(src, cos((i * PI) / 8) * radius, sin((i * PI) / 8) * radius)
    brush.globalCompositeOperation = 'source-in'
    brush.fillStyle = color
    brush.fillRect(0, 0, g.width, g.height)
    ctx.drawImage(stamp, 0, 0)
  }
  ctx.globalCompositeOperation = 'destination-out'
  ctx.globalAlpha = 0.83
  ctx.drawImage(src, 0, 0)
  outlines.set(k, g)
  return g
}
const wooded = (p) => p.type === 'tree' || p.type === 'palm'
const propHeight = (p, w) => (wooded(p) ? w * 1.14 : w)
function chopAngle(p, u) {
  return sin(clock * 12) * 0.046 + (wooded(p) ? max(0, u.job.time / u.job.duration - 0.8) * 6 : 0)
}
// Test bounds against a coarse occupancy grid before touching any scratch canvases.
// Transparent space between palm fronds and beside the trunk is common.
const occupancy = new Map()
function overlapsFoliage(key, dx, dy, w, h) {
  const n = 32
  if (!occupancy.has(key)) {
    const ctx = surface(n).getContext('2d')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(art[key], 0, 0, n, n)
    const data = ctx.getImageData(0, 0, n, n).data
    const rows = new Uint32Array(n)
    for (let i = 0; i < n * n; i++) if (data[i * 4 + 3] > 5) rows[i >> 5] |= 1 << (i % 32)
    occupancy.set(key, rows)
  }
  const rows = occupancy.get(key)
  const left = max(0, floor(n * (0.5 + (-dx - 35) / w))),
    right = min(n - 1, floor(n * (0.5 + (-dx + 35) / w)))
  if (right < left) return false
  const bits = (-1 << left) & (0xffffffff >>> (31 - right))
  const end = min(n - 1, floor(n * (0.75 + (6 - dy) / h)))
  for (let i = max(0, floor(n * (0.75 + (-dy - 74) / h))); i <= end; i++) if (rows[i] & bits) return true
  return false
}
// Stagger barely visible idle breathing in large groups. Never reuse a moving,
// fighting or harvesting pose, or a pose with a different covering canopy.
const idlePoses = new WeakMap()
function drawPerson(p, mob, trees, working) {
  const idlePose =
    !mob && !p.job && !p.strike && !flash && p !== selected && p !== hover && S.people.length > 12
  const cached = idlePose && idlePoses.get(p)
  let canopy = '',
    falling = false
  const covers = []
  const main = c
  let masked = false
  for (const tree of trees) {
    if (tree.y < p.y) continue
    const w = sizes[tree.type] * tree.size,
      h = propHeight(tree, w)
    const worker = working.get(tree.id)
    const dx = tree.x - p.x,
      dy = tree.y - p.y
    if (abs(dx) > (worker ? h : w * 0.46) + 52 || dy > h * 0.75 + 18) continue
    if (!worker && !overlapsFoliage(tree.key, dx, dy, w, h)) continue
    covers.push(tree)
    if (worker) falling = true
    canopy += tree.id + ','
  }
  if (
    covers.length &&
    idlePose &&
    !falling &&
    cached &&
    cached.until > clock &&
    cached.x === p.x &&
    cached.y === p.y &&
    cached.canopy === canopy
  ) {
    main.drawImage(cached.image, p.x - 72, p.y - 120)
    return cached.sz
  }
  for (const tree of covers) {
    const w = sizes[tree.type] * tree.size,
      h = propHeight(tree, w),
      worker = working.get(tree.id)
    if (!masked) {
      for (const ctx of [actorCtx, coverCtx]) {
        ctx.resetTransform()
        ctx.clearRect(0, 0, 144, 144)
        ctx.setTransform(1, 0, 0, 1, 72 - p.x, 120 - p.y)
      }
      masked = true
    }
    coverCtx.save()
    coverCtx.translate(tree.x, tree.y)
    if (worker) coverCtx.rotate(chopAngle(tree, worker))
    coverCtx.drawImage(art[tree.key], -w / 2, -h * 0.75, w, h)
    coverCtx.restore()
  }
  if (!masked) return paintActor(p, mob).sz
  let pose
  try {
    c = actorCtx
    pose = paintActor(p, mob)
  } finally {
    c = main
  }

  actorCtx.save()
  actorCtx.resetTransform()
  actorCtx.globalCompositeOperation = 'destination-out'
  actorCtx.drawImage(coverLayer, 0, 0)
  actorCtx.restore()
  coverCtx.save()
  coverCtx.setTransform(pose.transform)
  coverCtx.globalCompositeOperation = 'source-in'
  coverCtx.drawImage(outline(pose.k), -pose.sz / 2, -pose.height * 0.75, pose.sz, pose.height)
  coverCtx.restore()
  if (idlePose && !falling) {
    const image = cached?.image || surface(144)
    const ctx = image.getContext('2d')
    ctx.clearRect(0, 0, 144, 144)
    ctx.drawImage(coverLayer, 0, 0)
    ctx.drawImage(actorLayer, 0, 0)
    idlePoses.set(p, {
      x: p.x,
      y: p.y,
      image,
      canopy,
      sz: pose.sz,
      until: clock + 0.085 + (p.id % 5) * 0.009,
    })
    main.drawImage(image, p.x - 72, p.y - 120)
  } else for (const layer of [coverLayer, actorLayer]) main.drawImage(layer, p.x - 72, p.y - 120)
  return pose.sz
}
function paintActor(p, mob) {
  let { x, y, job: j } = p,
    water = land(x, y) < 0
  let k = mob ? 10 + (p.level % 2) : p.age,
    sz = mob ? 101 + min(50, p.level * 6) : 83 + min(17, p.age * 4)
  let boat = j && ['sail', 'return', 'escort'].includes(j.type) && p.walk
  let t = clock * (p.walk ? 13 : j ? 8 : 3) + p.id,
    hit = (p.strike || 0) * 8
  if (!mob && (p === selected || hover === p)) {
    oval(x, y, 35, 16, '#ffff802a', p === selected ? '#fffbb0' : '#fff', 3)
    oval(x, y, 39, 19, null, '#27562f77', 1)
  }
  if (water && !stellar(x, y)) oval(x, y, 30 + sin(t) * 4, 10, null, '#cdffffce', 2)
  if (boat && j.type !== 'escort') {
    if (S.age < 7) {
      oval(x, y, 46, 19, '#673520', '#e7a04c', 4)
      poly([x - 29, y - 13, x - 29, y - 82], null, ink, 4)
      poly([x - 28, y - 80, x + 21, y - 41, x - 28, y - 36], cream)
    } else {
      glow(x, y, 64, '#65faff')
      sprite('ship', x, y + 24, 148)
    }
  }
  c.save()
  c.translate(x + (p.flip ? -1 : 1) * sin(hit) * 15, y - (p.walk ? abs(sin(t)) * 9 : 0))
  if (water && !boat && !stellar(x, y)) {
    c.beginPath()
    c.rect(-80, -150, 160, 152)
    c.clip()
    c.translate(0, 17)
  }
  c.scale(p.flip ? -1 : 1, 1)
  c.rotate(sin(t) * (p.walk ? 0.14 : j ? 0.12 : 0.025) + sin(hit) * 0.41)
  if (flash && p === focus) c.scale(1 + 0.36 * sin((flash * PI) / 4), 1 + 0.36 * sin((flash * PI) / 4))
  if (j?.type === 'gift' && j.time > 0) {
    for (let i = 0; i < 5; i++) {
      let a = t * 0.38 + (i * TAU) / 5
      sprite(
        ['rock1', 'berry0', 'rock0', 'fern3', 'wood', 'fire', 'gem', 'ship', 'gem', 'fern2'][k],
        cos(a) * 45,
        -34 + sin(a) * 19,
        25,
      )
    }
  }
  const transform = c === actorCtx ? c.getTransform() : null
  const height = sz * (1 + sin(t) * 0.034)
  sprite(
    mob
      ? variant('unit' + k, [0, 18, -14, 6, 30, 155, 175, 202, 240, 275, 304][min(10, p.level)])
      : 'unit' + k,
    0,
    0,
    sz,
    height,
  )
  if (mob && p.level >= 5) {
    rect(-27, -sz * 0.52, 54, 11, 5, ink, '#5181a4', 2)
    rect(-20, -sz * 0.49, 40, 4, 2, p.level > 7 ? '#87fffa' : '#ff4d4d')
  }
  if (p.hero)
    poly(
      [
        -16,
        -sz * 0.64,
        -21,
        -sz * 0.81,
        -8,
        -sz * 0.74,
        0,
        -sz * 0.88,
        9,
        -sz * 0.74,
        19,
        -sz * 0.81,
        14,
        -sz * 0.64,
        -16,
        -sz * 0.64,
      ],
      gold,
      '#aa5819',
    )
  if (p.gear || j?.type === 'guard') {
    oval(19, -16, 11, 13, '#128d8b', gold, 3)
    oval(19, -16, 4, 4, gold)
  }
  if (j && !p.walk && j.duration) {
    let dx = 18 + sin(t) * 9,
      dy = -27 - cos(t) * 12
    if (['build', 'wood', 'stone', 'gem'].includes(j.type)) {
      poly([13, -13, dx, dy - 6], null, '#673821', 5)
      rect(dx - 10, dy - 10, 19, 11, 3, '#9ba7b4', ink)
    } else if (j.type === 'swim') {
      poly([14, -13, 32, -47], null, '#673821', 3)
      poly([32, -47, 46, sin(t) * 4], null, cream, 1)
      oval(46, sin(t) * 4, 5, 5, '#ff4234')
    } else if (j.type === 'fruit') sprite('berry0', dx, dy, 24)
    else if (j.type === 'art') {
      for (let i = 0; i < 5; i++)
        oval(dx + sin(t + i * 4) * 13, dy - i * 6, 5, 5, ['#54d9ed', '#ff6660', '#fff449', mint, cream][i])
    } else if (j.type === 'farm') sprite('fern1', dx, dy, 39)
    else if (j.type === 'cook') sprite('fire', dx, dy, 40)
    else if (j.type === 'train' || j.type === 'equip') glyph('guard', dx, dy, 30)
    else if (j.type === 'research') sprite('gem', dx, dy, 33)
    else glow(dx, dy, 19, '#fffec9')
  }
  c.restore()
  return { sz, transform, height, k }
}
function actorStatus(p, sz) {
  const { x, y, job: j } = p,
    mob = p.level != null
  mark(p, sz * 0.68, sz * 0.69)
  let top = y - sz * 0.74
  if (j?.duration) bar(x, top, 50, j.time / j.duration, gold)
  if (p.hp < (mob ? p.max : 100) || mob)
    bar(x, top - 9, 50, p.hp / (mob ? p.max : 100), mob ? '#ff6556' : '#82ef83')
  if (!mob && p === selected) poly([x - 7, top - 27, x, top - 18, x + 7, top - 27], gold)
}
const fogCanvas = surface(108, 90),
  fc = fogCanvas.getContext('2d')
let maskVersion = -1,
  maskSource
const knownTiles = new Map()
let exploredPath
function refreshFog() {
  if (maskVersion === fogVersion && maskSource === S.fog) return
  maskVersion = fogVersion
  // A loaded save needs one full rebuild. Afterwards only newly explored
  // cells affect the mask, the transport clip and nearby tile revisions.
  const reset = maskSource !== S.fog
  if (reset) {
    layers.clear()
    knownTiles.clear()
    maskSource = S.fog
    exploredPath = new Path2D()
    fc.fillStyle = '#132f3e'
    fc.fillRect(0, 0, 108, 90)
  }
  for (const k of reset ? Object.keys(S.fog) : newlyVisible) {
    let x = round(k / 200),
      y = k - x * 200
    exploredPath.rect(x * 100 - 50, y * 100 - 50, 100, 100)
    fc.clearRect(x + 54, y + 45, 1, 1)
    // The soft edge of a revealed cell reaches the next cell center.
    for (let i = floor(((x - 1) * 100) / 512); i <= floor(((x + 1) * 100) / 512); i++)
      for (let j = floor(((y - 1) * 100) / 512); j <= floor(((y + 1) * 100) / 512); j++) {
        const key = i * 100 + j
        knownTiles.set(key, (knownTiles.get(key) || 0) + 1)
      }
  }
  newlyVisible.length = 0
}
const sizes = { tree: 282, palm: 285, berry: 112, rock: 131, gem: 108 }
// Bin static props by their full footprints; canopies span tile boundaries.
const bins = new Map(),
  layers = new Map()
const ordered = [...decor.filter((p) => !atDen(p)), ...resources].sort((a, b) => a.y - b.y)
for (const p of ordered) {
  const w = p.type ? sizes[p.type] * p.size : p.size
  for (
    let j = floor((p.y - propHeight(p, w) * 0.75) / 512);
    j <= floor((p.y + propHeight(p, w) * 0.25) / 512);
    j++
  )
    for (let i = floor((p.x - w * 0.5) / 512); i <= floor((p.x + w * 0.5) / 512); i++) {
      const key = i * 100 + j
      if (!bins.has(key)) bins.set(key, [])
      bins.get(key).push(p)
    }
}
const orderedNodes = ordered.filter((p) => p.type)
// Compose each tile once. Exploration is monotonic until a new game, so
// the local number of revealed cells identifies changes to the fog mask.
function sceneryTile(i, j, working, revision) {
  const key = i * 100 + j
  const base = terrain(i, j)
  const fog = knownTiles.get(key)
  const old = layers.get(key)
  layers.delete(key)
  if (old && old.base === base && old.fog === fog && old.revision === revision) {
    layers.set(key, old)
    return old.image
  }
  const props = (bins.get(key) || []).filter(
    (p) => visible(p) && (!p.type || (!S.taken[p.id] && !working.has(p.id))),
  )
  if (
    old &&
    old.base === base &&
    old.fog === fog &&
    old.props.length === props.length &&
    props.every((p, n) => p === old.props[n])
  ) {
    old.revision = revision
    layers.set(key, old)
    return old.image
  }
  const image = old?.image || surface(512)
  const ctx = image.getContext('2d', { alpha: false })
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.drawImage(base, 0, 0, 512, 512)
  ctx.translate(-512 * i, -512 * j)
  for (const p of props) {
    if (!p.type) continue
    const w = sizes[p.type] * p.size
    if (p.type === 'tree' || p.type === 'palm') {
      ctx.fillStyle = '#13513833'
      ctx.beginPath()
      ctx.ellipse(p.x + 37, p.y + 2, w * 0.34, w * 0.147, 0, 0, TAU)
      ctx.fill()
      shadow(p.x + 23, p.y, w * 0.41, w * 0.18, ctx)
    }
    shadow(p.x, p.y, w * 0.39, w * 0.135, ctx)
  }

  for (const p of props) {
    const w = p.type ? sizes[p.type] * p.size : p.size
    let key = p.type && stellar(p.x, p.y) ? variant(p.key, p.x > 0 ? 127 : 205) : p.key
    const h = propHeight(p, w)
    ctx.drawImage(art[key], p.x - w * 0.5, p.y - h * 0.75, w, h)
  }

  ctx.drawImage(fogCanvas, -5450, -4550, 10800, 9000)
  layers.set(key, { image, base, fog, props, revision })
  return image
}
// During motion blit only visible tiles. Once still, keep a screen-sized
// copy to avoid resampling the same tiles for every animation frame.
const still = surface(1),
  stillCtx = still.getContext('2d', { alpha: false })
let stillKey = '',
  previousKey = '',
  stillSource
function drawGround(x0, y0, x1, y1, working) {
  const revision = [S.age, Object.keys(S.taken).join(','), ...working.keys()].join(':')
  const signature = [revision, x0, y0, x1, y1, canvas.width, canvas.height, terrainVersion, fogVersion].join(
    '|',
  )
  const reuse = signature === stillKey && stillSource === S.fog
  const capture = !reuse && signature === previousKey && painting === null
  previousKey = signature
  if (!reuse) {
    const ctx = capture ? stillCtx : c
    if (capture) {
      if (still.width !== canvas.width || still.height !== canvas.height) {
        still.width = canvas.width
        still.height = canvas.height
      }
      ctx.setTransform(c.getTransform())
      stillKey = signature
      stillSource = S.fog
    }
    ctx.fillStyle = '#132f3e'
    ctx.fillRect(x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2)
    let count = 0
    for (let j = floor(y0 / 512); j <= floor(y1 / 512); j++)
      for (let i = floor(x0 / 512); i <= floor(x1 / 512); i++) {
        if (!knownTiles.has(i * 100 + j)) continue
        count++
        ctx.drawImage(sceneryTile(i, j, working, revision), i * 512, j * 512, 512.5, 512.5)
      }
    finishTerrain(count)
    while (layers.size > max(40, count)) layers.delete(layers.keys().next().value)
  }
  if (reuse || capture) {
    c.save()
    c.resetTransform()
    c.drawImage(still, 0, 0)
    c.restore()
  }
  const trees = []
  for (const p of orderedNodes) {
    if (!visible(p) || S.taken[p.id] || working.has(p.id)) continue
    const w = sizes[p.type] * p.size
    if (p.x < x0 - w || p.x > x1 + w || p.y < y0 - w || p.y > y1 + w) continue
    if (hover === p) oval(p.x, p.y, w * 0.38, w * 0.14, null, '#ffffc1', 3)
    if (wooded(p)) trees.push(p)
    mark(p, w * 0.63, propHeight(p, w) * 0.6)
  }
  return trees
}
function scene() {
  targets = []
  let z = camera.z,
    x0 = camera.x - W / 2 / z,
    y0 = camera.y - H / 2 / z,
    x1 = x0 + W / z,
    y1 = y0 + H / z
  c.save()
  c.scale(z, z)
  c.translate(-x0, -y0)
  refreshFog()
  const working = new Map()
  for (const u of S.people) if (u.job?.node != null && !u.walk) working.set(u.job.node, u)
  const trees = drawGround(x0, y0, x1, y1, working)
  let inView = (p) => p.x > x0 - 190 && p.x < x1 + 190 && p.y > y0 - 90 && p.y < y1 + 290
  const shown = (p) => inView(p) && visible(p)
  for (let i = 0; i < 500; i++) {
    let x = floor(x0 / 500) * 500 + ((i * 789.31) % 3500),
      y = floor(y0 / 500) * 500 + ((i * 341.71) % 2400)
    if (x < x0 || y < y0 || x > x1 || y > y1 || !visible({ x, y }) || land(x, y) > 0) continue
    let f = sin(i + clock * 2)
    if (stellar(x, y) && f > 0) {
      oval(x, y, 3 * f, 3 * f, cream)
      continue
    }
    if (f > 0) {
      oval(x, y, 12 * f, 1.5, '#ffffffba')
      oval(x, y, 1.35, 6 * f, '#fff')
    }
  }
  let list = []
  for (const id of working.keys()) {
    const p = resources[id]
    if (!shown(p) || S.taken[id]) continue
    let w = sizes[p.type] * p.size
    if (p.type === 'tree' || p.type === 'palm') {
      oval(p.x + 37, p.y + 2, w * 0.34, w * 0.147, '#13513833')
      shadow(p.x + 23, p.y, w * 0.41, w * 0.18)
    }
    shadow(p.x, p.y, w * 0.39, w * 0.135)
    if (wooded(p)) trees.push(p)
    list.push({ ...p, w, source: p })
  }
  for (const [i, d] of dens.entries()) {
    if (!shown(d)) continue
    const { x, y } = d
    shadow(x, y - 13, 125, 54)
    if (hover === d) oval(x, y, 97, 36, null, '#fffabb', 3)
    sprite(d.key, x, y, 274)
    mark(d, 199, 129)
    const blink = sin(clock * 1.42 + i * 3)
    if (S.sleepers[i] && blink > 0.36) {
      for (const side of [-1, 1]) oval(x + side * 9, y - 27, 4, 3 * (blink - 0.36), gold)
    }
  }
  for (let [i, p] of caches.entries())
    if (!S.found[i] && shown(p)) {
      shadow(p.x, p.y, 42, 15)
      sprite('cache', p.x, p.y, 75)
      glow(p.x, p.y - 28, 29, '#ffff9477')
      mark(p, 60, 42)
    }
  for (let p of ports)
    if (shown(p)) {
      let n = ports.indexOf(p),
        ok = S.ports[n]
      sprite(p.a >= 7 ? 'base2' : 'house5', p.x, p.y, 185)
      oval(p.x, p.y - 120, 23, 23, ink, ok ? mint : gold, 2)
      label(ok ? '✓' : p.i + 1, p.x, p.y - 119, 22, ok ? mint : gold)
      mark(p, 100, 135)
    }
  for (let h of S.houses)
    if (shown(h)) {
      shadow(h.x, h.y, 116, 47)
      list.push(h)
      if (h.kind === 0 && h.done) list.push({ flame: true, x: h.x + 65, y: h.y + 68 })
    }
  for (let p of [...S.people, ...S.mobs])
    if (shown(p)) {
      shadow(p.x, p.y, 34, 13)
      list.push(p)
    }
  const statuses = []
  const depth = (p) => (wooded(p) ? p.y - 360 : p.y + (p.hp ? 128 : 0))
  list.sort((a, b) => depth(a) - depth(b))
  for (let p of list) {
    let { x, y, w } = p
    if (p.flame) fire(x, y)
    else if (p.kind != null) {
      let f = p.done ? 1 : 0.13 + p.progress * 0.87
      if (selected === p || hover === p) oval(x, y, 90, 42, null, '#fffabb', 3)
      let d = [285, 232, 221, 240, 191, 216, 202, 205, 171][p.kind]
      let skin =
        p.kind === 0 && S.age >= 5
          ? 'base' + min(2, S.age - 5)
          : p.kind === 5 && S.age >= 7
            ? 'base2'
            : 'house' + p.kind
      sprite(skin, x, y, d, d * f)
      if (!p.done) bar(x, y - 25, 74, p.progress, gold)
      if (p.target && p.cd > 1.4) poly([x, y - 90, p.target.x, p.target.y - 22], null, gold, 3)
      mark(p, d * 0.59, d * 0.61)
    } else if (p.hp != null) statuses.push([p, drawPerson(p, p.level != null, trees, working)])
    else if (w) {
      let u = working.get(p.id)
      c.save()
      c.translate(x, y)
      c.rotate(chopAngle(p, u))
      if (hover === p.source) oval(0, 0, w * 0.38, w * 0.14, null, '#ffffc1', 3)
      sprite(stellar(x, y) ? variant(p.key, x > 0 ? 127 : 205) : p.key, 0, 0, w, propHeight(p, w))
      c.restore()
      mark(p.source, w * 0.63, propHeight(p, w) * 0.6)
    } else sprite(p.key, x, y, p.size)
  }
  for (const [p, sz] of statuses) actorStatus(p, sz)
  if (camps().length > 1 && (S.skills[5][10] || S.skills[6][10])) {
    c.save()
    c.clip(exploredPath)
    const hubs = camps()
    for (let h of hubs.slice(1)) {
      let a = hubs[0],
        t = 0.5 + 0.5 * cos(S.time * 0.25),
        x = a.x * t + h.x * (1 - t),
        y = a.y * t + h.y * (1 - t)
      poly([a.x, a.y, h.x, h.y], null, '#7a532b88', 10)
      c.setLineDash([8, 5])
      poly([a.x, a.y, h.x, h.y], null, cream, 2)
      c.setLineDash([])
      sprite(S.skills[6][10] ? 'truck' : 'train', x, y, 116)
    }
    c.restore()
  }
  for (let p of particles) if (shown(p)) rect(p.x, p.y, 6 * p.t + 1, 7 * p.t + 1, 2, p.color)
  for (let i = 0; i < 32; i++) {
    let x = sin(i * 65) * 697 + sin(clock * 0.9 + i) * 39,
      y = cos(i * 55) * 388 + sin(clock * 1.2 + i) * 21
    if (!shown({ x, y })) continue
    if (i % 4 === 0) {
      for (let d of [-1, 1])
        oval(x + d * 3, y + d * 2, abs(sin(clock * 9 + i)) * 6, 4, i % 3 ? '#fff1a0' : '#4febff', '#70433577')
    } else oval(x, y, 2, 2, '#fff8b58a')
  }

  c.restore()
  for (let p of ports.slice(5 * S.age, 5 * S.age + 5))
    if (!visible(p) && inView(p)) {
      let pt = screen(p)
      ring(pt.x, pt.y, 26 + sin(clock * 3) * 3, gold)
      glyph(p.a < 7 ? 'house5' : 'base2', pt.x, pt.y, 52)
      label(portName(ports.indexOf(p)), pt.x, pt.y + 49, 18)
    }
  if (S.time < S.rain) {
    c.beginPath()
    for (let i = 0; i < 380; i++) {
      const x = (i * 73.13 + clock * 93) % W,
        y = (i * 117.3 + clock * 675) % H
      c.moveTo(x, y)
      c.lineTo(x + 2, y + 16)
    }
    c.strokeStyle = '#e5ffff7a'
    c.lineWidth = 1.5
    c.stroke()
  }
  let night = max(0, -cos((S.time / 120) * TAU))
  if (night) rect(0, 0, W, H, 0, 'rgba(25,25,91,' + night * 0.31 + ')')
  if (bubble && !panel && !flash && S.people.includes(bubble.w)) {
    let p = screen(bubble.w),
      x = p.x,
      y = p.y - 92 * z
    c.font = '16px Nunito'
    let w = c.measureText(bubble.text).width + 32
    rect(x - w / 2, y - 23, w, 40, 18, '#50381d44')
    rect(x - w / 2, y - 26, w, 40, 18, cream, '#7d552e66', 1.5)
    poly([x - 8, y + 12, x + 1, y + 24, x + 8, y + 12], cream)
    label(bubble.text, x, y - 5, 16, ink)
  }
}

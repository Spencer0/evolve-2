'use strict'
const canvas = document.querySelector('canvas')
let c = canvas.getContext('2d', { alpha: false })
const art = {},
  loading = []
for (const [name, count] of Object.entries({
  den: 3,
  ship: 0,
  truck: 0,
  train: 0,
  cache: 0,
  base: 3,
  house: 9,
  unit: 12,
  palm: 3,
  tree: 3,
  berry: 2,
  rock: 2,
  fern: 4,
  wood: 0,
  fire: 0,
  gem: 0,
})) {
  for (let j = 0; j < (count || 1); j++) {
    let key = count ? name + j : name,
      img = (art[key] = new Image())
    img.src = 'art/' + key + '.png'
    loading.push(img.decode())
  }
}
const resources = [],
  decor = [],
  zones = []
function scatter() {
  let r = rng(2)
  function add(type, x, y, size = 1) {
    let key = type + floor(r() * (type === 'palm' || type === 'tree' ? 3 : 2))
    resources.push({ x, y, size, type, key: type === 'gem' ? type : key, id: resources.length })
  }
  for (let p of islands) {
    for (let i = 0; i < (p === islands[0] ? 620 : 40); i++) {
      let x = p.x + (r() * 2 - 1) * p.w,
        y = p.y + (r() * 2 - 1) * p.h
      if (
        land(x, y) < 47 ||
        hypot(x / 465, y / 320) < 1 ||
        dist({ x, y }, p) < 100 ||
        resources.slice(-90).some((o) => hypot(o.x - x, o.y - y) < 60)
      )
        continue
      let f = r()
      add(
        f < 0.32 ? 'tree' : f < 0.6 ? 'palm' : f < 0.76 ? 'berry' : f < 0.96 ? 'rock' : 'gem',
        x,
        y,
        0.72 + r() * 0.52,
      )
    }
    for (let i = 0; i < (p === islands[0] ? 500 : 58); i++) {
      let x = p.x + (r() * 2 - 1) * p.w,
        y = p.y + (r() * 2 - 1) * p.h
      if (land(x, y) > 34 && hypot(x / 305, y / 168) > 1)
        decor.push({ x, y, key: 'fern' + (r() < 0.63 ? 0 : 1 + floor(r() * 3)), size: 20 + r() ** 2 * 52 })
    }
  }
  for (let [kind, ...points] of [
    [
      'palm',
      [-355, -72, 1.2],
      [-425, -36, 0.86],
      [317, -110, 1.12],
      [402, -74, 0.77],
      [-283, 353, 1.27],
      [212, 371, 1.24],
      [278, 345, 0.79],
      [-152, -257, 1.1],
    ],
    ['tree', [-278, -201, 1.2], [112, -236], [-536, 171], [-423, 296], [18, 455]],
    ['berry', [-255, 23], [-325, 65, 0.78], [207, -73], [106, 224, 0.84], [-153, -168, 0.8]],
    ['rock', [276, 91], [335, 58, 0.68], [-302, 190, 0.94], [-365, 212, 0.56], [66, -179, 0.72]],
    ['gem', [-679, -418]],
  ]) {
    for (let point of points) add(kind, ...point)
  }
  for (let o of resources) {
    if (hypot(o.x, o.y) > 800) continue
    for (let j = 0; j < 3; j++)
      decor.push({
        x: o.x + (r() - 0.5) * 120,
        y: o.y + r() * 31,
        key: 'fern' + (j === 1 ? 1 + floor(r() * 3) : 0),
        size: 25 + r() * 40,
      })
  }
}
scatter()
// Keep the old spawn coordinates for existing saves. The south den moves to the beach.
const dens = [
  { x: -661, y: 23, level: 0, key: 'den2', name: 'Fern Hollow' },
  { x: -535, y: -425, level: 2, key: 'den0', name: 'Moss Cavern' },
  { x: 58, y: -587, level: 1, key: 'den1', name: 'Sunstone Nook' },
  { x: -811, y: 490, oldY: 290, level: 3, key: 'den1', name: 'Shell Cove' },
  { x: -1120, y: -618, level: 5, key: 'den0', name: 'Deep Hollow' },
]
function atDen(p) {
  return dens.some((d) => hypot((p.x - d.x) / 135, (p.y - d.y + 32) / 111) < 1)
}
// Leave the entrance clear without renumbering saved resource targets.
for (const p of resources) {
  if (!atDen(p)) continue
  const d = dens.find((d) => dist(p, d) < 160)
  const angle = Math.atan2(p.y - d.y, p.x - d.x)
  for (let n = 0; n < 60; n++) {
    const a = angle + n * 2.4,
      r = 158 + n * 2
    const q = { x: d.x + cos(a) * r, y: d.y + sin(a) * r }
    if (land(q.x, q.y) > 44 && !atDen(q) && !resources.some((o) => dist(q, o) < 49)) {
      Object.assign(p, q)
      break
    }
  }
}
function surface(w, h = w) {
  let g = document.createElement('canvas')
  g.width = w
  g.height = h
  return g
}
const caches = [
  { x: -471, y: -159 },
  { x: -731, y: 190 },
  { x: -200, y: -523 },
  ...ports.map((p) => ({ x: p.x - 129, y: p.y + 62 })),
]
const stellar = (x, y) => S.age >= 7 && hypot(x, y * 1.19) > 2900
// Keep only one tile in flight. Rebuild the request list from the current
// viewport each frame so long jumps never queue obsolete work.
const tiles = new Map()
let terrainVersion = 0
let painter,
  painting = null,
  requested = []
if (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined') {
  try {
    painter = new Worker('terrain-worker.js')
    painter.onmessage = ({ data: { key, tile } }) => {
      terrainVersion++
      painting = null
      if (tiles.has(key)) tiles.set(key, tile)
      else tile.close()
    }
    painter.onerror = () => {
      painter.terminate()
      painter = null
      terrainVersion++
      painting = null
      tiles.clear()
    }
  } catch {
    painter = null
  }
}
function terrain(i, j) {
  const space = S.age >= 7,
    key = i * 100 + j + (space ? 10000 : 0)
  let tile = tiles.get(key)
  if (tile) tiles.delete(key)
  else
    tile = painter ? paintTile(i, j, key, space, surface(32), 16) : paintTile(i, j, key, space, surface(512))
  tiles.set(key, tile)
  if (tile.width < 512 && painting === null) requested.push({ i, j, key, space })
  return tile
}
function finishTerrain(count) {
  if (painter && painting === null && requested.length) {
    const distance = (t) => hypot(t.i * 512 + 256 - camera.x, t.j * 512 + 256 - camera.y)
    const next = requested.reduce((a, b) => (distance(a) < distance(b) ? a : b))
    painting = next.key
    painter.postMessage(next)
  }
  requested.length = 0
  // Keep the entire viewport even at ultrawide resolutions.
  while (tiles.size > max(56, count)) {
    const oldest = tiles.keys().next().value
    tiles.get(oldest).close?.()
    tiles.delete(oldest)
  }
}

'use strict'
// Shared world geometry for the simulation, the quick preview and the terrain worker.
const { sin, cos, PI, hypot, min, max, abs, floor, round, random } = Math,
  TAU = 2 * PI
const clamp = (x, a, b) => min(b, max(a, x)),
  dist = (a, b) => hypot(a.x - b.x, a.y - b.y)
function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
const X = 5200,
  Y = 4300,
  islands = [{ x: -470, y: -220, w: 1050, h: 820 }],
  ports = []
for (let a = 0; a < 10; a++)
  for (let i = 0; i < 5; i++) {
    let t = ((i + 0.49 * (a % 2)) * TAU) / 5 - 0.31,
      d = 1550 + 660 * floor(a / 2)
    let p = { x: round(cos(t) * d), y: round(sin(t) * d * 0.84), a, i, w: 348, h: 298 }
    ports.push(p)
    islands.push(p)
  }
// Spatial index for the shoreline field
const nearby = new Map()
function land(x, y) {
  let k = floor(x / 400) * 100 + floor(y / 400)
  if (!nearby.has(k))
    nearby.set(
      k,
      islands.filter((p) => abs(p.x - x) < p.w + 870 && abs(p.y - y) < p.h + 870),
    )
  let d = -500
  for (let p of nearby.get(k)) {
    let dx = (p.x - x) / p.w,
      dy = (p.y - y) / p.h
    d = max(d, (1 - Math.sqrt(dx * dx + dy * dy)) * p.h)
  }
  return (
    d +
    30 * sin(y * 0.015 + x * 0.007) +
    19 * sin(x * 0.023 - y * 0.009) +
    7 * sin(0.044 * x + y * 0.033) +
    3 * sin(y * 0.11 + 0.06 * x)
  )
}
function paintTile(i, j, key, space, g, step = 1) {
  const ctx = g.getContext('2d'),
    r = rng(key + 71321),
    ox = i * 512,
    oy = j * 512,
    res = 512 / step
  const stellar = (x, y) => space && hypot(x, y * 1.19) > 2900
  const stride = max(1, step / 4)
  let field = new Float32Array(130 ** 2)
  for (let v = 0; v < 130; v += stride)
    for (let u = 0; u < 130; u += stride) field[130 * v + u] = land(ox + u * 4, oy + v * 4)
  let stops = [
    [-500, 13, 116, 168],
    [-240, 9, 143, 185],
    [-128, 11, 177, 201],
    [-70, 19, 205, 208],
    [-30, 73, 226, 210],
    [-10, 156, 241, 216],
    [-6, 254, 255, 230],
    [0, 255, 255, 239],
    [3, 232, 185, 113],
    [14, 255, 217, 140],
    [42, 255, 234, 161],
    [55, 210, 199, 97],
    [57, 180, 206, 66],
    [90, 135, 194, 60],
    [225, 157, 205, 64],
    [800, 156, 202, 62],
  ]
  let img = ctx.createImageData(res, res),
    data = img.data
  for (let v = 0, n = 0; v < 512; v += step)
    for (let u = 0; u < 512; u += step) {
      let x = ox + u,
        y = oy + v,
        id = (v >> 2) * 130 + (u >> 2),
        a = (u % 4) * 0.25,
        b = (v % 4) * 0.25
      let d =
        step > 1
          ? field[id]
          : (field[id] * (1 - a) + field[id + 1] * a) * (1 - b) +
            (field[id + 130] * (1 - a) + field[id + 131] * a) * b
      let wave =
        sin(x * 0.024 + sin(y * 0.036)) +
        sin(y * 0.032 + x * 0.013) +
        0.58 * sin(x * 0.071 - y * 0.058) +
        0.36 * cos(0.143 * y + 0.102 * x)
      d += wave * 2.1 + r() * 1.7
      let m = 1
      while (m < stops.length - 1 && stops[m][0] < d) m++
      let lo = stops[m - 1],
        hi = stops[m],
        t = (d - lo[0]) / (hi[0] - lo[0])
      if (space && d < 4) {
        let edge = clamp((Math.sqrt(x * x + y * y * 1.42) - 2670) / 440, 0, 1)
        if (edge > 0) {
          let st = r() < 0.0014 ? 170 : 0
          let nebula = sin(x * 0.003 + y * 0.005 + wave * 0.25) * 13 + cos(y * 0.008) * 8
          let fog = max(0, 1 + d / 125) ** 3 * 95
          let bg = [0, 31 + nebula + fog, 22 + fog + nebula * 0.4, 79 + nebula * 1.9 + fog * 1.8]
          for (let q = 1; q < 4; q++)
            data[n++] = (bg[q] + st) * edge + (lo[q] + (hi[q] - lo[q]) * t) * (1 - edge)
          data[n++] = 255
          continue
        }
      }
      let shade = (d > 57 ? wave * 6 : wave * 2) + (r() - 0.5) * (d > 0 ? 9 : 3)
      if (d < -15 && d > -100) shade += max(0, sin(d * 0.23 + wave) - 0.93) * 340
      let trail = 0
      if (d > 52 && abs(x) < 580 && abs(y) < 510) {
        let radius = Math.sqrt((x + 14) ** 2 + ((y + 21) * 1.43) ** 2)
        let path = min(
          radius - 150,
          abs(y - 0.32 * x - 24 * sin(0.019 * x)) - 21 + abs(x) * 0.027,
          abs(x + 0.51 * y + 23 * sin(y * 0.023)) - 24 + abs(y) * 0.035,
        )
        trail = clamp(0.55 - (path + 9 * wave) / 40, 0, 1) * clamp((480 - radius) / 170, 0, 1) * 0.88
      }
      for (let q = 1; q < 4; q++)
        data[n++] = (lo[q] + (hi[q] - lo[q]) * t) * (1 - trail) + [0, 239, 192, 103][q] * trail + shade
      if (space && d > 53 && stellar(x, y)) {
        let red = data[n - 3],
          green = data[n - 2],
          blue = data[n - 1]
        data[n - 3] = x > 0 ? blue : red
        data[n - 2] = x > 0 ? red : blue + 45
        data[n - 1] = green
      }
      data[n++] = 255
    }
  ctx.putImageData(img, 0, 0)
  if (step > 1) return g
  for (let k = 0; k < 1900; k++) {
    let x = r() * 512,
      y = r() * 512,
      d = field[floor(y / 4) * 130 + floor(x / 4)]
    if (d > 62 && hypot((ox + x) / 165, (oy + y) / 109) > 1) {
      let h = r() * 5 + 1
      ctx.fillStyle = r() < 0.5 ? '#477c233f' : '#faff725c'
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x - h, y - h * 0.76)
      ctx.lineTo(x - 0.4, y - h * 0.27)
      ctx.lineTo(x + 1, y - h)
      ctx.lineTo(x + 2, y - h * 0.22)
      ctx.lineTo(x + 5, y - h * 0.6)
      ctx.closePath()
      ctx.fill()
    } else if (k % 4 === 0 && d > -180 && !stellar(x + ox, y + oy)) {
      ctx.fillStyle = d < 0 ? '#cbffff59' : r() < 0.6 ? '#fff5bd8a' : '#a9753440'
      ctx.beginPath()
      ctx.ellipse(x, y, r() * (d < 0 ? 12 : 4) + 0.7, r() * 1.6 + 0.3, 0, 0, TAU)
      ctx.fill()
    }
  }
  return g
}

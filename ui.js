'use strict'
const dark = '#103d2ff5',
  lime = '#dcff81',
  white = '#fffde5',
  soft = '#bddbc2'
let wheelStart = 0,
  previousWheel = '',
  previousMember = null
let mapOpen = false,
  wideMap = false
const pathsUI = [
  'M3 12C3 4 9 3 21 3C21 16 16 21 8 19Q3 18 3 12ZM2 22L15 9M10 14V9M10 14H15',
  'M2 11L12 2L22 11M5 9V21H19V9M10 21V14H14V21',
  'M12 1Q12 11 22 12Q12 13 12 23Q11 13 2 12Q11 11 12 1ZM19 2V7M16.5 4.5H21.5',
  'M12 2L21 6Q21 18 12 22Q3 18 3 6ZM12 7V16',
  'M1 10Q4 6 8 10T16 10T24 10M1 16Q4 12 8 16T16 16T24 16',
  'M2 11L22 2L13 22L10 14Z',
  'M2 5L9 2L16 5L22 2V19L16 22L9 19L2 22ZM9 2V19M16 5V22',
  'M2 4Q7 2 12 6Q17 2 22 4V20Q17 18 12 22Q7 18 2 20ZM12 6V22',
  'M7 4V20M17 4V20',
  'M2 5H22M2 12H22M2 19H22',
  'M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M2 21Q2 14 9 14T16 21M16 4Q22 7 16 11M18 15Q22 16 22 21',
  'M12 1V3M12 21V23M1 12H3M21 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4M6 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0',
  'M4 13L10 19L21 5',
].map((d) => new Path2D(d))
function lineIcon(i, x, y, s, col, width = 2) {
  c.save()
  c.translate(x - s / 2, y - s / 2)
  c.scale(s / 24, s / 24)
  c.lineCap = c.lineJoin = 'round'
  c.strokeStyle = col
  c.lineWidth = width
  c.stroke(pathsUI[i])
  c.restore()
}
function depth(fn, blur = 10) {
  c.save()
  c.shadowColor = '#0b201d88'
  c.shadowBlur = blur
  c.shadowOffsetY = 3
  fn()
  c.restore()
}

let duo = false,
  tracking = null,
  info = '',
  viewAge = 0,
  drag,
  keys = {},
  unitIndex = 0
function button(x, y, w, h, fn, title = '') {
  let over = mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h
  buttons.push({ x, y, w, h, fn, title })
  if (over) info = title
  return over
}

function roundButton(x, y, r, fn, title = '') {
  const over = hypot(mouse.x - x, mouse.y - y) <= r
  buttons.push({ x, y, r, fn, title })
  if (over) info = title
  return over
}
function frame(x, y, w, h, r = 22, col = dark) {
  depth(() => rect(x, y, w, h, [r, 6, r, 6], col))
  rect(x + 1, y + 1, w - 2, h - 2, [r, 6, r, 6], null, '#e4ffc037', 1.5)
}
const symbols = {
  home: 1,
  guard: 3,
  '≈': 4,
  move: 5,
  map: 6,
  book: 7,
  pause: 8,
  gear: 9,
  person: 10,
  sun: 11,
}
function glyph(k, x, y, s, col = white) {
  if (art[k]) return sprite(k, x, y + s * 0.34, s * 1.45)
  if (k in symbols) return lineIcon(symbols[k], x, y, s, col)
  if (k === 'play') poly([x - 6, y - 9, x + 9, y, x - 6, y + 9], col)
  else if (k === 'close') {
    for (let d of [-1, 1]) poly([x - 6, y + d * 6, x + 6, y - d * 6], null, col, 2.5)
  } else label(k, x, y + 1, s, col)
}
function circleButton(x, y, r, k, title, fn, on = false) {
  let over = roundButton(x, y, r, fn, title) || on
  depth(() => oval(x, y, r, r, over ? lime : dark))
  glyph(k, x, y, r * 0.9, over ? dark : lime)
}
function nextIdle() {
  let a = idle()
  if (a.length) follow(a[unitIndex++ % a.length])
  else notify('Everyone is busy')
}

function homeView() {
  tracking = null
  let h = camps()[0]
  camera.x = h.x + 42
  camera.y = h.y + 36
  camera.z = 1
}
function follow(u) {
  tracking = u
  selected = u
  camera.x = u.x
  camera.y = u.y
  panel = u.job ? '' : 'petal'
  place = -1
}
function close() {
  tracking = null
  panel = ''
  place = -1
  selected = null
}
function toggle(name) {
  panel = panel === name ? '' : name
  place = -1
}
function hud() {
  let over = button(
    28,
    28,
    202,
    60,
    () => {
      selected = camps()[0]
      toggle('camp')
    },
    'Age ' + (S.age + 1) + '   ·   Camp & evolution',
  )
  depth(() => rect(28, 28, 202, 60, [31, 5, 31, 5], over ? lime : dark))
  lineIcon(0, 62, 58, 29, over ? dark : lime)
  label(ages[S.age], 144, 58, 22, over ? dark : white, 'center', 140)

  let cols = [
    ['berry0', camps().reduce((a, h) => a + h.food, 0), 'Food'],
    ['wood', S.wood, 'Wood'],
    ...(available('rock') || S.stone ? [['rock0', S.stone, 'Stone']] : []),
    ['person', S.people.length + ' / ' + population(), 'Population'],
  ]
  if (S.seen.gift || S.age || built(1)) cols.splice(cols.length - 1, 0, ['gem', S.rare, rare[S.age]])

  depth(() => rect(28, 100, 107, cols.length * 43 + 11, [22, 4, 22, 4], dark))
  cols.forEach(([key, value, title], i) => {
    const y = 126 + 43 * i,
      people = key === 'person'
    const over = button(
      28,
      y - 21,
      107,
      42,
      people ? nextIdle : () => {},
      people ? idle().length + ' idle   ·   Select next   ·   Tab' : title,
    )
    if (people) lineIcon(10, 51, y, 24, over ? lime : white)
    else sprite(key, 51, y + (key === 'wood' ? 6 : 11), 41)
    label(String(value).replaceAll(' ', ''), 74, y + 1, 19, over ? lime : white, 'left', 54)
  })
  const x = W - 259
  depth(() => rect(x - 29, 28, 260, 55, [6, 28, 6, 28], dark))
  lineIcon(11, x, 55, 24, white)
  label('Day ' + (1 + floor(S.time / 120)), x + 50, 55, 18, white, 'center', 62)
  over = button(x + 86, 28, 42, 55, () => (speed = speed ? 0 : 1), 'Pause   ·   Space')
  if (speed) lineIcon(8, x + 107, 55, 19, over ? lime : white, 4)
  else glyph('play', x + 107, 55, 22, lime)
  over = button(x + 128, 28, 45, 55, () => (speed = speed === 1 ? 2 : speed === 2 ? 4 : 1), 'Game speed')
  label((speed || 1) + '×', x + 150, 55, 19, over ? lime : white)
  over = button(x + 174, 28, 57, 55, () => toggle('settings'), 'Settings')
  lineIcon(9, x + 201, 55, 19, over ? lime : white)
  circleButton(W - 66, H - 63, 29, 'book', 'Field journal   ·   J', () => toggle('journal'))
  circleButton(W - 140, H - 63, 29, 'map', 'Map   ·   M', () => (mapOpen = !mapOpen), mapOpen)
  if (mapOpen) minimap()
}

const mini = surface(320),
  mc = mini.getContext('2d')
let lastMini = -99
function minimap() {
  let x = 114,
    y = H - 111,
    r = 82,
    d = wideMap ? 5400 : 1800
  let cx = d > 2000 ? 0 : camera.x,
    cy = d > 2000 ? 0 : camera.y
  if (
    mini.d !== d ||
    mini.source !== S.fog ||
    mini.space !== S.age >= 7 ||
    (clock - lastMini > 0.25 && (mini.version !== fogVersion || abs(cx - mini.cx) + abs(cy - mini.cy) > 80))
  ) {
    mini.version = fogVersion
    mini.source = S.fog
    mini.space = S.age >= 7
    lastMini = clock
    mini.d = d
    mini.cx = cx
    mini.cy = cy
    mc.fillStyle = '#173947'
    mc.fillRect(0, 0, 320, 320)
    for (let a = -80; a < 80; a++)
      for (let b = -80; b < 80; b++) {
        let p = { x: cx + (a * d) / 80, y: cy + (b * d) / 80 }
        if (!visible(p)) continue
        let v = land(p.x, p.y)
        mc.fillStyle =
          v > 60
            ? '#86bb54'
            : v > 0
              ? '#ffe197'
              : stellar(p.x, p.y)
                ? '#272150'
                : v > -80
                  ? '#40cfcd'
                  : '#189eb9'
        mc.fillRect(160 + a * 2, 160 + b * 2, 2, 2)
      }
    for (let p of resources)
      if (visible(p) && !S.taken[p.id]) {
        mc.fillStyle = p.type === 'rock' ? '#938c70' : '#42844e'
        mc.beginPath()
        mc.arc(160 + ((p.x - cx) * 160) / d, 160 + ((p.y - cy) * 160) / d, 4, 0, TAU)
        mc.fill()
      }
  }
  depth(() => oval(x, y, r + 4, r + 4, dark, lime, 2))
  c.save()
  oval(x, y, r - 3, r - 3, '#18373c')
  c.clip()
  c.drawImage(mini, x - r, y - r, r * 2, r * 2)
  for (let p of [...S.houses, ...S.people, ...S.mobs, ...ports.slice(S.age * 5, S.age * 5 + 5)]) {
    let port = p.a != null
    if (!port && !visible(p)) continue
    let dx = ((p.x - cx) * r) / d,
      dy = ((p.y - cy) * r) / d,
      div = port ? max(1, hypot(dx, dy) / 72) : 1
    if (port) oval(x + dx / div, y + dy / div, 4, 4, S.ports[ports.indexOf(p)] ? mint : lime, ink, 1.4)
    else oval(x + dx, y + dy, 3, 3, p.level != null ? '#ff543c' : p.kind != null ? lime : white, ink)
  }
  rect(
    x + ((camera.x - cx - W / 2 / camera.z) * r) / d,
    y + ((camera.y - cy - H / 2 / camera.z) * r) / d,
    (W * r) / d / camera.z,
    (H * r) / d / camera.z,
    1,
    null,
    '#ffffffe0',
    1.4,
  )
  c.restore()
  oval(x, y - r, 13, 13, ink, lime, 1.5)
  label('N', x, y - r + 1, 14, lime)
  button(
    x - r,
    y - r,
    r * 2,
    r * 2,
    () => {
      tracking = null
      camera.x = clamp(cx + ((mouse.x - x) * d) / r, -X, X)
      camera.y = clamp(cy + ((mouse.y - y) * d) / r, -Y, Y)
    },
    'Pan map',
  )
  circleButton(x + 69, y + 56, 22, 'home', 'Return home   ·   H', homeView)
  circleButton(x + 81, y - 43, 19, d > 2000 ? '+' : '−', 'Map scale', () => (wideMap = !wideMap))
}
function action(x, y, w, h, title, sub, fn, enabled = true, desc = '', icon = '') {
  let over = button(x, y, w, h, enabled ? fn : () => notify(desc || sub), desc)
  rect(
    x,
    y,
    w,
    h,
    [18, 5, 18, 5],
    over && enabled ? lime : enabled ? '#236049' : '#12382e',
    over ? lime : enabled ? '#508161' : '#315543',
    1.4,
  )
  let center = x + w / 2
  if (icon) glyph(icon, center, y + 26, 32)
  label(
    title,
    center,
    y + h * 0.5 + (icon ? 17 : 0) - (sub ? 9 : 0),
    16,
    enabled ? (over ? dark : white) : soft,
    'center',
    w - 9,
  )
  if (sub)
    label(
      sub,
      center,
      y + h * 0.5 + 11 + (icon ? 15 : 0),
      13,
      enabled ? (over ? dark : lime) : '#98b9a6',
      'center',
      w - 9,
    )
}
function jobName(u) {
  let j = u.job
  if (!j) return 'Idle'
  return j.type === 'gift' ? gifts[u.age] : j.type[0].toUpperCase() + j.type.slice(1)
}
function workerMenu() {
  let u = selected,
    j = u.job,
    items = []
  let add = (...a) => items.push(a)
  let at = (name, icon, k, type, t, cost, sub, can = true) =>
    add(
      name,
      icon,
      () => facility(u, k, type, t, cost),
      sub,
      built(k) && can,
      built(k) ? sub : 'Needs ' + houses[k],
    )

  if (place >= 0 || panel === 'move') {
    const text = place >= 0 ? 'Place ' + houses[place] : 'Choose destination'
    frame(W / 2 - 148, H - 80, 296, 52)
    label(text, W / 2 - 15, H - 54, 17, white)
    circleButton(W / 2 + 117, H - 54, 17, 'close', 'Cancel   ·   Esc', back)
    return
  }
  const stopGathering = () => {
    u.job = null
    panel = ''
    tracking = null
  }
  if (!canRedirect(j) || (gathering(j) && !wheelVisible())) {
    add(
      u.name + '  ·  ' + jobName(u),
      '',
      () => follow(u),
      j.retryAt != null
        ? 'Waiting for regrowth'
        : u.walk || !j.duration
          ? 'Traveling'
          : Math.ceil(j.duration - j.time) + 's',
      true,
      'Follow ' + u.name,
    )

    if (j.type === 'swim' && j.time > 0 && !j.catch) {
      let good = j.time % 2 > 0.63 && j.time % 2 < 1.46
      add(
        good ? 'Reel in!' : 'Wait…',
        '≈',
        () => {
          if (good) {
            j.catch = true
            tone(980)
            fx(u)
          }
        },
        '+12 food',
        good,
        'Catch a fish when it bites',
      )
    }
    if (gathering(j)) add('Stop gathering', 'close', stopGathering)
    if (j.type === 'hunt') add('Retreat', 'move', () => (u.job = null))
    let left = W / 2 - items.length * 91
    items.forEach(([title, , fn, sub, enabled, desc], i) =>
      action(left + 182 * i, H - 94, 174, 65, title, sub, fn, enabled, desc),
    )
    return
  } else if (!wheelVisible()) return
  if (panel === 'build') {
    houses.forEach((name, i) =>
      add(
        name,
        'house' + i,
        () => {
          place = i
          panel = ''
        },
        buildingCost(i)[0] + 'w' + (buildingCost(i)[1] ? '  ' + buildingCost(i)[1] + 's' : ''),
        true,
        buildingCost(i)[0] + ' wood' + (buildingCost(i)[1] ? ', ' + buildingCost(i)[1] + ' stone' : ''),
      ),
    )
  } else if (panel === 'gather') {
    for (let [k, t, v] of [
      ['berry0', S.age < 2 ? 'Berries' : 'Forage', 'berry'],
      ['wood', S.age < 2 ? 'Wood' : 'Chop', 'tree'],
      ['rock0', 'Quarry', 'rock'],
      ['gem', rare[S.age], 'gem'],
    ])
      if (available(v)) add(t, k, () => autoGather(u, v))
    if (gathering(j)) add('Stop', 'close', stopGathering)
    if (available('hunt'))
      add('Hunt', 'unit10', () => {
        let m = nearest([...S.mobs.filter(visible), ...dens.filter((d, i) => S.sleepers[i] && visible(d))], u)
        if (m) hunt(u, m)
        else notify('Explore to find wildlife')
      })
  } else if (panel === 'work') {
    at('Cook', 'fire', 6, 'cook', 6, [4], '4 food')
    at('Farm', 'fern0', 8, 'farm', 8, [], '+ food')
    at('Make art', 'house7', 7, 'art', 9, [0, 3], '3 wood')
    at('Train hero', 'guard', 4, 'train', 13, [10], '10 food', !u.hero)
    at('Equip', 'wood', 2, 'equip', 9, [0, 4, 3], '4w  3s', !u.gear)
    add(
      gifts[u.age],
      'unit' + u.age,
      () => work(u, 'gift', u, 7),
      '+ ' + rare[S.age],
      u.age === S.age,
      u.age === S.age
        ? u.age === 0 && !available('rock')
          ? 'Dig for roots'
          : giftEffects[u.age]
        : 'Current generation only',
    )
  } else {
    add('Gather', 'berry0', () => (panel = 'gather'), gathering(j) ? jobName(u) : '')
    add('Build', 'house0', () => (panel = 'build'))
    add('Skills', 'gem', () => (panel = 'work'))
    add(j?.type === 'guard' ? 'Stand down' : 'Guard', 'guard', () => {
      if (j?.type === 'guard') {
        u.job = null
        panel = ''
      } else work(u, 'guard', u, 0)
    })
    add('Swim', '≈', () => {
      let p
      for (let d = 0; d < 1800 && !p; d += 32)
        for (let i = 0; i < 32; i++) {
          let a = { x: u.x + d * cos((i * PI) / 16), y: u.y + d * sin((i * PI) / 16) }
          if (land(a.x, a.y) < -25) {
            p = a
            break
          }
        }
      if (p) work(u, 'swim', p, 5)
    })
    add('Move', 'move', () => (panel = 'move'))
  }

  drawWheel(u, items)
}
function wheelVisible() {
  return ['petal', 'gather', 'build', 'work'].includes(panel)
}
function back() {
  if (place >= 0) {
    place = -1
    panel = 'build'
  } else if (panel === 'move' || (wheelVisible() && panel !== 'petal')) panel = 'petal'
  else close()
}
// Keep the center on the character. Offset only if the camera is at an edge.
function drawWheel(u, items) {
  const root = panel === 'petal',
    radius = items.length > 6 ? 159 : 131
  const size = items.length > 6 ? 49 : 44,
    outer = radius + size + 9
  let p = screen(u)
  p.y -= 24 * camera.z
  if (p.x < -40 || p.x > W + 40 || p.y < -65 || p.y > H + 65) return
  const open = 1 - (1 - min(1, (clock - wheelStart) / 0.14)) ** 3
  let x = clamp(p.x, outer, W - outer),
    y = clamp(p.y, outer, H - outer)
  if (y < outer + 333) x = max(x, outer + 143)
  if (x > W - outer - 295) y = max(y, outer + 90)
  if (x > W - outer - 180) y = min(y, H - outer - 100)
  if (mapOpen && y > H - outer - 220) x = max(x, outer + 230)
  let shifted = hypot(p.x - x, p.y - y) > 40
  if (shifted) poly([p.x, p.y, x, y], null, white, 2)
  oval(x, y, radius, radius, '#12251737', '#e7ffb3af', 1.5)
  oval(x, y, 72, 72, shifted ? dark : null, white, 1.5)
  if (shifted) sprite('unit' + u.age, x, y + 22, 80)
  let center = roundButton(x, y, 69, () => (root ? (panel = '') : back()))
  let nameHover = center && mouse.y > y + 32
  let title = root ? u.name : '‹  Back'
  let w = max(64, title.length * 10 + 18)
  rect(x - w / 2, y + 32, w, 27, 14, nameHover ? lime : dark)
  label(title, x, y + 46, 17, nameHover ? dark : white)
  if (nameHover)
    info = root
      ? ages[u.age] +
        (u.hero ? '   ·   Hero   ·   ' : '  ·  ') +
        Math.ceil(u.hp) +
        ' HP  ·  ' +
        floor(u.life / 120) +
        ' days old  ·  ' +
        u.kills +
        ' kills'
      : ''

  const positions = items.map((_, i) => {
    const a = (i * TAU) / items.length - PI / 2
    return { x: x + radius * cos(a), y: y + radius * sin(a) }
  })
  const highlighted = positions.findIndex((p) => dist(mouse, p) <= size)
  items.forEach(([name, key, fn, sub = '', enabled = true, desc = ''], i) => {
    const { x: px, y: py } = positions[i]
    roundButton(px, py, size, enabled ? fn : () => notify(desc || sub), desc)
    let light = enabled && (highlighted === i || (i === 0 && root && highlighted < 0 && !nameHover))
    c.save()
    c.translate(px, py)
    const growth = 0.76 + 0.24 * open
    c.scale(growth, growth)
    c.translate(-px, -py)
    depth(() =>
      oval(
        px,
        py,
        size,
        size,
        light ? lime : enabled ? dark : '#203b33f5',
        light ? white : enabled ? '#cee599' : '#859b89',
        2,
      ),
    )
    if (root) lineIcon(i, px, py - 10, 27, light ? dark : lime)
    else glyph(key, px, py - (sub ? 17 : 10), art[key] ? 30 : 24, light ? dark : enabled ? lime : soft)
    label(name, px, py + (sub ? 7 : 17), 15, light ? dark : enabled ? white : soft, 'center', size * 2 - 11)
    if (sub) label(sub, px, py + 25, 12, light ? dark : enabled ? lime : soft, 'center', size * 2 - 21)
    c.restore()
  })
}

function modal(title, w, h, sub = '') {
  let x = (W - w) / 2,
    y = (H - h) / 2
  rect(0, 0, W, H, 0, '#0b233978')
  buttons = []
  info = ''
  button(0, 0, W, H, close)
  button(x, y, w, h, () => {})
  frame(x, y, w, h, 31)
  label(title, x + 32, y + 40, 27, lime, 'left')
  if (sub) label(sub, x + 33, y + 76, 16, soft, 'left', w - 66)
  circleButton(x + w - 40, y + 39, 18, 'close', 'Close', close)
  return [x + 32, y + 105]
}
function facilityMenu() {
  let b = selected,
    k = b.kind,
    u = nearest(idle(), b)
  let [x, y] = modal(houses[k], 472, 258, k === 3 ? 'Automatic defense' : 'Assign an idle worker')
  let actions = {
    2: ['Equip', '4 wood   3 stone', 'equip', 9, [0, 4, 3]],
    4: ['Train hero', '10 food', 'train', 13, [10]],
    6: ['Cook', '4 food', 'cook', 6, [4]],
    7: ['Make art', '3 wood', 'art', 9, [0, 3]],
    8: ['Tend crops', 'Harvest food', 'farm', 8, []],
  }
  sprite('house' + k, x + 65, y + 95, 173)
  if (k === 3) label('Guards nearby land', x + 275, y + 55, 19)
  else {
    let [title, sub, type, dur, cost] = actions[k]
    u = nearest(
      idle().filter((p) => !((k === 2 && p.gear) || (k === 4 && p.hero))),
      b,
    )
    action(
      x + 148,
      y + 20,
      249,
      72,
      title + (u ? '  ·  ' + u.name : ''),
      sub,
      () => facility(u, k, type, dur, cost),
      !!u,
      'Needs an eligible idle worker',
    )
  }
}
function campMenu() {
  let h = selected?.kind === 0 ? selected : camps()[0],
    a = S.age,
    u = nearest(
      idle().filter((p) => home(p) === h),
      h,
    )
  let [x, y] = modal(
    'Camp   ·   ' + era[a] + ' Age',
    560,
    407,
    h.food +
      ' food here     /     ' +
      S.people.filter((p) => home(p) === h).length +
      ' residents     /     ' +
      population() +
      ' total beds',
  )
  let room = S.people.length + S.people.filter((p) => p.job?.type === 'birth').length < population()
  action(
    x,
    y,
    236,
    78,
    'Raise ' + (a === 9 ? 'Lyra Kin' : ages[a].replace(/s$/, '')),
    room ? '12 food   ·   12s' : 'Build a lodge',
    () => work(u, 'birth', h, 12, {}, [12]),
    room && !!u,
    u ? '' : 'Needs an idle resident',
  )
  action(x + 252, y, 243, 78, 'Settle here', 'Move nearest worker', () => {
    let p = nearest(
      idle().filter((p) => home(p) !== h),
      h,
    )
    if (!p) return notify('No idle workers from other camps')
    p.home = h.id
    work(p, 'move', { x: h.x + 55, y: h.y + 38 }, 0)
  })
  label(a === 9 ? 'Unite the galaxy' : 'Next generation   ·   ' + ages[a + 1], x, y + 119, 20, white, 'left')
  label(mastered() + ' / 2 skill paths        ' + secured() + ' / 5 ports', x, y + 153, 16, soft, 'left')
  action(
    x,
    y + 187,
    495,
    78,
    a === 9 ? 'Unite' : 'Evolve',
    eligible() ? '18 seconds' : 'Master two paths and secure five ports',
    () => work(u, 'evolve', h, 18),
    eligible() && !!u && !S.people.some((p) => p.job?.type === 'evolve'),
    'Needs two paths, five ports and an idle resident',
  )
}
function research() {
  let a = viewAge,
    u = nearest(idle(), selected)
  const starter = S.age < 2 && a === S.age
  let [x, y] = modal(
    'Research   ·   ' + era[a] + ' Age',
    886,
    starter ? 656 : 572,
    starter
      ? 'Tools expand Gather. Each study below Tools costs 1 ' +
          rare[S.age] +
          '. A full skill row masters a path.'
      : 'A full row masters a path. Each study takes an idle worker and one ' + rare[S.age] + '.',
  )
  if (starter) {
    label('Tools', x, y + 32, 19, lime, 'left')
    tools.forEach((t, i) => {
      const learned = S.tools[t.id],
        pending = S.people.some((w) => w.job?.tool === t.id)
      const ready = S.seen[t.discovery] || S.skills[0][{ wood: 3, stone: 4, fruit: 0 }[t.discovery]]
      const hint = learned ? 'Learned' : pending ? 'Studying' : !ready ? t.clue : !u ? 'Worker busy' : t.price
      action(
        x + 126 + i * 236,
        y,
        218,
        65,
        t.name,
        hint,
        () => facility(u, 1, 'tool', 8, t.cost, { tool: t.id }),
        !learned && !pending && ready && !!u,
        'Gather   ·   ' + (t.id === 'gem' ? rare[S.age] : t.action),
      )
    })
    y += 84
  }
  for (let i = 0; i < 12; i++) {
    let row = floor(i / 3),
      col = i % 3,
      xx = x + 126 + col * 236,
      yy = y + row * 96
    if (!col) label(paths[row], x, yy + 37, 19, S.skills[a][i + 2] ? mint : white, 'left')
    else poly([xx - 20, yy + 36, xx, yy + 36], null, lime, 2)
    let done = S.skills[a][i],
      seen = S.seen[discoveries[i]],
      pending = S.people.some((p) => p.job?.tech === i)
    let req = !seen
      ? i === 10
        ? gifts[a]
        : clues[i]
      : col && !S.skills[a][i - 1]
        ? 'Learn ' + tech[a][i - 1]
        : !u
          ? 'Worker busy'
          : ''
    let ok = !done && !pending && a === S.age && !req
    action(
      xx,
      yy,
      218,
      74,
      done || (seen && a === S.age) ? tech[a][i] : '?',
      done ? 'Learned' : pending ? 'Studying' : a < S.age ? 'Past age' : req || effects[i],
      () => facility(u, 1, 'research', 7 + col * 3, [0, 0, 0, 1], { tech: i, era: a }),
      ok,
      done || seen ? effects[i] : req,
    )
  }
  action(x, y + 389, 173, 51, 'Earlier age', '', () => viewAge--, a > 0)
  label(mastered(a) + ' paths mastered', W / 2, y + 414, 16, lime)
  action(x + 647, y + 389, 173, 51, 'Later age', '', () => viewAge++, a < S.age)
}
function harbor() {
  let a = S.age,
    u = nearest(idle(), selected)
  let team = idle().sort((v, w) => w.hero - v.hero || w.gear - v.gear || w.age - v.age || w.hp - v.hp)
  let crew = team[0],
    mate = duo ? team[1] : null
  let [x, y] = modal(
    a >= 7 ? 'Spaceport' : 'Harbor',
    635,
    517,
    'Each traveler needs ' + fare() + ' food. Pairs share damage and fight together.',
  )
  action(x + 403, y, 167, 64, duo ? 'Pair' : 'Solo', 'Change crew', () => (duo = !duo))
  action(
    x,
    y,
    388,
    64,
    a >= 7 ? 'Build starship' : 'Build boat',
    '10 wood   ·   4 stone    /    ' + S.ships + ' ready',
    () => facility(u, 5, 'ship', 12, [0, 10, 4]),
    !!u,
    'Requires an idle worker',
  )
  for (let i = 0; i < 5; i++) {
    let n = a * 5 + i,
      p = ports[n],
      busy = S.people.find((w) => w.job?.port === n)
    label(portName(n), x, y + 106 + 57 * i, 17, white, 'left')
    action(x + 144, y + 82 + 57 * i, 123, 47, 'Locate', '', () => {
      camera.x = p.x
      camera.y = p.y
      close()
    })
    let can = !!crew && (!duo || !!mate)
    action(
      x + 281,
      y + 82 + 57 * i,
      288,
      47,
      S.ports[n]
        ? 'Secured'
        : busy
          ? busy.name + ' en route'
          : can
            ? 'Send ' + crew.name + (mate ? ' + ' + mate.name : crew.hero ? '   ·   Hero' : '')
            : 'No idle crew',
      '',
      () => (busy ? follow(busy) : voyage(crew, i, mate)),
      !S.ports[n] && (!!busy || can),
      busy ? 'Track crew' : '',
    )
  }
}
function settings() {
  let [x, y] = modal('Wild Origins', 466, 455, 'Progress saves in this browser.')
  let list = [
    ['Resume', () => (panel = '')],
    [muted ? 'Enable sound' : 'Mute sound', () => (muted = !muted)],
    [
      'Save now',
      () => {
        save()
        notify('Game saved')
      },
    ],
    ['Controls & journal', () => (panel = 'journal')],
    ['New game', () => (panel = 'reset')],
  ]
  list.forEach(([name, fn], i) => action(x, y + 65 * i, 402, 52, name, '', fn))
}
function journal() {
  let [x, y] = modal(
    'Field journal',
    675,
    567,
    'Drag or WASD to pan   ·   Wheel to zoom   ·   H to return   ·   Space to pause',
  )
  let lines = [
    'Gather wood and berries. Study tools at the research hub.',
    'Each camp feeds its residents. Use lodges to house a larger tribe.',
    'Explore and try skills. Visit the research hub to study discoveries.',
    'Train heroes at lodges and equip them at workshops before sailing.',
    'M opens the map. Send crews from a harbor to the gold dots.',
    'Evolve at camp. Newborns inherit the new age. Elders keep their form.',
    'Each generation has its own skill. Try it to find ' + rare[S.age] + '.',
  ]
  lines.forEach((s, i) => label(s, x, y + i * 31, 16, white, 'left', 608))
  label('Recent events', x, y + 237, 19, lime, 'left')
  S.log.slice(0, 6).forEach((s, i) => label(s, x, y + 270 + i * 28, 16, soft, 'left'))
}
const dialogs = {
  settings,
  journal,
  camp: campMenu,
  research,
  harbor,
  facility: facilityMenu,
  reset() {
    let [x, y] = modal('Start over?', 440, 218, 'Your current tribe and progress will be erased.')
    action(x, y + 15, 376, 57, 'Start new game', '', () => {
      fresh()
      homeView()
      save()
    })
  },
}
function drawUI() {
  buttons = []
  info = ''
  if (panel !== previousWheel || selected !== previousMember) {
    wheelStart = clock
    previousWheel = panel
    previousMember = selected
  }
  hud()
  if (!S.over && dialogs[panel]) dialogs[panel]()
  else if (selected?.age != null && !S.over) workerMenu()
  if (S.over) {
    let [x, y] = modal(S.over, 480, 261, ages[S.age] + '     ·     Day ' + (1 + floor(S.time / 120)))
    action(x, y + 27, 416, 77, 'New tribe', '', () => {
      fresh()
      homeView()
      save()
    })
  }
  if (!speed && !dialogs[panel] && !wheelVisible()) label('Paused', W / 2, 66, 23)
  if (flash) {
    let f = sin((flash * PI) / 4)
    c.save()
    c.globalAlpha = f
    glow(W / 2, H / 2, 322, '#ffffd3')
    for (let i = 0; i < 14; i++) {
      let a = clock + (i * TAU) / 14
      poly(
        [
          W / 2,
          H / 2,
          W / 2 + cos(a) * 310,
          H / 2 + sin(a) * 310,
          W / 2 + cos(a + 0.22) * 310,
          H / 2 + sin(a + 0.22) * 310,
        ],
        '#fffda844',
      )
    }
    sprite('unit' + S.age, W / 2, H / 2 + 85, 302)
    frame(W / 2 - 180, H / 2 + 125, 360, 64)
    label(ages[S.age], W / 2, H / 2 + 158, 29, lime)
    c.restore()
  }
  if (toastTime > 0) {
    frame(W / 2 - 190, 101, 380, 43)
    label(toast, W / 2, 123, 16)
  }
  if (!wheelVisible() && !hit(buttons) && !info && hover && !dialogs[panel] && !S.over) {
    let p = hover
    info = caches.includes(p)
      ? 'Supply cache'
      : p.name ||
        houses[p.kind] ||
        (p.level != null
          ? beasts[min(9, p.level)] + '   ·   ' + Math.ceil(p.hp) + ' HP'
          : p.a != null
            ? portName(ports.indexOf(p))
            : { tree: 'Wood', palm: 'Wood', rock: 'Stone', gem: rare[S.age], berry: 'Berries' }[p.type])
  }
  if (info && !drag) {
    c.font = '15px Nunito'
    let w = c.measureText(info).width + 27,
      x = clamp(mouse.x, 15 + w / 2, W - w / 2 - 10),
      y = wheelVisible() ? (mouse.y > H / 2 ? 38 : H - 38) : mouse.y < 90 ? mouse.y + 57 : mouse.y - 37
    if (wheelVisible()) x = W / 2
    rect(x - w / 2, y - 16, w, 32, 12, ink)
    label(info, x, y + 1, 15)
  }
  canvas.style.cursor = drag?.moved
    ? 'grabbing'
    : place >= 0
      ? 'crosshair'
      : hover || hit(buttons)
        ? 'pointer'
        : 'default'
}
function hit(list) {
  return list.findLast((b) =>
    b.r != null
      ? hypot(mouse.x - b.x, mouse.y - b.y) <= b.r
      : mouse.x >= b.x && mouse.y >= b.y && mouse.x <= b.x + b.w && mouse.y <= b.y + b.h,
  )
}
function click(right) {
  if (flash) return
  let btn = hit(buttons)
  if (btn && !right) {
    tone(640, 0.065)
    btn.fn()
    return
  }
  if (dialogs[panel] || S.over) {
    close()
    return
  }
  let p = hit(targets)?.p,
    u = selected?.age != null ? selected : null,
    q = world(mouse)
  if (right && (place >= 0 || panel === 'move')) {
    back()
    return
  }
  if (u && (right || panel === 'move')) {
    work(u, 'move', q, 0)
    return
  }
  if (place >= 0 && u) {
    construct(u, q.x, q.y, place)
    return
  }
  if (!p || !visible(p)) {
    close()
    return
  }
  tone(470)
  if (p.age != null) {
    selected = p
    panel = canRedirect(p.job) ? 'petal' : ''
    return
  }
  if (p.kind != null) {
    if (!p.done) return notify('Under construction')
    selected = p
    viewAge = S.age
    panel = [
      'camp',
      'research',
      'facility',
      'facility',
      'facility',
      'harbor',
      'facility',
      'facility',
      'facility',
    ][p.kind]
  } else if (p.a != null) notify(portName(ports.indexOf(p)) + '   ·   Send a crew from the harbor')
  else if (!u) notify('Select a tribe member first')
  else if (caches.includes(p)) {
    let chest = caches.indexOf(p)
    if (!S.people.some((w) => w.job?.chest === chest)) work(u, 'cache', p, 6, { chest })
  } else if (dens.includes(p)) {
    if (S.sleepers[dens.indexOf(p)] && available('hunt')) hunt(u, p)
    else work(u, 'move', { x: p.x, y: p.y + 50 }, 0)
  } else if (p.level != null) hunt(u, p)
  else gather(u, p)
}
function point(e) {
  mouse = { x: e.clientX / scale, y: e.clientY / scale }
}
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onpointerdown = (e) => {
  point(e)
  if (!ac && window.AudioContext) ac = new AudioContext()
  drag = { ...mouse, cx: camera.x, cy: camera.y, right: e.button === 2 }
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove = (e) => {
  point(e)
  if (!drag || dialogs[panel]) return
  let dx = mouse.x - drag.x,
    dy = mouse.y - drag.y
  if (hypot(dx, dy) > 5) drag.moved = true
  if (drag.moved) {
    tracking = null
    camera.x = drag.cx - dx / camera.z
    camera.y = drag.cy - dy / camera.z
  }
}
canvas.onpointerup = (e) => {
  point(e)
  if (drag && !drag.moved) click(drag.right)
  drag = null
}
canvas.onwheel = (e) => {
  e.preventDefault()
  if (dialogs[panel]) return
  point(e)
  let a = world(mouse)
  camera.z = clamp(camera.z * Math.exp(-e.deltaY * 0.001), 0.55, 1.85)
  let b = world(mouse)
  camera.x += a.x - b.x
  camera.y += a.y - b.y
}
onkeydown = (e) => {
  keys[e.code] = true
  if (e.code === 'Tab') {
    e.preventDefault()
    nextIdle()
  }
  if (e.repeat) return
  if (e.code === 'Escape') back()
  if (e.code === 'KeyM' && !dialogs[panel]) mapOpen = !mapOpen
  if (e.code === 'Space') speed = speed ? 0 : 1
  if (e.code === 'KeyH') homeView()
  if (e.code === 'KeyJ') toggle('journal')
}
onkeyup = (e) => (keys[e.code] = false)
onblur = () => {
  keys = {}
  drag = null
}
let last = performance.now(),
  saved = 0
function loop(t) {
  let dt = clamp((t - last) / 1000, 0, 0.09)
  adaptFrameBudget(t - last)
  last = t
  clock += dt
  toastTime -= dt
  if (!dialogs[panel]) {
    let step = (dt * (keys.ShiftLeft ? 1700 : 720)) / camera.z
    if (
      tracking &&
      (!tracking.job || tracking.dead || tracking !== selected || Object.values(keys).some(Boolean))
    )
      tracking = null
    if (tracking) {
      camera.x = tracking.x
      camera.y = tracking.y
    }
    camera.x += step * ((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0))
    camera.y += step * ((keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0))
  }
  camera.x = clamp(camera.x, -X, X)
  camera.y = clamp(camera.y, -Y, Y)
  if (!S.over && !['settings', 'journal', 'reset'].includes(panel) && !flash) {
    for (let n = 0; n < speed; n++) tick(dt)
  }
  flash = max(0, flash - dt)
  if (bubble && (bubble.time -= dt) < 0) bubble = null
  for (let p of particles) {
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.vy += 270 * dt
    p.t -= dt
  }
  particles = particles.filter((p) => p.t > 0)
  if (clock - saved > 6) {
    save()
    saved = clock
  }
  hover = hit(targets)?.p
  if (hover && !visible(hover)) hover = null
  if (hit(buttons)) hover = null
  scene()
  if (place >= 0) {
    c.globalAlpha = 0.56
    sprite('house' + place, mouse.x, mouse.y, camera.z * 221)
    c.globalAlpha = 1
  }
  drawUI()
  requestAnimationFrame(loop)
}
// Asset loading is drawn on the same canvas as the game.
function boot() {
  let count = 0,
    failed = false
  function progress() {
    rect(0, 0, W, H, 0, ink)
    let x = W / 2,
      y = H / 2
    if (art.unit0.naturalWidth) sprite('unit0', x, y - 32, 150)
    label('Wild Origins', x, y + 12, 43, white)
    if (failed) label('Could not load the artwork. Reload to try again.', x, y + 72, 17, lime)
    else bar(x, y + 66, 245, count / loading.length, lime, 9)
  }
  progress()
  Promise.all([
    ...loading.map((asset) =>
      asset.then(() => {
        count++
        progress()
      }),
    ),
    document.fonts.load('16px Nunito').catch(() => {}),
  ])
    .then(() => requestAnimationFrame(loop))
    .catch(() => {
      failed = true
      progress()
    })
}
boot()

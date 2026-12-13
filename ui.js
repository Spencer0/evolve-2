'use strict'
const dark = '#122e33f5',
  edge = '#d6a455',
  soft = '#bcd4c5'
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
function frame(x, y, w, h, r = 22, col = dark) {
  c.save()
  c.shadowColor = '#12272675'
  c.shadowOffsetY = 4
  c.shadowBlur = 9
  rect(x, y, w, h, r, col)
  c.restore()
  rect(x, y, w, h, r, null, '#35291f', 2.5)
  rect(x + 1.5, y + 1.5, w - 3, h - 3, r - 1, null, edge, 2)
  rect(x + 4.5, y + 4.5, w - 9, h - 9, r - 3, null, '#ffeea329', 1)
}
function portrait(x, y, r, a) {
  oval(x, y, r + 3, r + 3, ink)
  oval(x, y, r, r, '#387068', gold, 3)
  c.save()
  c.clip()
  glow(x, y + r * 0.38, r * 1.26, '#ffca63')
  sprite('unit' + a, x, y + r * 1.36, r * 3.66)
  c.restore()
}
function glyph(k, x, y, s, col = cream) {
  c.save()
  c.translate(x, y)
  c.scale(s / 32, s / 32)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  if (art[k]) sprite(k, 0, k === 'wood' ? 8 : 12, 45)
  else if (k === 'sun') {
    for (let i = 0; i < 8; i++) {
      c.rotate(PI / 4)
      poly([-2, -11, 0, -17, 2, -11], '#ffdb6b')
    }
    oval(0, 0, 9, 9, '#ffb537', '#ffe686', 2)
  } else if (k === 'gear') {
    for (let i = 0; i < 8; i++) {
      c.rotate(PI / 4)
      rect(-3, 9, 6, 6, 1, col)
    }
    ring(0, 0, 9, col, 0, TAU, 6)
  } else if (k === 'book') {
    for (let d of [-1, 1]) {
      poly([0, -9, d * 7, -12, d * 15, -11, d * 15, 11, d * 7, 10, 0, 13], col)
      poly([0, -7, 0, 12], null, ink, 1.7)
      for (let j = 0; j < 3; j++) poly([4 * d, j * 5 - 5, d * 11, j * 5 - 6], null, '#ac7943', 1.5)
    }
    poly([7, -12, 11, -12, 11, 0, 9, -2, 7, 0], '#d45434')
  } else if (k === 'home') {
    poly([-14, 0, 0, -13, 14, 0, 10, 0, 10, 11, 3, 11, 3, 3, -3, 3, -3, 11, -10, 11, -10, 0], col)
  } else if (k === 'paw') {
    oval(0, 6, 10, 8, col)
    oval(0, 2, 7, 6, col)
    for (let d of [-1, 1]) {
      oval(d * 12, -3, 3.4, 4.6, col)
      oval(d * 4.7, -10, 3.6, 5, col)
    }
  } else if (k === 'pause') {
    for (let d of [-1, 1]) rect(d * 5.3 - 2.8, -10, 5.6, 20, 1.5, col)
  } else if (k === 'play') poly([-7, -11, 10, 0, -7, 11], col)
  else if (k === 'close') {
    for (let d of [-1, 1]) poly([-8, d * 8, 8, d * -8], null, col, 4)
  } else if (k === 'person') {
    oval(0, -7, 6.8, 6.8, col)
    rect(-11, 1, 22, 11, [9, 9, 3, 3], col)
  } else if (k === 'heart') {
    oval(-6, -4, 7, 7, col)
    oval(6, -4, 7, 7, col)
    poly([-12, 0, 0, 13, 12, 0], col)
  } else if (k === 'guard') poly([-12, -9, 0, -13, 12, -9, 11, 4, 0, 14, -11, 4], col, gold)
  else if (k === 'move') poly([-14, -2, 14, -14, 3, 14, 0, 2], col)
  else label(k, 0, 1, 23, col)
  c.restore()
}
function circleButton(x, y, r, k, title, fn) {
  let over = button(x - r, y - r, r * 2, r * 2, fn, title)
  frame(x - r, y - r, r * 2, r * 2, r, over ? '#276361' : dark)
  glyph(k, x, y, r * 1.1)
}
function badge(x, y, n) {
  oval(x, y, 12, 12, gold, ink, 2)
  label(n, x, y + 1, 14, ink)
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
  panel = ''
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
  frame(31, 29, 214, 62, 30)
  if (
    button(
      15,
      14,
      230,
      91,
      () => {
        selected = camps()[0]
        toggle('camp')
      },
      'Camp & evolution',
    )
  )
    glow(62, 57, 56, '#fff9')
  portrait(61, 59, 40, S.age)
  label(
    'AGE ' + ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][S.age],
    118,
    47,
    13,
    gold,
    'left',
  )
  label(ages[S.age], 117, 69, 20, cream, 'left', 107)
  let cols = [
    ['berry0', camps().reduce((a, h) => a + h.food, 0), 'Food'],
    ['wood', S.wood, 'Wood'],
    ['rock0', S.stone, 'Stone'],
    ['person', S.people.length + ' / ' + population(), 'Population'],
  ]
  if (S.seen.gift || S.age || built(1)) cols.splice(3, 0, ['gem', S.rare, rare[S.age]])
  let width = cols.length * 95 + 17,
    x = W / 2 - width / 2
  frame(x, 27, width, 56, 28)
  for (let [k, v, t] of cols) {
    button(x + 4, 27, 92, 56, () => {}, t)
    if (k === 'berry0' || k === 'rock0') sprite(k, x + 31, 67, 44)
    else glyph(k, x + 31, 55, k === 'person' ? 26 : 32, k === 'person' ? gold : cream)
    label(v, x + 55, 57, 19, cream, 'left', 47)
    x += 95
    if (t !== 'Population') rect(x + 4, 42, 1.5, 26, 1, '#f4db9b4d')
  }
  frame(W - 303, 27, 217, 56, 28)
  glyph('sun', W - 271, 55, 32)
  label('Day ' + (1 + floor(S.time / 120)), W - 219, 56, 18)
  rect(W - 179, 42, 1.5, 26, 1, '#f4db9b4d')
  if (button(W - 174, 28, 41, 54, () => (speed = speed ? 0 : 1), 'Pause   ·   Space'))
    oval(W - 154, 55, 18, 18, '#ffffff23')
  glyph(speed ? 'pause' : 'play', W - 154, 55, 27)
  if (button(W - 133, 28, 44, 54, () => (speed = speed === 1 ? 2 : speed === 2 ? 4 : 1), 'Game speed'))
    oval(W - 115, 55, 18, 18, '#ffffff23')
  label((speed || 1) + '×', W - 115, 56, 18, gold)
  circleButton(W - 49, 55, 28, 'gear', 'Settings', () => toggle('settings'))
  minimap()
  circleButton(W - 57, H - 57, 33, 'book', 'Field journal   ·   J', () => toggle('journal'))
  circleButton(W - 136, H - 53, 29, 'paw', 'Select idle tribe member   ·   Tab', () => {
    let a = idle()
    if (a.length) follow(a[unitIndex++ % a.length])
    else notify('Everyone is busy')
  })
  badge(W - 116, H - 75, idle().length)
}
const mini = surface(320),
  mc = mini.getContext('2d')
let lastMini = -99
function minimap() {
  let x = 114,
    y = H - 111,
    r = 82,
    d = panel === 'atlas' ? 5400 : 1800
  let cx = d > 2000 ? 0 : camera.x,
    cy = d > 2000 ? 0 : camera.y
  if (clock - lastMini > 0.5 || mini.d !== d || abs(cx - mini.cx) + abs(cy - mini.cy) > 80) {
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
  frame(x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8, r + 4)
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
    if (port) oval(x + dx / div, y + dy / div, 4, 4, S.ports[ports.indexOf(p)] ? mint : gold, ink, 1.4)
    else oval(x + dx, y + dy, 3, 3, p.level != null ? '#ff543c' : p.kind != null ? gold : cream, ink)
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
  oval(x, y - r, 13, 13, ink, gold, 1.5)
  label('N', x, y - r + 1, 14, gold)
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
  circleButton(x + 81, y - 43, 19, d > 2000 ? '+' : '−', 'Map scale', () => toggle('atlas'))
}
function action(x, y, w, h, title, sub, fn, enabled = true, desc = '', icon = '') {
  let over = button(x, y, w, h, enabled ? fn : () => notify(desc || sub), desc)
  rect(
    x,
    y,
    w,
    h,
    14,
    over ? '#397267' : enabled ? '#245051' : '#1b383c',
    over ? gold : enabled ? '#4a7870' : '#315055',
    1.4,
  )
  let center = x + w / 2
  if (icon) glyph(icon, center, y + 26, 32)
  label(
    title,
    center,
    y + h * 0.5 + (icon ? 17 : 0) - (sub ? 9 : 0),
    16,
    enabled ? cream : soft,
    'center',
    w - 9,
  )
  if (sub)
    label(sub, center, y + h * 0.5 + 11 + (icon ? 15 : 0), 13, enabled ? gold : '#8ca39e', 'center', w - 9)
}
function jobName(u) {
  let j = u.job
  if (!j) return 'Idle'
  return j.type === 'gift' ? gifts[u.age] : j.type[0].toUpperCase() + j.type.slice(1)
}
function dock() {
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
  if (place >= 0) {
    add('Place ' + houses[place], 'house' + place, () => (place = -1), 'Click land')
    add('Cancel', 'close', () => (place = -1))
  } else if (j && !['guard', 'move'].includes(j.type)) {
    add(
      jobName(u),
      'paw',
      () => follow(u),
      u.walk || !j.duration ? 'Traveling' : Math.ceil(j.duration - j.time) + 's',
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
    if (j.type === 'hunt') add('Retreat', 'move', () => (u.job = null))
  } else if (panel === 'build') {
    houses.forEach((name, i) =>
      add(
        name,
        'house' + i,
        () => {
          place = i
          panel = ''
        },
        prices[i][0] + 'w  ' + prices[i][1] + 's',
        true,
        prices[i][0] + ' wood, ' + prices[i][1] + ' stone',
      ),
    )
  } else if (panel === 'gather') {
    for (let [k, t, v] of [
      ['berry0', 'Forage', 'berry'],
      ['wood', 'Chop', 'tree'],
      ['rock0', 'Quarry', 'rock'],
      ['gem', rare[S.age], 'gem'],
    ])
      add(t, k, () => autoGather(u, v))
    add('Hunt', 'unit10', () => {
      let m = nearest(S.mobs.filter(visible), u)
      if (m) work(u, 'hunt', m, 0, { enemy: m.id })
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
      u.age === S.age ? giftEffects[u.age] : 'Current generation only',
    )
  } else {
    add('Gather', 'berry0', () => (panel = 'gather'))
    add('Build', 'house0', () => (panel = 'build'))
    add('Skills', 'gem', () => (panel = 'work'))
    add(j?.type === 'guard' ? 'Stand down' : 'Guard', 'guard', () =>
      j?.type === 'guard' ? (u.job = null) : work(u, 'guard', u, 0),
    )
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
    add(
      'Move',
      'move',
      () => (panel = 'move'),
      panel === 'move' ? 'Click ground' : '',
      true,
      'Right-click ground',
    )
  }
  let back = ['build', 'gather', 'work', 'move'].includes(panel)
  let bw = min(118, (W - 502) / items.length),
    w = bw * items.length + 64,
    x = W / 2 - w / 2,
    y = H - 130
  frame(x, y, w, 108, 26)
  frame(x + 9, y - 48, 302, 49, 23)
  portrait(x + 34, y - 24, 20, u.age)
  label(u.name + (u.hero ? '  •  Hero' : ''), x + 62, y - 24, 17, cream, 'left', 95)
  glyph('heart', x + 172, y - 24, 18, '#ff7663')
  label(Math.ceil(u.hp), x + 201, y - 23, 15)
  label(jobName(u), x + 259, y - 23, 14, gold, 'center', 74)
  button(
    x + 9,
    y - 48,
    302,
    49,
    () => follow(u),
    ages[u.age] + '   ·   ' + floor(u.life / 120) + ' days old   ·   ' + u.kills + ' kills',
  )
  items.forEach(([title, icon, fn, sub = '', enabled = true, desc = ''], i) =>
    action(x + 13 + i * bw, y + 12, bw - 6, 84, title, sub, fn, enabled, desc, icon),
  )
  circleButton(x + w - 28, y + 54, 17, back ? '‹' : 'close', back ? 'Back' : 'Deselect', () =>
    back ? (panel = '') : close(),
  )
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
  label(title, x + 32, y + 40, 27, gold, 'left')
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
  label(a === 9 ? 'Unite the galaxy' : 'Next generation   ·   ' + ages[a + 1], x, y + 119, 20, cream, 'left')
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
  let [x, y] = modal(
    'Research   ·   ' + era[a] + ' Age',
    886,
    572,
    'A full row masters a path. Each study takes an idle worker and one ' + rare[S.age] + '.',
  )
  for (let i = 0; i < 12; i++) {
    let row = floor(i / 3),
      col = i % 3,
      xx = x + 126 + col * 236,
      yy = y + row * 96
    if (!col) label(paths[row], x, yy + 37, 19, S.skills[a][i + 2] ? mint : cream, 'left')
    else poly([xx - 20, yy + 36, xx, yy + 36], null, gold, 2)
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
  label(mastered(a) + ' paths mastered', W / 2, y + 414, 16, gold)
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
    label(portName(n), x, y + 106 + 57 * i, 17, cream, 'left')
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
    'Click a worker, then a resource or enemy. Right-click to move.',
    'Each camp feeds its residents. Use lodges to house a larger tribe.',
    'Explore and try skills. Visit the research hub to study discoveries.',
    'Train heroes at lodges and equip them at workshops before sailing.',
    'Gold dots mark ports. Send crews from a harbor to secure them.',
    'Evolve at camp. Newborns inherit the new age. Elders keep their form.',
    'Each generation has its own skill. Try it to find ' + rare[S.age] + '.',
  ]
  lines.forEach((s, i) => label(s, x, y + i * 31, 16, cream, 'left', 608))
  label('Recent events', x, y + 237, 19, gold, 'left')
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
  hud()
  if (!S.over && dialogs[panel]) dialogs[panel]()
  else if (selected?.age != null && !S.over) dock()
  if (S.over) {
    let [x, y] = modal(S.over, 480, 261, ages[S.age] + '     ·     Day ' + (1 + floor(S.time / 120)))
    action(x, y + 27, 416, 77, 'New tribe', '', () => {
      fresh()
      homeView()
      save()
    })
  }
  if (!speed && !panel) label('Paused', W / 2, 116, 23)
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
    label(ages[S.age], W / 2, H / 2 + 158, 29, gold)
    c.restore()
  }
  if (toastTime > 0) {
    frame(W / 2 - 190, 101, 380, 43)
    label(toast, W / 2, 123, 16)
  }
  if (!hit(buttons) && !info && hover && !dialogs[panel] && !S.over) {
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
      y = mouse.y < 90 ? mouse.y + 50 : mouse.y - 37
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
  return list.findLast(
    (b) => mouse.x >= b.x && mouse.y >= b.y && mouse.x <= b.x + b.w && mouse.y <= b.y + b.h,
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
  if (right && place >= 0) {
    place = -1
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
    panel = ''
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
  } else if (p.level != null) work(u, 'hunt', p, 0, { enemy: p.id })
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
    let a = idle()
    if (a.length) follow(a[unitIndex++ % a.length])
  }
  if (e.repeat) return
  if (e.code === 'Escape') close()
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
    if (art.unit0.naturalWidth) portrait(x, y - 82, 52, 0)
    label('Wild Origins', x, y + 12, 43, cream)
    if (failed) label('Could not load the artwork. Reload to try again.', x, y + 72, 17, gold)
    else bar(x, y + 66, 245, count / loading.length, gold, 9)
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

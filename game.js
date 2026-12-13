'use strict'
const ages = [
  'Dawnlings',
  'Tiny Monkeys',
  'Great Apes',
  'First Humans',
  'Pioneers',
  'Industrialists',
  'Moderns',
  'Starborn',
  'Synths',
  'Lyra Kin',
]
const era = ['Dawn', 'Canopy', 'Stone', 'Ember', 'Sail', 'Steam', 'Signal', 'Stellar', 'Circuit', 'Lyra']
const gifts = [
  'Burrow',
  'Swing',
  'Boulder toss',
  'Cave painting',
  'Survey',
  'Smelt',
  'Sequence',
  'Stargaze',
  'Simulate',
  'Harmonize',
]
const rare = [
  'Amber',
  'Resin',
  'Flint',
  'Ochre',
  'Spice',
  'Coal',
  'Silicon',
  'Plasma',
  'Bitalite',
  'Stardust',
]
const beasts = [
  'Lynx',
  'Jackal',
  'Cave cat',
  'Sabertooth',
  'Jaguar',
  'Iron wolf',
  'Razorhound',
  'Void cat',
  'Drone',
  'Sun beast',
]
const houses = [
  'Camp',
  'Research hub',
  'Workshop',
  'Watchtower',
  'Lodge',
  'Harbor',
  'Kitchen',
  'Atelier',
  'Garden',
]
const prices = [
  [24, 12],
  [10, 4],
  [12, 6],
  [14, 8],
  [8, 2],
  [16, 6],
  [8, 4],
  [10, 3],
  [7, 1],
]
const tools = [
  {
    id: 'rock',
    name: 'Stone chisel',
    action: 'Quarry',
    discovery: 'wood',
    clue: 'Chop wood',
    cost: [0, 4],
    price: '4 wood',
  },
  {
    id: 'gem',
    name: 'Mineral sieve',
    action: 'Minerals',
    discovery: 'stone',
    clue: 'Quarry stone',
    cost: [0, 2, 2],
    price: '2 wood, 2 stone',
  },
  {
    id: 'hunt',
    name: 'Tracking kit',
    action: 'Hunt',
    discovery: 'fruit',
    clue: 'Pick berries',
    cost: [4, 4],
    price: '4 food, 4 wood',
  },
]
const available = (id) => S.age >= 2 || S.tools[id] || !tools.some((t) => t.id === id)
function canGather(u, id) {
  if (available(id)) return true
  const tool = tools.find((t) => t.id === id)
  panel = ''
  say(u, 'We need a ' + tool.name.toLowerCase() + ' from the research hub.')
  return false
}
const buildingCost = (k) => (k === 1 && S.age < 2 ? [10, 0] : prices[k])
const paths = ['Harvest', 'Craft', 'Valor', 'Voyage']
const discoveries = [
  'fruit',
  'cook',
  'farm',
  'wood',
  'stone',
  'art',
  'hunt',
  'train',
  'equip',
  'swim',
  'gift',
  'sail',
]
const clues = [
  'Pick berries',
  'Cook a meal',
  'Tend a garden',
  'Fell a tree',
  'Quarry stone',
  'Make art',
  'Hunt a beast',
  'Train a hero',
  'Craft gear',
  'Swim',
  'Use species gift',
  'Sail to a port',
]
const effects = [
  'Gather more food',
  'Improve meals',
  'Boost crops',
  'Cut more wood',
  'Extract more stone',
  'Faster work',
  'Thicker armor',
  'Hit harder',
  'Improve gear',
  'Travel faster',
  'Longer lives',
  'Cheaper voyages',
]
const tech = [
  'Seed memory|Warm mash|Soft loam|Split branches|Knapping|Pigments|Fur wraps|Pounce|Shell guards|Paddling|Earth dens|Reed rafts',
  'Fruit stores|Nectar|Grafting|Vine knots|Hammerstone|Beadwork|Hide capes|Ambush|Bark armor|Diving|Bough bridges|Outriggers',
  'Nut cracking|Embers|Furrows|Levers|Quarries|Carving|Leather|War cries|Cudgels|Breath control|Megaliths|Dugouts',
  'Granaries|Clay ovens|Irrigation|Joinery|Bronze|Frescoes|Weaving|Archery|Shields|Fishing nets|Runes|Square sails',
  'Orchards|Preserves|Crop rotation|Sawmills|Deep mines|Printing|Mail|Fencing|Steel|Tides|Cartography|Compass',
  'Canneries|Steam ovens|Tractors|Logging|Excavators|Assembly|Reinforcement|Drills|Machinery|Propellers|Railways|Steamships',
  'Cold storage|Induction|Hydroponics|Composites|Boring|Automation|Polymers|Tactics|Optics|Motors|Highways|Sonar',
  'Algae vats|Fusion|Biodomes|Bioprinting|Asteroid rigs|Holograms|Force fields|Zero G|Exosuits|Ion drives|Astrometry|Warp',
  'Replication|Heat sinks|Nanofarms|Synthwood|Molecular rigs|Neural art|Firewalls|Prediction|Drones|Phase shift|Neural mesh|Entanglement',
  'Light fruit|Solar kilns|Living worlds|Starweave|Core mining|Resonance|Soul wards|Foresight|Prisms|Lightstep|Ascension|Star gates',
].map((row) => row.split('|'))
const names = 'Pip Momo Nia Kito Tali Coco Milo Jun Iko Oona Zuri Rin Lua Kip Remi Bo Lio Aki'.split(' ')
const giftEffects = [
  'Find buried stone',
  'Shake fruit loose',
  'Stun nearby beasts',
  'Inspire the tribe',
  'Map a wide area',
  'Forge gear',
  'Restore health',
  'Plot a star route',
  'Speed up research',
  'Renew lifespans',
]
const key = 'wildOrigins2'
let S,
  selected = null,
  panel = '',
  place = -1,
  tip = '',
  bubble = null,
  toast = '',
  toastTime = 0,
  focus,
  flash = 0,
  particles = [],
  speed = 1,
  muted = false,
  ac
function tone(f = 440, t = 0.14, end = f * 1.2) {
  if (!ac || muted) return
  let o = ac.createOscillator(),
    g = ac.createGain()
  o.type = 'sine'
  o.frequency.value = f
  o.frequency.exponentialRampToValueAtTime(end, ac.currentTime + t)
  g.gain.setValueAtTime(0.062, ac.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t)
  o.connect(g).connect(ac.destination)
  o.start()
  o.stop(ac.currentTime + t)
}
function say(w, text, time = 6) {
  bubble = { w, text, time }
}
function notify(t) {
  toast = t
  toastTime = 3
}
function fx(p, color = '#ffef88', count = 14) {
  for (let i = 0; i < count; i++)
    particles.push({
      x: p.x,
      y: p.y - 24,
      vx: random() * 130 - 65,
      vy: -random() * 95,
      t: random() * 0.72 + 0.22,
      color,
    })
}
const camps = () => S.houses.filter((h) => !h.kind && h.done)
const built = (k) => S.houses.some((h) => h.kind === k && h.done)
const home = (u) => camps().find((h) => h.id === u.home) || camps()[0]
const population = () =>
  min(
    60,
    S.houses.reduce((a, h) => a + (h.done ? (h.kind === 0 ? 6 : h.kind === 4 ? 4 : 0) : 0), 0),
  )
const rank = (i) => S.skills.reduce((a, row) => a + Number(row[i]), 0)
const mastered = (age = S.age) => paths.filter((_, i) => S.skills[age][3 * i + 2]).length
const secured = () => S.ports.slice(S.age * 5, S.age * 5 + 5).filter(Boolean).length
const eligible = () => mastered() >= 2 && secured() === 5
const idle = () => S.people.filter((u) => !u.job)
const distance2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2
function nearest(list, p, limit = Infinity) {
  let best = null,
    bound = limit * limit
  for (const item of list) {
    const d = distance2(item, p)
    if (d < bound) {
      best = item
      bound = d
    }
  }
  return best
}
let fogVersion = 0
const newlyVisible = []
const lastReveal = new WeakMap()
function reveal(p, r = 390) {
  let x = round(p.x / 100),
    y = round(p.y / 100),
    d = r / 100
  const stamp = x * 200 + y
  if (r === 390) {
    if (lastReveal.get(p) === stamp) return
    lastReveal.set(p, stamp)
  }
  for (let i = -Math.ceil(d); i <= d; i++)
    for (let j = -Math.ceil(d); j <= d; j++)
      if (i * i + j * j <= d * d) {
        const k = (x + i) * 200 + y + j
        if (!S.fog[k]) {
          S.fog[k] = 1
          newlyVisible.push(k)
          fogVersion++
        }
      }
}
const visible = (p) => S.fog[round(p.x / 100) * 200 + round(p.y / 100)]
function born(h, x = h.x + 55, y = h.y + 75) {
  let u = {
    id: ++S.seq,
    name: names[(S.seq - 1) % names.length],
    age: S.age,
    x,
    y,
    home: h.id,
    hp: 100,
    life: 0,
    limit: 940 + random() * 240,
    gear: 0,
    hero: 0,
    kills: 0,
    job: null,
  }
  S.people.push(u)
  return u
}
function spawn(x, y, level, raid = false) {
  let hp = 36 + level * 22
  S.mobs.push({ x, y, hp, max: hp, id: ++S.seq, level, raid, cd: 1, ox: x, oy: y })
}
function fresh() {
  S = {
    age: 0,
    time: 0,
    seq: 0,
    people: [],
    houses: [{ id: 0, x: -42, y: -36, kind: 0, done: true, food: 44 }],
    wood: 22,
    stone: 0,
    tools: {},
    sleepers: dens.map(() => true),
    rare: 1,
    ships: 0,
    ports: Array(50).fill(false),
    skills: tech.map((row) => row.map(() => false)),
    seen: {},
    found: {},
    taken: {},
    fog: {},
    mobs: [],
    next: 185,
    started: false,
    log: [],
    over: '',
  }
  for (let [x, y] of [
    [-131, 64],
    [61, 87],
    [144, 7],
    [-182, -52],
  ])
    born(camps()[0], x, y)
  for (let p of ports) spawn(p.x + 117, p.y - 80, p.a + 1)
  reveal({ x: 0, y: 0 }, 880)
  say(S.people[0], 'I smell berries…', 15)
  selected = null
  panel = ''
  place = -1
  speed = 1
  flash = 0
  particles = []
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(S))
  } catch {
    notify('Browser storage unavailable')
  }
}
try {
  S = JSON.parse(localStorage.getItem(key))
} catch {}
if (!S) fresh()
else if (!S.started) say(S.people[0], 'I smell berries…', 15)
// Preserve existing unlocks for campaigns already under way.
if (!S.tools) {
  const used = (type) => !!S.seen[type] || S.people.some((u) => u.job?.type === type)
  S.tools = { rock: used('stone') || S.skills[0][4], gem: used('gem'), hunt: used('hunt') || S.skills[0][6] }
  if (!S.started) S.stone = 0
}
if (!S.sleepers) {
  S.sleepers = dens.map((d) => !!S.mobs.find((m) => m.ox === d.x && m.oy === (d.oldY ?? d.y) && !m.raid))
  S.mobs = S.mobs.filter((m) => m.raid || !dens.some((d) => m.ox === d.x && m.oy === (d.oldY ?? d.y)))
}
window.addEventListener('pagehide', save)
function logEvent(text) {
  S.log.unshift('Day ' + (1 + floor(S.time / 120)) + '   ' + text)
  S.log.length = min(14, S.log.length)
}
function spend(h, food = 0, wood = 0, stone = 0, crystal = 0) {
  let msg =
    h.food < food
      ? food + ' food at camp'
      : S.wood < wood
        ? wood + ' wood'
        : S.stone < stone
          ? stone + ' stone'
          : S.rare < crystal
            ? crystal + ' ' + rare[S.age]
            : ''
  if (msg) {
    notify('Need ' + msg)
    return false
  }
  h.food -= food
  S.wood -= wood
  S.stone -= stone
  S.rare -= crystal
  return true
}
const gathering = (j) => j?.node != null || j?.retryAt != null
const canRedirect = (j) => !j || gathering(j) || ['guard', 'move'].includes(j.type)
function work(u, type, p, seconds, extra = {}, cost = []) {
  if (!u) {
    notify('No idle workers')
    return
  }
  if (!canRedirect(u.job)) {
    notify(u.name + ' is busy')
    return
  }
  if (!spend(home(u), ...cost)) return
  u.job = { type, x: p.x, y: p.y, time: 0, duration: seconds, ...extra }
  S.started = true
  panel = ''
  place = -1
  selected = u
  bubble = null
  tone()
}
const harvestTypes = { palm: 'wood', tree: 'wood', berry: 'fruit', rock: 'stone', gem: 'gem' }
function gather(u, p) {
  if (!p || S.taken[p.id]) return notify('Explore to find more')
  if (!canGather(u, p.type)) return
  if (S.people.some((w) => w.job?.node === p.id)) return notify('Already being gathered')
  work(u, harvestTypes[p.type], p, p.type === 'berry' ? 4 : 7, { node: p.id, origin: p.id })
}

function nextResource(u, type, origin) {
  const reserved = new Set(S.people.map((w) => w.job?.node))
  let closest = null,
    best = Infinity
  for (const p of resources) {
    if (harvestTypes[p.type] !== type || S.taken[p.id] || reserved.has(p.id) || !visible(p)) continue
    if (origin && distance2(origin, p) > 360 ** 2) continue
    const d = distance2(u, p)
    if (d < best) {
      best = d
      closest = p
    }
  }
  return closest
}
function autoGather(u, t) {
  gather(u, nextResource(u, harvestTypes[t]))
}

// Keep the original patch fixed so a chain of nearby trees can't lead across the map.
// Automatic orders must not change the player's selection or close another menu.
function continueGathering(u, j) {
  const origin = j.origin ?? j.node
  const p = nextResource(u, j.type, resources[origin])
  u.job = p
    ? { type: j.type, origin, node: p.id, x: p.x, y: p.y, time: 0, duration: j.type === 'fruit' ? 4 : 7 }
    : { type: j.type, origin, retryAt: S.time + 2 }
}
function construct(u, x, y, k) {
  if (
    land(x, y) < 28 ||
    atDen({ x, y }) ||
    S.houses.some((h) => dist(h, { x, y }) < 139) ||
    resources.some((p) => !S.taken[p.id] && dist(p, { x, y }) < 60) ||
    !visible({ x, y })
  )
    return notify('Choose open, explored land')
  let h = { id: ++S.seq, x, y, kind: k, food: 0, progress: 0 }
  work(u, 'build', h, 10 + (k % 4), { house: h.id }, [0, ...buildingCost(k)])
  if (u.job?.house === h.id) S.houses.push(h)
}
function facility(u, k, type, dur, cost = [], extra = {}) {
  let p = nearest(
    S.houses.filter((h) => h.done && h.kind === k),
    u,
  )
  if (!p) return say(u, 'We could use a ' + houses[k].toLowerCase() + '.')
  work(u, type, { x: p.x + 43, y: p.y + 38 }, dur, extra, cost)
}
const fare = () => max(3, 8 - floor(rank(11) / 2))
function voyage(u, i, mate) {
  if (!S.ships) return notify('Build a vessel first')
  let index = 5 * S.age + i,
    p = ports[index]
  if (S.ports[index] || S.people.some((w) => w.job?.port === index)) return
  work(u, 'sail', p, 9, { port: index, mate: mate?.id }, [fare() * (mate ? 2 : 1)])
  if (u.job?.port === index) {
    S.ships--
    if (mate) mate.job = { type: 'escort', leader: u.id, duration: 0, time: 0 }
  }
}
function discover(u, type) {
  if (S.seen[type]) return
  S.seen[type] = 1
  if (discoveries.includes(type))
    say(u, built(1) ? 'I have a research idea!' : 'We could study this at a research hub.')
}
function gift(u) {
  let h = home(u)
  switch (u.age) {
    case 0:
      if (available('rock')) S.stone += 4
      else h.food += 6
      break
    case 1:
      h.food += 12
      break
    case 2:
      for (let m of S.mobs)
        if (dist(u, m) < 420) {
          m.cd = 7
          m.hp -= 32
          fx(m)
        }
      break
    case 3:
      for (let w of S.people) if (w.job) w.job.time += 3
      break
    case 4:
      reveal(u, 1650)
      break
    case 5:
      u.gear = 1
      break
    case 6:
      for (let w of S.people) w.hp = 100
      break
    case 7:
      for (let p of ports.slice(35, 40)) reveal(p, 430)
      break
    case 8:
      for (let w of S.people) if (w.job?.type === 'research') w.job.time += 10
      break
    case 9:
      for (let w of S.people) w.life = max(0, w.life - 18)
      break
  }
  S.rare += 2
  say(u, (u.age === 0 && !available('rock') ? 'Dig for roots' : giftEffects[u.age]) + '  +2 ' + rare[S.age])
}
function finish(u, j) {
  let h = home(u),
    a = S.age
  u.job = null
  fx(u)
  tone(540, 0.28, 970)
  if (j.node != null) S.taken[j.node] = S.time + 95
  discover(u, j.type)
  switch (j.type) {
    case 'fruit':
      h.food += 14 + rank(0) * 3
      break
    case 'wood':
      S.wood += 12 + rank(3) * 3
      fx(u, '#99532b', 28)
      break
    case 'stone':
      S.stone += 9 + rank(4) * 2
      break
    case 'gem':
      S.rare += 4
      break
    case 'gift':
      gift(u)
      break
    case 'cache':
      S.found[j.chest] = true
      S.wood += 8
      h.food += 10
      S.rare += 3
      logEvent(u.name + ' found a cache')
      say(u, 'Supplies and ' + rare[a] + '!')
      break
    case 'art':
      S.rare += 3
      S.people.forEach((w) => (w.hp = min(100, w.hp + 9)))
      break
    case 'cook':
      h.food += 13 + 4 * rank(1)
      break
    case 'farm':
      h.food += 18 + rank(2) * 5
      break
    case 'swim':
      h.food += 6 + (j.catch ? 12 : 0)
      break
    case 'build': {
      let b = S.houses.find((b) => b.id === j.house)
      b.done = true
      if (!b.kind) {
        u.home = b.id
        b.food = 16
        reveal(b, 650)
      }
      say(u, houses[b.kind] + ' is ready.')
      break
    }
    case 'train':
      u.hero = 1
      u.hp = 100
      break
    case 'equip':
      u.gear = 1
      break
    case 'birth':
      born(h, h.x + random() * 140 - 70, h.y + 82 + random() * 28)
      break
    case 'ship':
      S.ships++
      break
    case 'sail':
      S.ports[j.port] = true
      S.rare += 3
      S.ships++
      reveal(u, 560)
      logEvent(u.name + ' secured ' + portName(j.port))
      say(u, eligible() ? 'Our camp is ready to evolve!' : 'The port is ours.')
      u.job = { type: 'return', x: h.x + 50, y: h.y + 55, time: 0, duration: 0 }
      break
    case 'tool': {
      S.tools[j.tool] = true
      const tool = tools.find((t) => t.id === j.tool)
      logEvent('Learned ' + tool.name)
      say(u, tool.action + ' is ready in Gather.')
      break
    }
    case 'research':
      S.skills[j.era][j.tech] = true
      logEvent('Learned ' + tech[j.era][j.tech])
      say(u, eligible() ? 'Our camp is ready to evolve!' : tech[j.era][j.tech] + '!')
      break
    case 'evolve':
      if (a === 9) {
        S.over = 'The galaxy is yours'
        break
      }
      S.age++
      S.seen = {}
      S.rare = 2
      if (S.age === 7) S.ships = 0
      let child = born(h)
      flash = 4
      focus = child
      camera.x = child.x
      camera.y = child.y
      logEvent(ages[S.age] + ' have arrived')
      selected = child
      panel = ''
      tone(240, 2, 1500)
      break
  }
  if (j.node != null) continueGathering(u, j)
}
function portName(n) {
  return (
    ['Coral', 'Mist', 'Jade', 'Pearl', 'Sun'][n % 5] +
    ' ' +
    ['Bay', 'Key', 'Inlet', 'Cove', 'Point', 'Reach', 'Sound', 'Nebula', 'Cluster', 'Spire'][floor(n / 5)]
  )
}
function move(u, p, d) {
  let l = dist(u, p) || 1
  u.flip = p.x < u.x
  u.x += (p.x - u.x) * min(1, d / l)
  u.y += (p.y - u.y) * min(1, d / l)
  u.walk = true
}
function partner(u) {
  return u.job?.mate ? S.people.find((w) => w.id === u.job.mate && w.hp > 0 && dist(u, w) < 95) : null
}
function attack(u, m) {
  let ally = partner(u)
  if (ally) {
    ally.strike = 0.38
    m.hp -= 8 + ally.age * 2 + ally.hero * 6 + ally.gear * 5
  }
  u.strike = 0.38
  u.flip = m.x < u.x
  m.hp -= 10 + u.age * 4 + u.hero * 12 + min(10, u.kills) + u.gear * (9 + rank(8) * 2) + rank(7) * 3
  fx(m, '#ffe48c', 5)
  tone(180, 0.17, 48)
  if (m.hp <= 0) {
    u.kills++
    u.hp = min(100, u.hp + 16)
    home(u).food += 12
    discover(u, 'hunt')
    if (u.job?.type === 'hunt') u.job = null
    fx(m, '#ff9131')
  }
}
function hunt(u, target) {
  if (!canGather(u, 'hunt')) return
  const den = dens.indexOf(target)
  if (den >= 0) work(u, 'hunt', target, 0, { lair: den })
  else work(u, 'hunt', target, 0, { enemy: target.id })
}
function wakeDens() {
  for (const [i, d] of dens.entries()) {
    if (!S.sleepers[i] || !nearest(S.people, d, 140)) continue
    S.sleepers[i] = false
    spawn(d.x, d.y + 13, d.level)
    const m = S.mobs.at(-1)
    m.lair = i
    fx(m, '#f5ce87', 8)
    for (const u of S.people) if (u.job?.type === 'hunt' && u.job.lair === i) u.job.enemy = m.id
  }
}
function tick(dt) {
  if (!S.started) return
  S.time += dt
  for (let n in S.taken)
    if (S.taken[n] <= S.time && !S.houses.some((b) => dist(b, resources[n]) < 85)) delete S.taken[n]
  if (S.started && floor(S.time / 97) !== floor((S.time - dt) / 97)) {
    let h = camps()[floor(random() * camps().length)]
    if (!available('gem') || random() < 0.5) {
      S.rain = S.time + 18
      h.food += built(8) ? 30 : 6
      logEvent('Rain brought a harvest')
      say(nearest(S.people, h), 'Rain on the crops!')
    } else {
      let p = nearest(
        resources.filter((o) => o.type === 'gem'),
        h,
      )
      reveal(p, 340)
      delete S.taken[p.id]
      logEvent('A crystal vein appeared')
      say(nearest(S.people, h), 'I spotted a crystal vein!')
    }
  }
  if (S.started && S.time > S.next) {
    let h = camps()[floor(random() * camps().length)],
      t = random() * TAU
    const source = S.age < 2 && dist(h, camps()[0]) < 600 ? dens[floor(random() * dens.length)] : null
    const pack = 2 + floor(S.age / 2 + random() * 2)
    for (let i = 0; i < pack; i++) {
      if (source) spawn(source.x + i * 14, source.y + 20, S.age, true)
      else spawn(h.x + cos(t + i * 0.13) * 740, h.y + sin(t + i * 0.13) * 740, S.age, true)
    }
    S.next = S.time + 145 + random() * 104
    logEvent('A pack is approaching')
    say(nearest(S.people, h), 'I hear a pack approaching!', 10)
    tone(330, 1, 80)
  }
  if (floor(S.time / 25) !== floor((S.time - dt) / 25) && S.started) {
    let h = camps()
    if (S.skills[5][10] || S.skills[6][10]) {
      S.transit = S.time
      let food = h.reduce((n, o) => n + o.food, 0)
      h.forEach((o, i) => (o.food = floor(food / h.length) + (i < food % h.length ? 1 : 0)))
    }
    for (let u of S.people) {
      let b = home(u)
      if (b.food) {
        b.food--
        u.hp = min(100, u.hp + 6)
      } else {
        u.hp -= 15
        say(u, 'Our camp is out of food!')
      }
    }
  }
  wakeDens()
  for (let b of S.houses)
    if (b.done && b.kind === 3) {
      b.cd = (b.cd || 0) - dt
      let m = nearest(
        S.mobs.filter((m) => m.hp > 0),
        b,
      )
      if (m && dist(b, m) < 265 && b.cd < 0) {
        b.cd = 1.6
        m.hp -= 14 + S.age * 3
        fx(m, '#ff6755', 6)
        b.target = { x: m.x, y: m.y }
      }
    }
  const guards = S.people.filter((u) => u.job?.type === 'guard')
  for (let m of S.mobs) {
    m.walk = false
    m.strike = max(0, (m.strike || 0) - dt)
    if (m.hp <= 0) continue
    let u = nearest(guards, m, 192) || nearest(S.people, m)
    if (u?.job?.type === 'escort') u = S.people.find((w) => w.id === u.job.leader) || u
    if (!u) continue
    let d = dist(u, m)
    if (d < 55) {
      m.cd -= dt
      if (m.cd <= 0) {
        if (m.turn) {
          attack(u, m)
        } else {
          m.strike = 0.38
          let loss = max(3, 9 + m.level * 5 - rank(6) * 1.4 - u.hero * 3 - u.gear * 2 - u.age * 2)
          let ally = partner(u)
          if (ally) ally.hp -= loss * 0.45
          u.hp -= loss * (ally ? 0.55 : 1)
          fx(u, '#ff7547', 6)
          tone(110, 0.22, 40)
        }
        m.turn = !m.turn
        m.cd = 0.76
      }
    } else if (m.lair != null && (d > 175 || distance2(m, dens[m.lair]) > 215 ** 2)) {
      const den = dens[m.lair]
      if (dist(m, den) > 12) move(m, den, dt * 52)
      else if (!nearest(S.people, den, 175)) {
        S.sleepers[m.lair] = true
        m.hp = 0
      }
    } else if (d < 175 || m.raid) move(m, u, dt * (34 + m.level * 2))
    else if (visible(m))
      move(m, { x: m.ox + sin(S.time * 0.32 + m.id) * 50, y: m.oy + cos(S.time * 0.19) * 29 }, dt * 14)
  }
  S.mobs = S.mobs.filter((m) => m.hp > 0)
  for (let u of S.people) {
    let j = u.job
    u.walk = false
    u.strike = max(0, (u.strike || 0) - dt)
    if (S.started) u.life += dt
    if (u.life >= u.limit + rank(10) * 70 || u.hp <= 0) {
      u.dead = true
      logEvent(u.name + (u.hp <= 0 ? ' fell' : ' died of old age'))
      fx(u, '#fff')
      if (j?.type === 'sail') {
        let mate = S.people.find((w) => w.id === j.mate && w.hp > 0)
        if (mate) mate.job = { ...j, mate: null }
        else logEvent('Vessel lost near ' + portName(j.port))
      }
      S.houses = S.houses.filter((b) => b.id !== j?.house)
      if (selected === u) {
        selected = null
        panel = ''
        place = -1
      }
      continue
    }
    reveal(u)
    if (!j) {
      // Nudge idle members apart so a returning crew can be selected individually.
      for (let v of S.people)
        if (v !== u && distance2(u, v) < 44 * 44) {
          let a = dist(u, v) < 0.1 ? u.id * 2.4 : Math.atan2(u.y - v.y, u.x - v.x)
          u.x += cos(a) * dt * 19
          u.y += sin(a) * dt * 19
        }
      continue
    }
    if (j.retryAt != null) {
      if (S.time >= j.retryAt) continueGathering(u, j)
      continue
    }
    if (j.type === 'escort') {
      let leader = S.people.find((w) => w.id === j.leader && !w.dead)
      if (leader?.job?.type === 'sail') {
        let dest = { x: leader.x + 37, y: leader.y + 5 }
        if (dist(dest, u) > 6) move(u, dest, dt * 560)
      } else u.job = { type: 'return', x: home(u).x + 66, y: home(u).y + 54, time: 0, duration: 0 }
      continue
    }
    if (nearest(S.mobs, u, 55)) continue
    if (j.type === 'hunt' && j.enemy == null && j.lair != null && S.sleepers[j.lair]) {
      move(u, dens[j.lair], dt * 95)
      continue
    }
    if (j.type === 'hunt' || j.type === 'guard') {
      let target =
        j.type === 'hunt'
          ? S.mobs.find((m) => m.id === j.enemy)
          : S.mobs.find((m) => distance2(m, j) < 230 * 230)
      if (target) {
        move(u, target, dt * 95)
        continue
      }
      if (j.type === 'hunt') {
        u.job = null
        continue
      }
    }
    let speed = (68 + rank(9) * 11 + u.age * 4) * (j.type === 'sail' || j.type === 'return' ? 2.5 : 1)
    if (dist(j, u) > (j.node != null || j.type === 'build' ? 39 : 5)) {
      move(u, j, dt * speed)
      continue
    }
    if (j.type === 'guard') continue
    if (j.type === 'move' || j.type === 'return') {
      u.job = null
      continue
    }
    j.time += dt * (1 + rank(5) * 0.12)
    if (j.house) S.houses.find((b) => b.id === j.house).progress = j.time / j.duration
    if (j.time >= j.duration) finish(u, j)
  }
  S.people = S.people.filter((u) => !u.dead)
  if (floor((S.time - dt) / 38) !== floor(S.time / 38) && !bubble && S.people.length && S.started) {
    let w = idle()[0]
    if (w) {
      if (w.life > w.limit * 0.8) say(w, 'The young ones will carry on.')
      else if (!built(1)) say(w, 'Where can we study our finds?')
      else if (!built(5)) say(w, 'I wonder what lies across the sea.')
      else if (!built(3)) say(w, 'A tower would keep the pack away.')
      else if (eligible()) say(w, 'Our camp is ready to evolve!')
      else if (!S.seen.gift) say(w, 'The young have a new skill.')
    }
  }
  if (!S.people.length) S.over = 'Your tribe has fallen'
}

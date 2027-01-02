/* Candy Circuit: drawing, touch, and menus. Everything on screen is drawn by this file. The rules are in core.js. */
'use strict'
{
  const { SIDE, PIC, EDGE, LAP, SPEED, BELT } = Core
  const $ = id => document.getElementById(id), view = $('view'), cx = view.getContext('2d')
  const TAU = Math.PI * 2, FONT = '"Lilita One","Arial Rounded MT Bold",sans-serif'
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches

  // ---- looks ----
  const LOOKS = {
    classic: { sky: '#f2609a', sky2: '#f67fb0', counter: '#fff2dc', drip: '#fffaf0', rail: ['#fff', '#ee2f4d'], belt: '#ffd3e2', dots: '#f59abd', pit: '#3b1733', pit2: '#4a2041', cup: '#f3d3a4', cup2: '#e3b67c',
      r: '#f0344f', o: '#ff8412', y: '#ffd02a', g: '#35b548', t: '#17c3c5', b: '#3478ff', p: '#9a4df0', k: '#ff8cc0', w: '#fff4e0', n: '#b06a3a', d: '#66719a' },
    sherbet: { sky: '#ff8a5c', sky2: '#ffa574', counter: '#e4fbf3', drip: '#f7fffc', rail: ['#fff', '#12a5a0'], belt: '#c9f3ea', dots: '#7ad4c6', pit: '#123f4d', pit2: '#1a5060', cup: '#ffc9a8', cup2: '#f59d70',
      r: '#ff4f5e', o: '#ff9a3c', y: '#ffe04a', g: '#5bd06a', t: '#3fd8d0', b: '#4f9bff', p: '#b273ff', k: '#ffa3d1', w: '#fffaf0', n: '#c98250', d: '#8193b8' }
  }
  const NAMES = { r: 'Red', o: 'Orange', y: 'Yellow', g: 'Green', t: 'Teal', b: 'Blue', p: 'Purple', k: 'Pink', w: 'Cream', n: 'Caramel', d: 'Slate' }
  const MARKS = { r: '♥', o: '◆', y: '★', g: '♣', t: '≈', b: '●', p: '▲', k: '✿', w: '+', n: '■', d: '✕' }
  const opts = Object.assign({ sound: true, music: true, marks: false, look: 'classic', pops: 'classic' }, Link.read('candy-circuit.options', {}))
  let look = LOOKS.classic
  const { mix, lite, dark } = Art
  function applyOptions() {
    if (Link.on) { // bought looks and sounds only work for the player who owns them
      if (!Link.owns('skin.sherbet')) opts.look = 'classic'
      if (!Link.owns('sound.velvet')) opts.pops = 'classic'
    }
    const skin = Link.on && opts.look === 'sherbet' ? 'sherbet' : 'classic'
    Sfx.set.sound = opts.sound; Sfx.set.music = opts.music; Sfx.set.velvet = Link.on && opts.pops === 'velvet'
    if (look !== LOOKS[skin]) look = LOOKS[skin]
    const root = document.documentElement.style
    root.setProperty('--pink', look.sky)
    sprites.clear(); backdrop = null; paintSky()
  }
  const saveOptions = () => { Link.store('candy-circuit.options', opts); applyOptions() }

  // ---- screen ----
  const SUNSET = { name: '', sky: '#ff7a59', top: '#ffe0b0', hill: ['#ffb38a', '#4fd0c0', '#1ba79f'], path: '#fff', a: '#ff5d8f', b: '#ffe04a', c: '#b273ff' }
  let realm = Art.WORLDS[0]
  const paintSky = () => { const w = look === LOOKS.sherbet ? SUNSET : Art.world(level); if (w !== realm) { realm = w; backdrop = null } }
  const BX = 76 // left edge of the belt's centre line
  let scale = 1, ratio = 1, offX = 0, H = 1180, BY = 0, seatY = 0, lineY = 0, rowGap = 88, backdrop = null
  const sprites = new Map()
  function resize() {
    const w = innerWidth, h = innerHeight
    ratio = Math.min(devicePixelRatio || 1, 2.5)
    scale = Math.min(w / 720, h / 1180); H = h / scale; offX = (w / scale - 720) / 2
    view.width = w * ratio; view.height = h * ratio
    const spare = Math.min(H - 1180, 420)
    BY = 108 + 36 + spare * .2; seatY = BY + 604 + 62 + spare * .1; lineY = seatY + 112 + spare * .12; rowGap = 88 + spare * .05
    const ui = $('ui').style
    ui.transform = `translateX(${offX * scale}px) scale(${scale})`; ui.height = H + 'px'
    for (const b of ['bRestart', 'bShuffle']) $(b).style.top = lineY + rowGap * 1.35 + 'px'
    for (const b of ['bBomb', 'bSeat']) $(b).style.top = lineY + rowGap * 1.35 - 112 + 'px'
    document.documentElement.style.setProperty('--s', scale); Home.resize(w / scale, scale * ratio); poster()
    const zoom = Math.min(w / 700, h / 940, 1.150)
    $('card').style.setProperty('--zoom', zoom); $('card').style.setProperty('--cardMax', (h - 100 * zoom) * .96 / zoom + 'px')
    sprites.clear(); backdrop = null
  }
  /** Draws something once at screen sharpness and keeps it. */
  function sprite(key, w, h, draw) {
    let s = sprites.get(key)
    if (!s) {
      s = document.createElement('canvas'); const k = scale * ratio
      s.width = Math.ceil(w * k); s.height = Math.ceil(h * k); s.w = s.width / k; s.h = s.height / k
      const c = s.getContext('2d'); c.scale(k, k); c.lineJoin = c.lineCap = 'round'; draw(c); sprites.set(key, s)
    }
    return s
  }
  const { box, dot } = Art

  /** Belt distance to a point, with rounded corners. nx, ny points at the picture. */
  const ROUND = 58, WAY = [[0, SIDE, 1, 0, 0, -1], [SIDE, SIDE, 0, -1, -1, 0], [SIDE, 0, -1, 0, 0, 1], [0, 0, 0, 1, 1, 0]]
  function track(s) {
    s = Math.max(0, Math.min(LAP - .01, s))
    const side = s / SIDE | 0, [ox, oy, dx, dy, nx, ny] = WAY[side]
    let t = s - side * SIDE, along = t, into = 0
    const turn = t < ROUND ? (1 - t / ROUND) * -TAU / 8 : t > SIDE - ROUND ? (t - SIDE + ROUND) / ROUND * TAU / 8 : 0
    if (turn) { along = (turn < 0 ? ROUND : SIDE - ROUND) + ROUND * Math.sin(turn); into = ROUND * (1 - Math.cos(turn)) }
    return { x: BX + ox + dx * along + nx * into, y: BY + oy + dy * along + ny * into, nx, ny }
  }

  // ---- drawings ----
  function drawBlock(c, k, colour, frost) {
    const base = look[colour], h = k * .2, gum = look === LOOKS.sherbet, r = gum ? k * .44 : k * .2, g = k * .03
    c.fillStyle = dark(base, .42); box(c, g, g + h, k - g * 2, k - g * 2, r); c.fill()
    c.fillStyle = base; box(c, g, g, k - g * 2, k - g * 2, r); c.fill()
    c.fillStyle = lite(base, .28); box(c, g + k * .1, g + k * .08, k * .8 - g * 2, k * .68, r * .8); c.fill()
    c.fillStyle = mix(base, lite(base, .28), .35); box(c, g + k * .13, g + k * .19, k * .74 - g * 2, k * .6, r * .7); c.fill()
    c.fillStyle = '#ffffffb0'; if (gum) dot(c, k * .36, k * .28, k * .12, k * .07, -.5); else { box(c, k * .18, k * .15, k * .26, k * .1, k * .05); c.fill() }
    if (opts.marks && !frost) { c.fillStyle = dark(base, .6); c.font = `900 ${k * .58}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(MARKS[colour], k / 2, k * .55) }
    if (frost) {
      c.fillStyle = '#dff6ffb8'; box(c, 0, 0, k, k + h, k * .2); c.fill()
      c.strokeStyle = '#fff'; c.lineWidth = k * .09; box(c, k * .05, k * .05, k * .9, k * .9 + h, k * .18); c.stroke()
      c.lineWidth = k * .07; c.beginPath(); for (const [x1, y1, x2, y2] of [[.5, .25, .5, .8], [.26, .38, .74, .67], [.74, .38, .26, .67]]) { c.moveTo(x1 * k, y1 * k); c.lineTo(x2 * k, y2 * k) } c.stroke()
    }
  }
  const block = (colour, frost, k) => sprite('b' + colour + frost + k, k, k * 1.25, c => drawBlock(c, k, colour, frost))

  /** The bonbon: a wrapped sweet with two twisted ends. Eyes and number are added live. */
  function drawBonbon(c, base, foil) {
    c.translate(60, 52)
    for (const f of [-1, 1]) {
      c.save(); c.scale(f, 1)
      c.fillStyle = dark(base, .4); c.beginPath(); c.moveTo(24, 6); c.lineTo(53, -16); c.quadraticCurveTo(47, -3, 55, 6); c.quadraticCurveTo(48, 14, 53, 29); c.closePath(); c.fill()
      c.fillStyle = lite(base, .3); c.beginPath(); c.moveTo(24, 1); c.lineTo(52, -20); c.quadraticCurveTo(46, -8, 54, 1); c.quadraticCurveTo(47, 9, 52, 24); c.closePath(); c.fill()
      c.strokeStyle = base; c.lineWidth = 3; for (const y of [-9, 1, 11]) { c.beginPath(); c.moveTo(30, 1 + y * .2); c.lineTo(46, y); c.stroke() }
      c.restore()
    }
    c.fillStyle = dark(base, .5); dot(c, -14, 37, 10, 6); dot(c, 14, 37, 10, 6)
    c.fillStyle = dark(base, .42); box(c, -36, -32, 72, 72, 31); c.fill()
    const g = c.createLinearGradient(0, -38, 0, 34); g.addColorStop(0, lite(base, .38)); g.addColorStop(.5, base); g.addColorStop(1, dark(base, .1))
    c.fillStyle = g; box(c, -36, -38, 72, 71, 31); c.fill()
    c.save(); box(c, -36, -38, 72, 71, 31); c.clip()
    c.strokeStyle = foil ? '#ffffff66' : '#ffffff30'; c.lineWidth = 8; for (const x of foil ? [-44, -22, 0, 22, 44] : [-40, 40]) { c.beginPath(); c.moveTo(x - 14, 40); c.lineTo(x + 14, -44); c.stroke() }
    c.restore()
    c.fillStyle = '#ffffffc0'; dot(c, -19, -25, 9, 5, -.6); dot(c, -29, -13, 3, 4, .3)
  }
  function drawBackdrop() {
    const W = innerWidth / scale, c0 = document.createElement('canvas'), k = scale * ratio
    c0.width = view.width; c0.height = view.height
    const c = c0.getContext('2d'); c.scale(k, k); c.lineCap = c.lineJoin = 'round'
    const rand = Core.random(7), edge = BY + 640
    Art.scene(c, W, edge + 20, realm, 11)
    c.fillStyle = '#3a0f2e30'; c.fillRect(0, 0, W, 104)
    // The counter, with icing running over its edge.
    const icing = (dy, colour) => {
      c.fillStyle = colour; c.beginPath(); c.moveTo(0, edge + dy - 1); c.lineTo(W, edge + dy - 1); c.lineTo(W, H + 90); c.lineTo(0, H + 90); c.fill()
      const mid = W / 2; for (let i = -Math.ceil(mid / 46); i < mid / 46; i++) { const x = mid + i * 46; c.beginPath(); c.arc(x + 23, edge + dy, 25, Math.PI, 0); c.fill() }
    }
    icing(0, dark(realm.hill[2], .4)); icing(8, look.counter)
    for (let i = 0; i < W * H / 15000; i++) { // sprinkles
      const x = rand() * W, y = edge + 30 + rand() * (H - edge), a = rand() * TAU
      c.strokeStyle = [look.r, look.t, look.y, look.p, look.o][i % 5] + '55'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 15, y + Math.sin(a) * 15); c.stroke()
    }
    // Belt and picture tray.
    c.translate(offX, 0)
    c.fillStyle = '#3a0f2e40'; box(c, BX - 40, BY - 26, SIDE + 80, SIDE + 82, ROUND + 40); c.fill()
    const ring = (w, colour, dash, dy = 0) => { c.strokeStyle = colour; c.lineWidth = w; c.lineCap = 'butt'; c.setLineDash(dash || []); box(c, BX, BY + dy, SIDE, SIDE, ROUND); c.stroke(); c.setLineDash([]) }
    c.fillStyle = look.pit; box(c, BX, BY, SIDE, SIDE, ROUND); c.fill()
    c.fillStyle = look.pit2; for (let y = 0; y < 14; y++) for (let x = 0; x < 14; x++) if ((x + y) % 2) { box(c, BX + EDGE + x * PIC / 14 + 2, BY + EDGE + y * PIC / 14 + 2, PIC / 14 - 4, PIC / 14 - 4, 7); c.fill() }
    ring(88, dark(look.rail[1], .6), 0, 9); ring(88, dark(look.rail[1], .45)); ring(78, look.rail[0]); const n = Math.round((SIDE * 4 - ROUND * 1.72) / 38), d = (SIDE * 4 - ROUND * 1.717) / n
    ring(78, look.rail[1], [d / 2, d / 2]); ring(56, dark(look.belt, .4)); ring(50, look.belt)
    c.strokeStyle = '#ffffffa0'; c.lineWidth = 7; box(c, BX - 19, BY - 19, SIDE + 38, SIDE + 38, ROUND + 19); c.stroke()
    c.strokeStyle = '#ffffff70'; c.lineWidth = 4; box(c, BX - 38, BY - 38, SIDE + 76, SIDE + 76, ROUND + 38); c.stroke()
    c.strokeStyle = '#3a0f2e55'; c.lineWidth = 9; box(c, BX + EDGE - 7, BY + EDGE - 7, PIC + 14, PIC + 14, 16); c.stroke()
    return c0
  }

  // ---- play state ----
  let game, level = 1, mode = 'boot', screen = 'title', streak = 0, words = [], cheer = 0, held = false, clock = 0
  let seen = [], frost = [], actors = new Map(), ghosts = [], shots = [], bits = [], rings = [], blasts = [], shake = 0, k = 20, px = 0, py = 0
  let started = false, hover = null, flow = 0, reveal = 0, tips = Link.read('candy-circuit.tips', {})
  const paused = () => held || screen !== 'play' || !$('veil').hidden

  function begin(n) {
    Link.leave()
    level = n; flow++; screen = 'play'; Home.hide(); $('ui').hidden = false; streak = 0; words = []; cheer = 0; paintSky()
    const lv = Levels.get(n)
    game = new Core.Game(lv); game.par = lv.par
    seen = game.cells.slice(); frost = game.ice.slice()
    k = PIC / Math.max(game.W, game.H); px = BX + EDGE + (PIC - game.W * k) / 2; py = BY + EDGE + (PIC - game.H * k) / 2 - k * .1
    actors.clear(); ghosts = []; shots = []; bits = []; rings = []; blasts = []; shake = 0; started = false; reveal = 0; mode = 'play'
    game.lanes.flat().forEach((b, i) => actors.set(b, { x: 360, y: H + 90 + i * 12, kick: 0, squash: 0, look: [0, 1] }))
    closeCard(); hud(); tipFor()
  }
  function hud() {
    if (!game) return
    $('lvl').textContent = 'Level ' + level
    $('bar').style.width = (1 - game.left / game.total) * 100 + '%'
    const n = Link.count(Link.SHUFFLE), ask = !n && Link.canAskShuffle()
    $('nShuffle').textContent = ask ? '+' : n
    $('bShuffle').setAttribute('aria-disabled', !(game.canShuffle && (n || ask)))
    $('bShuffle').setAttribute('aria-label', `Shuffle the queue, ${n} left`)
    for (const [btn, badge, item, can, from, name] of [['bSeat', 'nSeat', Link.SEAT, game.canAddSeat, 5, 'Extra seat'], ['bBomb', 'nBomb', Link.BOMB, game.state === 'play' && !game.finale, 10, 'Colour bomb']]) {
      const n = Link.count(item), sale = Link.shop && Link.item(item)
      $(btn).hidden = !n && Link.save.max < from // shown once the player has met it
      $(badge).textContent = !n && sale ? '+' : n
      $(btn).setAttribute('aria-disabled', !(can && (n || sale))); $(btn).setAttribute('aria-label', `${name}, ${n} left`)
    }
    $('bShop').hidden = !Link.shop
    const now = rating(); $('live').innerHTML = [1, 2, 3].map(i => Home.STAR.replace('<svg', `<svg class="${i <= now ? 'on' : ''}"`)).join('')
  }
  const rating = () => game.parks <= game.par + 1 ? 3 : game.parks <= game.par + 5 ? 2 : 1
  function homeHud() {
    const { save } = Link, next = save.max + 1
    $('nStars').textContent = Object.values(save.stars).reduce((a, b) => a + b, 0)
    $('bPurse').hidden = $('nShop').hidden = !Link.shop; $('bBoard').hidden = !Link.board
    $('nCoins').textContent = Number(Link.coins).toLocaleString('en'); $('bPurse').setAttribute('aria-label', `${Link.coins} VCoins. Open the shop`)
    $('bPlay').textContent = 'Play level ' + next
  }
  async function goHome(from) {
    Link.leave(); flow++; mode = 'home'; screen = 'home'; $('ui').hidden = true; hover = null; say(''); closeCard(); homeHud()
    if (await Home.show(Link.save, from) && from && $('veil').hidden) levelCard(Link.save.max + 1)
  }
  function levelCard(n) {
    const lv = Levels.get(n), won = n <= Link.save.max, chips = [`${lv.lanes.flat().length} bonbons`]
    const total = lv.cells.reduce((a, c, i) => a + (c ? 1 + lv.ice[i] : 0), 0)
    chips.push(`${total} pops`); if (lv.lanes.flat().some(b => b.hidden)) chips.push('Hidden colours'); if (lv.ice.some(Boolean)) chips.push('Frosted blocks')
    card(`<h2>Level ${n}</h2><div class="frame"></div>${won ? starRow(Link.save.stars[n] || 1) : ''}<p>${won ? Levels.name(n) : 'Clear the picture to win its sticker!'}</p><div class="chips">${n % 10 === 0 ? '<span class="hot">Hard level</span>' : ''}${chips.map(t => `<span>${t}</span>`).join('')}</div>`,
      [[won ? 'Play again' : 'Play', () => begin(n)]], c => c.querySelector('.frame').append(thumb(n, 210, !won)), closeCard)
  }
  const starRow = n => `<div class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => Home.STAR.replace('<svg', `<svg class="${i <= n ? 'on' : ''}"`)).join('')}</div>`
  const shout = text => words.push({ text, t: 0 })
  const say = (t, ms) => { $('tip').textContent = t; $('tip').hidden = !t; clearTimeout(say.t); if (t && ms) say.t = setTimeout(() => $('tip').hidden = true, ms) }
  function tipFor() {
    const once = (key, text) => { if (!tips[key]) { tips[key] = 1; Link.store('candy-circuit.tips', tips); say(text, 7000); return true } }
    say('')
    if (level === 1 && !tips.sit) say('Tap a bonbon. It rides the belt and pops blocks of its own colour.')
    else if (Link.count(Link.SEAT) && once('seat', 'New: Extra seat! Tap the chair before your seats fill up.')) { }
    else if (Link.count(Link.BOMB) && once('bomb', 'New: Colour bomb! It clears every block of one colour.')) { }
    else if (game.lanes.flat().some(b => b.hidden) && once('hidden', 'Silver bonbons show their colour when they reach the front.')) { }
    else if (game.ice.some(Boolean)) once('ice', 'Frosted blocks need two pops: one for the ice, one for the sweet.')
  }

  const laneX = i => { const n = game.lanes.length; return 360 + (i - (n - 1) / 2) * 112 }
  const seatX = i => { const n = game.seats.length, g = Math.min(116, 640 / n); return 360 + (i - (n - 1) / 2) * g }
  const cellAt = i => ({ x: px + (i % game.W + .5) * k, y: py + ((i / game.W | 0) + .5) * k })

  function send(from, i) {
    if (mode !== 'play' || paused()) return
    const b = from === 'lane' ? game.lanes[i]?.[0] : game.seats[i]
    if (!b) return
    if (!game.launch(from, i)) { // belt full
      const a = actors.get(b); a.no = .35; Sfx.no(); say('The belt holds five. Wait for a space.', 1600); return
    }
    Link.play(level)
    if (!started) { started = true; if (level === 1) say('') }
  }
  function burst(x, y, colour, n, speed) {
    if (calm) n = Math.ceil(n / 3)
    for (let i = 0; i < n && bits.length < 420; i++) { const a = Math.random() * TAU, v = speed * (.3 + Math.random() * .7); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * .4, r: 2.5 + Math.random() * 4.5, c: colour, t: .35 + Math.random() * .35, star: look === LOOKS.sherbet && i % 2 }) }
  }
  function confetti() {
    const cs = 'roygtbpk'
    for (let i = 0; i < (calm ? 20 : 130); i++) bits.push({ x: 360 + (Math.random() - .5) * 720, y: BY - 60 - Math.random() * 260, vx: (Math.random() - .5) * 160, vy: 60 + Math.random() * 190, r: 5 + Math.random() * 6, c: look[cs[i % 8]], t: 2.200 + Math.random(), flat: Math.random() * TAU })
  }
  function handle(e) {
    const a = e.b && actors.get(e.b)
    if (e.type === 'launch') { a.fly = { x: a.x, y: a.y, t: 0, len: Math.max(.24, -e.b.s / SPEED + .06) }; a.squash = 1; e.b.combo = 0; Sfx.launch() }
    else if (e.type === 'pop') {
      const p = track(e.b.s), to = cellAt(e.i)
      a.kick = 1; a.look = [p.nx, p.ny]
      shots.push({ x: p.x + p.nx * 30, y: p.y + p.ny * 30, tx: to.x, ty: to.y, t: 0, c: e.b.c, i: e.i, cracked: e.cracked, n: e.b.combo++ })
    }
    else if (e.type === 'done') { ghosts.push({ a, b: e.b, t: 0 }); actors.delete(e.b); Sfx.done(); cheer = 1.200; streak++; const w = { 3: 'Yum yum!', 6: 'Lip-smacking!', 10: 'Mouthwatering!', 15: 'Unstoppable!' }[streak]; if (w) shout(w) }
    else if (e.type === 'sit') {
      a.squash = 1; a.look = [0, 0]; streak = 0; Sfx.sit()
      if (level === 1 && !tips.sit) { tips.sit = 1; Link.store('candy-circuit.tips', tips); say('It had pops left, so it took a seat. Tap it to go again. Never let all five seats fill!', 7000) }
      if (!game.freeSeats && game.state === 'play') say('Seats are full! Send one back out.', 2200)
    }
    else if (e.type === 'seat') { shout('Extra seat!'); Sfx.sit() }
    else if (e.type === 'bomb') {
      Sfx.bomb(); shake = 1.300; shout('Kaboom!')
      const mid = e.cells.reduce((m, i) => { const p = cellAt(i); return { x: m.x + p.x / e.cells.length, y: m.y + p.y / e.cells.length } }, { x: 0, y: 0 })
      blasts = e.cells.map(i => { const p = cellAt(i); return { i, c: e.colour, x: p.x, y: p.y, wait: Math.hypot(p.x - mid.x, p.y - mid.y) / 620 } })
      for (const b of e.gone) { const a = actors.get(b); if (a && a.y < H) ghosts.push({ a, b, t: 0 }); actors.delete(b) }
    }
    else if (e.type === 'shuffle') { Sfx.shuffle(); for (const b of game.lanes.flat()) actors.get(b).squash = 1 }
    else if (e.type === 'finale') { shout('Candy storm!'); Sfx.finale() }
    else if (e.type === 'lost') lost()
    else if (e.type === 'won') won()
  }
  const wait = s => new Promise(r => setTimeout(r, s * 1000))

  async function won() {
    mode = 'won'; say('')
    const mine = flow, stars = rating(), first = level > Link.save.max, gift = first && level % 5 === 0, n = level
    Link.win(level, stars)
    await wait(blasts.length ? 1 : .35); if (mine !== flow) return
    Sfx.win(); confetti(); reveal = .001; cheer = 9; shout('Complete!') // the finished picture comes back as a sticker
    await wait(calm ? .6 : 1.700); if (mine !== flow) return
    confetti()
    card(`<h2>${Levels.name(level)}</h2>${starRow(stars)}<div class="duo"><canvas class="ava" data-mood="happy" aria-hidden="true"></canvas></div><p>${gift ? 'New sticker, and a free shuffle!' : first ? 'New sticker for your album!' : stars < 3 ? 'Use the seats less to earn more stars.' : 'Perfect round!'}</p>`,
      [['Continue', () => goHome(first ? n : 0)], ['Play again', () => begin(n), 'alt']], c => c.querySelector('.duo').append(thumb(n, 220)))
    $('veil').classList.add('win')
  }
  async function lost() {
    mode = 'lost'; Sfx.lose(); shake = 1; say('No seat left!')
    const mine = flow
    await wait(1.1); if (mine !== flow) return
    say('')
    const sad = '<canvas class="ava solo" data-mood="sad" aria-hidden="true"></canvas>', clear = Math.round((1 - game.left / game.total) * 100)
    const back = () => { if (mine !== flow || !game.revive()) return false; mode = 'play'; shout('Two more seats!'); hud(); return true }
    const over = () => {
      Link.lose(level)
      card(`<h2>So close!</h2>${sad}<p>You cleared ${clear}% of the picture. Try sending the outside colours first.</p>`, [['Try again', () => begin(level)], ['Back to the map', () => goHome(), 'alt']])
    }
    const ask = async () => { // vplay.gg asks: watch a video, use VCoins, or stop
      if (!game.continued && await Link.life()) { if (back()) return }
      if (mine === flow) over()
    }
    const n = Link.count(Link.LIFE)
    if (!n || game.continued) return ask()
    card(`<h2>Seats are full!</h2>${sad}<p>An extra life adds two seats and keeps your board exactly as it is.</p>`, [[`Use extra life (${n} left)`, () => { closeCard(); if (back()) Link.spend(Link.LIFE) }], ['No thanks', () => { closeCard(); ask() }, 'alt']])
  }
  async function shuffle() {
    if (mode !== 'play' || paused() || !game.canShuffle) return
    if (Link.count(Link.SHUFFLE)) { if (game.shuffle()) Link.spend(Link.SHUFFLE); return hud() }
    if (!Link.canAskShuffle()) return say('You get a free shuffle every 5 levels.', 2200)
    const g = game
    if (await Link.askShuffle() && g === game && !g.shuffle()) say('Nothing left to shuffle.', 2000)
    hud()
  }

  /** Uses one the player has, or buys one first. VPlay confirms the price. Only a boost that worked is used up. */
  async function boost(item, can, run) {
    const g = game
    if (!can()) return
    if (!Link.count(item)) {
      if (!Link.shop || !Link.item(item)) return say('You have none left.', 2000)
      const r = await Link.buy(item)
      if (r.status !== 'purchased') return say(WHY[r.status] || WHY.cancelled, 2200)
    }
    if (g !== game || mode !== 'play' || !can() || !run()) return say('Saved for later.', 2000)
    Link.spend(item); hud()
  }
  const addSeat = () => { if (game.seatAdded) return say('One extra seat per level.', 2000); boost(Link.SEAT, () => game.canAddSeat, () => game.addSeat()) }
  function bomb() {
    if (mode !== 'play' || game.finale) return
    const have = Link.count(Link.BOMB), it = Link.item(Link.BOMB)
    if (!have && !(Link.shop && it)) return say('You have none left.', 2000)
    card(`<h2>Pick a colour</h2><p>Every block of that colour goes, and its bonbons too.</p><div class="scroll"><div id="picks"></div></div><p>${have ? `You have ${have}.` : `One bomb costs ${Number(it.priceVc)} VCoins. You have ${Number(Link.coins).toLocaleString('en')}.`}</p>`, [], c => {
      for (const [v, n] of Object.entries(game.colours()).sort((a, b) => b[1] - a[1])) {
        const b = document.createElement('button'), q = document.createElement('canvas'), d = q.getContext('2d'); q.width = 148; q.height = 176; d.translate(4, 2); drawBlock(d, 140, v, 0)
        b.append(q, String(n)); b.setAttribute('aria-label', `${NAMES[v]}, ${n} blocks`)
        b.onclick = () => { closeCard(); boost(Link.BOMB, () => !game.finale && !!game.colours()[v], () => game.bomb(v)) }; c.querySelector('#picks').append(b)
      }
    }, closeCard)
  }

  // ---- frame ----
  function update(dt) {
    clock += dt
    if (mode === 'play') { for (let left = dt; left > 1e-6; left -= 1 / 120) game.step(Math.min(left, 1 / 120)) }
    if (game.events.length) { for (const e of game.events.splice(0)) handle(e); hud() }
    const ease = 1 - Math.exp(-dt * 13), full = game.beltFull
    const move = (b, x, y) => { const a = actors.get(b); a.fly = null; a.x += (x - a.x) * ease; a.y += (y - a.y) * ease; a.size = 1 }
    game.lanes.forEach((l, i) => l.forEach((b, j) => { move(b, laneX(i), lineY + j * rowGap); const a = actors.get(b); a.dim = j ? .32 : full ? .2 : 0; a.size = j ? .86 : 1 }))
    game.seats.forEach((b, i) => { if (b) { move(b, seatX(i), seatY - 8); const a = actors.get(b); a.dim = 0; a.size = game.seats.length > 7 ? .7 : game.seats.length > 6 ? .8 : game.seats.length > 5 ? .9 : 1 } })
    for (const b of game.belt) {
      const a = actors.get(b), p = track(b.s), f = a.fly; a.dim = 0; a.size = .84
      if (f && (f.t += dt) < f.len) { const t = f.t / f.len, e = t * t * (3 - 2 * t); a.x = f.x + (p.x - f.x) * e; a.y = f.y + (p.y - f.y) * e - Math.sin(t * Math.PI) * 46 }
      else { a.fly = null; a.x = p.x - p.nx * a.kick * 9; a.y = p.y - p.ny * a.kick * 9; a.look = [p.nx, p.ny] }
    }
    for (const a of actors.values()) { a.kick *= Math.exp(-dt * 16); a.squash *= Math.exp(-dt * 7); if (a.no > 0) a.no -= dt }
    shots = shots.filter(s => {
      if ((s.t += dt / .085) < 1) return true
      if (s.cracked) { frost[s.i] = 0; burst(s.tx, s.ty, '#e6f8ff', 5, 190); Sfx.crack() }
      else { seen[s.i] = null; burst(s.tx, s.ty, look[s.c], 5, 230); rings.push({ x: s.tx, y: s.ty, t: 0, c: look[s.c] }); Sfx.pop(s.n) }
      return false
    })
    bits = bits.filter(b => { b.vy += (b.flat ? 120 : 950) * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.flat) b.flat += dt * 6; return (b.t -= dt) > 0 })
    rings = rings.filter(r => (r.t += dt * 4.500) < 1); ghosts = ghosts.filter(g => (g.t += dt * 2.800) < 1)
    blasts = blasts.filter((b, n) => { if ((b.wait -= dt) > 0) return true; seen[b.i] = null; frost[b.i] = 0; burst(b.x, b.y, look[b.c], 3, 330); if (n % 4 === 0) { rings.push({ x: b.x, y: b.y, t: 0, c: look[b.c] }); Sfx.pop(n % 15) } return false })
    words = words.filter(w => (w.t += dt) < 1.300); cheer -= dt
    shake *= Math.exp(-dt * 5); if (reveal) reveal += dt
  }
  function bonbon(b, a, c = cx) {
    const silver = b.hidden, base = silver ? '#b9c2d6' : look[b.c], s = sprite('c' + (silver ? '?' : b.c), 120, 100, c => drawBonbon(c, base, silver))
    const sq = a.squash * Math.sin(a.squash * 9) * .16, breath = calm ? 0 : Math.sin(clock * 3 + b.id) * .012
    c.save(); c.translate(a.x + (a.no > 0 ? Math.sin(a.no * 50) * 7 : 0), a.y); c.scale(a.size * (1 + sq + a.kick * .05), a.size * (1 - sq + breath - a.kick * .05))
    c.drawImage(s, -60, -52, s.w, s.h)
    if (silver) { c.fillStyle = '#56607c'; c.font = '46px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 0) }
    else {
      const [lx, ly] = a.look, blink = (clock * .7 + b.id * 1.700) % 4 < .09 ? .1 : 1
      for (const e of [-12, 12]) { c.fillStyle = '#fff'; dot(c, e, -14, 9.5, 11 * blink); c.fillStyle = '#35122b'; dot(c, e + lx * 3.5, -13 + ly * 4, 5.5, 7 * blink) }
      c.font = '33px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 8
      c.strokeStyle = dark(base, .78); c.strokeText(b.n, 0, 17); c.fillStyle = '#fff'; c.fillText(b.n, 0, 17)
      if (opts.marks) { c.fillStyle = '#fff'; dot(c, 27, -33, 14); c.fillStyle = '#35122b'; c.font = '900 20px sans-serif'; c.fillText(MARKS[b.c], 27, -32) }
    }
    if (a.dim) { c.globalAlpha = a.dim; c.globalCompositeOperation = 'source-over'; c.drawImage(sprite('fade' + (silver ? '?' : b.c), 120, 100, q => { drawBonbon(q, base, silver); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = look.counter; q.fillRect(0, 0, 999, 999) }), -60, -52, s.w, s.h) }
    c.restore()
  }
  const i2 = b => b.r > 4.500
  function frame() {
    const z = scale * ratio
    cx.setTransform(1, 0, 0, 1, 0, 0)
    cx.drawImage(backdrop ||= drawBackdrop(), 0, 0)
    const sh = calm ? 0 : Math.sin(clock * 70) * shake * 9
    cx.setTransform(z, 0, 0, z, (offX + sh) * z, 0)
    if (!game) return
    // Moving dots show which way the belt runs.
    cx.strokeStyle = look.dots; cx.lineWidth = 11; cx.lineCap = 'round'
    const loop = SIDE * 4 - ROUND * 1.717, gap = loop / 54
    cx.setLineDash([.01, gap - .01]); cx.lineDashOffset = mode === 'play' && !calm ? clock * 130 % gap : 0; box(cx, BX, BY, SIDE, SIDE, ROUND); cx.stroke(); cx.setLineDash([])
    // The belt's way in and out.
    const gx = BX + 2, gy = BY + SIDE + 2
    cx.fillStyle = '#4a1a38'; box(cx, gx - 65, gy - 25, 132, 78, 30); cx.fill(); cx.fillStyle = game.beltFull ? '#8c0f28' : '#b86a00'; box(cx, gx - 60, gy - 12, 122, 64, 26); cx.fill(); cx.fillStyle = game.beltFull ? look.r : look.y; box(cx, gx - 60, gy - 20, 122, 64, 26); cx.fill()
    cx.fillStyle = '#ffffff70'; box(cx, gx - 50, gy - 15, 102, 14, 7); cx.fill()
    cx.fillStyle = game.beltFull ? '#fff' : '#4a1a38'; cx.font = '36px ' + FONT; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(game.belt.length + '/' + BELT, gx + 1, gy + 14)

    // Picture.
    const { W } = game, grow = reveal ? 1 : 0
    if (grow) cells(Levels.picture(level).cells, [], i => Math.min(1, Math.max(0, reveal * 2.400 - (i % W + (i / W | 0)) / (W + game.H) * 1.500) * 2.500))
    else cells(seen, frost)
    for (const r of rings) { cx.globalAlpha = 1 - r.t; cx.strokeStyle = lite(r.c, .4); cx.lineWidth = 5 * (1 - r.t); cx.beginPath(); cx.arc(r.x, r.y, k * (.4 + r.t * .9), 0, TAU); cx.stroke() } cx.globalAlpha = 1
    for (const s of shots) { const x = s.x + (s.tx - s.x) * s.t, y = s.y + (s.ty - s.y) * s.t, a = Math.atan2(s.ty - s.y, s.tx - s.x); cx.fillStyle = lite(look[s.c], .55); dot(cx, x, y, 13, 7.5, a); cx.fillStyle = look[s.c]; dot(cx, x, y, 9.5, 5, a) }

    // Trays under the seats and the queue.
    const tray = (x, y, w, h, r) => { cx.fillStyle = '#c98b4a'; box(cx, x, y + 7, w, h, r); cx.fill(); cx.fillStyle = look === LOOKS.sherbet ? '#a9e6d8' : '#ffdca6'; box(cx, x, y, w, h, r); cx.fill(); cx.strokeStyle = '#ffffffb0'; cx.lineWidth = 4; box(cx, x + 4, y + 4, w - 8, h - 8, r - 4); cx.stroke() }
    tray(24, seatY - 56, 672, 116, 40)
    for (let i = 0; i < game.lanes.length; i++) { const x = laneX(i); cx.fillStyle = '#c98b4a38'; box(cx, x - 52, lineY - 54, 104, H - lineY + 120, 44); cx.fill(); cx.fillStyle = '#ffffff90'; box(cx, x - 52, lineY - 54, 104, 106, 44); cx.fill() }

    // Seats.
    const low = mode === 'play' && game.freeSeats < 2, glow = low || mode === 'lost' ? .5 + .5 * Math.sin(clock * 9) : 0
    game.seats.forEach((b, i) => {
      const x = seatX(i), w = Math.min(104, 600 / game.seats.length), extra = i >= Core.SEATS
      cx.fillStyle = mix(look.cup2, look.r, glow * .8); box(cx, x - w / 2, seatY - 36, w, 88, 30); cx.fill()
      cx.fillStyle = extra ? look.y : mix(look.cup, lite(look.r, .3), glow * .8); box(cx, x - w / 2, seatY - 42, w, 86, 30); cx.fill()
      cx.fillStyle = dark(look.cup2, .12) + '66'; box(cx, x - w / 2 + 9, seatY - 33, w - 18, 66, 23); cx.fill()
    })
    if (hover && mode === 'play' && !paused()) { cx.strokeStyle = '#fff'; cx.lineWidth = 7; box(cx, hover.x - 56, hover.y - 50, 112, 98, 38); cx.stroke() }
    // Back rows first, so the front bonbon is always on top.
    const fromRow = Math.ceil((H - lineY + 60) / rowGap)
    for (let j = fromRow; j >= 0; j--) for (const l of game.lanes) if (l[j]) bonbon(l[j], actors.get(l[j]))
    for (const b of game.seats) if (b) bonbon(b, actors.get(b))
    for (const b of game.belt) bonbon(b, actors.get(b))
    for (const g of ghosts) { const a = g.a, up = g.t * 70; cx.globalAlpha = 1 - g.t ** 2; cx.fillStyle = look[g.b.c]; for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; dot(cx, a.x + Math.cos(t) * g.t * 74, a.y - 8 + Math.sin(t) * g.t * 74, 8 * (1 - g.t)) } cx.fillStyle = '#fff'; cx.strokeStyle = dark(look[g.b.c], .7); cx.lineWidth = 7; cx.font = '40px ' + FONT; cx.textAlign = 'center'; cx.strokeText('Yum!', a.x, a.y - up); cx.fillText('Yum!', a.x, a.y - up) } cx.globalAlpha = 1
    for (const b of bits) { cx.fillStyle = b.c; cx.globalAlpha = Math.min(1, b.t * 4); if (b.flat) { cx.save(); cx.translate(b.x, b.y); cx.rotate(b.flat); cx.fillRect(-b.r, -b.r * .5 * Math.cos(b.flat * 2), b.r * 2, b.r * Math.cos(b.flat * 2)); cx.restore() } else if (b.star) { cx.fillStyle = i2(b) ? '#fff7c2' : b.c; Art.star(cx, b.x, b.y, b.r * 2.400 * Math.min(1, b.t * 4), b.t * 8, 4); cx.fill() } else dot(cx, b.x, b.y, b.r * Math.min(1, b.t * 4)) } cx.globalAlpha = 1
    for (const w of words) {
      const grow = w.t < .25 ? 1.250 * Math.sin(w.t / .25 * 1.900) : 1.18 - Math.min(.18, (w.t - .25) * 1.500), fade = Math.min(1, (1.300 - w.t) * 4)
      cx.save(); cx.globalAlpha = Math.max(0, fade); cx.translate(360, BY + SIDE / 2 - w.t * 26); cx.rotate(-.05); cx.scale(grow, grow); cx.font = (w.text.length > 12 ? 72 : 88) + 'px ' + FONT; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'
      cx.strokeStyle = '#8c1450'; cx.lineWidth = 30; cx.strokeText(w.text, 0, 6); cx.strokeStyle = '#ff4f95'; cx.lineWidth = 20; cx.strokeText(w.text, 0, 0); cx.strokeStyle = '#8c1450'; cx.lineWidth = 7; cx.strokeText(w.text, 0, 0)
      const g = cx.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, '#fff'); g.addColorStop(.5, '#fff07a'); g.addColorStop(1, '#ffae1a'); cx.fillStyle = g; cx.fillText(w.text, 0, 0); cx.restore()
    }
    // First level: a finger shows where to tap.
    if (level === 1 && !started && mode === 'play' && !Link.save.max) {
      const t = Math.abs(Math.sin(clock * 3)), x = laneX(0) + 22, y = lineY + 30 + t * 16
      cx.fillStyle = '#fff'; cx.strokeStyle = '#4a1a38'; cx.lineWidth = 5; cx.save(); cx.translate(x, y); cx.rotate(-.35); box(cx, -11, 0, 22, 62, 11); cx.fill(); cx.stroke(); box(cx, -16, 40, 58, 48, 20); cx.fill(); cx.stroke(); cx.fillRect(-8, 36, 16, 20); cx.restore()
    }
  }
  function cells(list, ice, size) {
    for (let i = 0; i < list.length; i++) if (list[i]) {
      const s = block(list[i], ice[i] ? 1 : 0, k), x = px + i % game.W * k, y = py + (i / game.W | 0) * k, q = size ? size(i) : 1
      if (q === 1) cx.drawImage(s, x, y, s.w, s.h); else if (q) cx.drawImage(s, x + k * (1 - q) / 2, y + k * (1 - q) / 2, s.w * q, s.h * q)
    }
  }
  let last = 0
  function tick(t) {
    requestAnimationFrame(tick)
    const dt = Math.min(.05, (t - last) / 1000); last = t
    if (game && !paused() && dt > 0) update(dt); else clock += dt
    if (screen === 'play') frame()
    mascots()
  }
  /** Redraws every mascot on screen: the map pin, badges, cards and the avatar editor. */
  function mascots() {
    for (const c of document.querySelectorAll('canvas.ava')) {
      if (!c.clientWidth || !c.checkVisibility?.({ visibilityProperty: true }) && c.checkVisibility) continue
      const z = Math.min(3, (c.closest('#card') ? parseFloat($('card').style.getPropertyValue('--zoom')) : scale) * ratio), w = Math.round(c.clientWidth * z), h = Math.round(c.clientHeight * z)
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h }
      paintMascot(c, c.id === 'model' ? draft : Link.save.avatar.slice(1), c.id === 'buddy' ? mode === 'lost' ? 'sad' : cheer > 0 ? 'happy' : '' : c.dataset.mood, calm ? 1 : clock)
    }
  }
  function paintMascot(c, style, mood, t) {
    const q = c.getContext('2d'), face = c.dataset.fit === 'face', k = face ? c.width / 168 : Math.min(c.width / 236, c.height / 262)
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(k, 0, 0, k, c.width / 2, face ? c.height * .6 : c.height - 116 * k); Art.mascot(q, style, t, face && mood === 'happy' ? 'happy' : mood)
  }
  function poster() {
    const c = $('poster'); if (!c) return
    c.width = innerWidth * ratio; c.height = innerHeight * ratio
    const q = c.getContext('2d'), z = scale * ratio, W = innerWidth / scale; q.scale(z, z); Art.scene(q, W, H, Art.WORLDS[0], 21, 215)
    for (const [x, y, k, style] of [[-235, -40, .8, [6, 2, 1, 6, 0]], [235, -40, .8, [3, 5, 7, 8, 0]], [-120, -120, .62, [4, 1, 6, 4, 0]], [128, -120, .62, [7, 2, 3, 0, 4]]].reverse()) { q.save(); q.translate(W / 2 + x, H * .5 + 190 + y); q.scale(k, k); Art.mascot(q, style, 1, style[2] === 6 ? '' : 'happy'); q.restore() }
    Art.logo(q, W / 2, H * .27, 1.120)
  }

  // ---- touch, mouse, keys ----
  function spot(e) {
    const x = e.clientX / scale - offX, y = e.clientY / scale
    if (y > seatY - 54 && y < seatY + 52) { const i = game.seats.findIndex((b, i) => b && Math.abs(x - seatX(i)) < 56); if (i >= 0) return { from: 'seat', i, x: seatX(i), y: seatY } }
    if (y > lineY - 58) { const i = game.lanes.findIndex((l, i) => l[0] && Math.abs(x - laneX(i)) < 56 && y < lineY + l.length * rowGap - 30); if (i >= 0) return { from: 'lane', i, x: laneX(i), y: lineY } }
    return null
  }
  view.addEventListener('pointerdown', e => { Sfx.start(); if (!game) return; const s = spot(e); if (s) send(s.from, s.i) })
  view.addEventListener('pointermove', e => { if (!game || e.pointerType !== 'mouse') return; hover = mode === 'play' ? spot(e) : null; view.style.cursor = hover ? 'pointer' : '' })
  view.addEventListener('pointerleave', () => hover = null)
  addEventListener('pointerdown', () => Sfx.start(), true)
  addEventListener('keydown', e => {
    Sfx.start()
    if (e.key === 'Escape' && !$('veil').hidden && card.esc) return card.esc()
    if (e.key === 'Tab' && !$('veil').hidden) { // keep the keyboard inside the open card
      const f = [...$('card').querySelectorAll('button:not([disabled])')], at = f.indexOf(document.activeElement)
      if (f.length) { e.preventDefault(); f[(at + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus() } return
    }
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !game || paused()) return
    const a = '12345'.indexOf(e.key), b = 'qwertyui'.indexOf(e.key.toLowerCase())
    if (a >= 0) send('lane', a); else if (b >= 0) send('seat', b); else if (e.key.toLowerCase() === 's') shuffle(); else if (e.key.toLowerCase() === 'a' && !$('bSeat').hidden) addSeat(); else if (e.key.toLowerCase() === 'b' && !$('bBomb').hidden) bomb()
  })
  document.addEventListener('visibilitychange', () => { Sfx.hold(document.hidden || held) })
  addEventListener('contextmenu', e => e.preventDefault())

  // ---- cards ----
  let before = null
  function card(html, buttons, more, esc) {
    const c = $('card'); if ($('veil').hidden) before = document.activeElement
    c.innerHTML = html; c.querySelector('h2').id = 'cardTitle'
    for (const [text, run, cls] of buttons) { const b = document.createElement('button'); b.className = 'go ' + (cls || ''); b.textContent = text; b.onclick = () => { Sfx.tap(); run() }; c.append(b) }
    if (esc) { const x = document.createElement('button'); x.id = 'x'; x.className = 'round'; x.setAttribute('aria-label', 'Close'); x.innerHTML = '<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>'; x.onclick = () => { Sfx.tap(); esc() }; c.append(x) }
    $('veil').classList.remove('win'); more?.(c); card.esc = esc; $('veil').hidden = false; c.querySelector('.go')?.focus({ preventScroll: true })
  }
  function closeCard() { $('veil').hidden = true; $('card').textContent = ''; card.esc = null; before?.focus?.({ preventScroll: true }); before = null }
  function thumb(n, size, plain) {
    const p = Levels.picture(n), s = Math.max(p.W, p.H), u = Math.floor(size * 1.5 / s), c = document.createElement('canvas'), q = c.getContext('2d')
    c.width = p.W * u; c.height = p.H * u + u * .25; c.className = 'sticker'; c.style.width = size * p.W / s + 'px'; c.style.height = 'auto'
    p.cells.forEach((v, i) => { if (!v) return; const x = i % p.W * u, y = (i / p.W | 0) * u; if (plain) { q.fillStyle = '#ddc096'; q.fillRect(x, y, u, u) } else { q.save(); q.translate(x, y); drawBlock(q, u, v, 0); q.restore() } })
    return c
  }
  const again = () => screen !== 'play' || mode === 'play' ? closeCard() : goHome()
  const row = (c, name, note, label, off, run) => {
    const r = document.createElement('div'), s = document.createElement('span'), b = document.createElement('button'); r.className = 'row'
    s.textContent = name; if (note) { const n = document.createElement('small'); n.textContent = note; s.append(n) }
    b.className = 'pill' + (off ? ' off' : ''); b.textContent = label; b.setAttribute('aria-label', name + ': ' + label); b.onclick = () => { Sfx.tap(); run(b) }; r.append(s, b); c.append(r); return r
  }
  function settings() {
    card('<h2>Settings</h2><div class="scroll"></div>', [], c => {
      const s = c.querySelector('.scroll')
      for (const [key, name, note] of [['sound', 'Sounds'], ['music', 'Music'], ['marks', 'Colour symbols', 'Puts a shape on every colour']])
        row(s, name, note, opts[key] ? 'On' : 'Off', !opts[key], () => { opts[key] = !opts[key]; saveOptions(); settings() })
      if (matchMedia('(hover:hover)').matches) { const p = document.createElement('p'); p.style.fontSize = '22px'; p.textContent = 'Keys: 1 to 4 send from the queue, Q to T from the seats, S shuffles, A adds a seat, B is the bomb.'; s.append(p) }
    }, again)
  }
  function album() {
    const top = Link.save.max + 1, count = Math.max(Levels.COUNT, Math.ceil(top / 3) * 3)
    card(`<h2>Sticker album</h2><p>${Math.min(Link.save.max, count)} of ${count} collected</p><div class="scroll"><div id="album"></div></div>`, [], c => {
      const g = c.querySelector('#album')
      for (let n = 1; n <= count; n++) {
        const b = document.createElement('button'), got = n <= Link.save.max, t = document.createElement('span'), s = document.createElement('small')
        t.textContent = got ? Levels.name(n) : 'Level ' + n; s.textContent = got ? '★'.repeat(Link.save.stars[n] || 1) : n === top ? 'Play' : ''
        b.disabled = n > top; b.onclick = () => { Sfx.tap(); levelCard(n) }; b.append(thumb(n, 124, !got), t, s); g.append(b)
        if (n === top) setTimeout(() => b.scrollIntoView({ block: 'center' }))
      }
    }, again)
  }

  // ---- avatar ----
  let draft = Art.START.slice(), tab = 0
  const wearing = () => Art.clean(Link.save.avatar.slice(1)), coin = () => $('coin').innerHTML
  function avatar(fresh = true, note = '') {
    if (fresh) { draft = wearing(); tab = 0 }
    card(`<h2>Your avatar</h2><canvas id="model" class="ava solo" role="img" aria-label="Preview"></canvas><div class="tabs"></div><div class="scroll"><div id="parts"></div></div><p id="avNote" role="status"></p>`, [['Wear it', confirmLook]], c => {
      const tabs = c.querySelector('.tabs')
      Art.PARTS.forEach((p, i) => { const b = document.createElement('button'); b.textContent = p.name; b.onclick = () => { Sfx.tap(); tab = i; fill() }; tabs.append(b) })
      const go = c.querySelector('.go'), fill = () => {
        ;[...tabs.children].forEach((b, i) => { b.className = i === tab ? 'on' : ''; b.setAttribute('aria-pressed', i === tab) })
        const g = c.querySelector('#parts'); g.textContent = ''
        Art.PARTS[tab].list.forEach((name, v) => {
          const b = document.createElement('button'), q = document.createElement('canvas'), on = draft[tab] === v; q.width = 176; q.height = 164; q.dataset.fit = tab < 3 ? 'face' : ''
          paintMascot(q, draft.map((d, i) => i === tab ? v : d), '', 1); b.append(q, name); b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', on)
          b.onclick = () => { Sfx.tap(); draft[tab] = v; fill(); g.children[v].focus({ preventScroll: true }) }; g.append(b)
        })
        price()
      }
      const price = avatar.price = text => {
        const same = String(draft) === String(wearing()), paid = Link.count(Link.AVATAR), it = Link.item(Link.AVATAR), sale = !Link.on || paid || Link.shop && it
        go.disabled = same || !sale
        go.innerHTML = same ? 'This is you now' : !sale ? 'Not on sale right now' : Link.on && !paid ? `Wear it ${coin()}${Number(it.priceVc)}` : 'Wear it'
        $('avNote').textContent = text || (same ? 'Trying things on is free.' : Link.on && !paid ? `You have ${Number(Link.coins).toLocaleString('en')} VCoins. You only pay when you wear it.` : paid ? 'This change is already paid for.' : 'Looks great!')
      }
      fill(); if (note) price(note)
    }, again)
  }
  async function confirmLook() {
    const look = draft.slice(), go = $('card').querySelector('.go')
    if (String(look) === String(wearing())) return
    go.disabled = true
    if (Link.on && !Link.count(Link.AVATAR)) {
      const r = await Link.buy(Link.AVATAR)
      if (r.status !== 'purchased') { if ($('model')) avatar.price(WHY[r.status] || 'Nothing was charged.'); return }
    }
    if (!Link.wear(look)) { if ($('model')) avatar.price(WHY.error); return }
    Sfx.win(); homeHud()
    if ($('model')) { avatar(true, 'New look saved!'); $('model').dataset.mood = 'happy' }
  }
  const WHY = { cancelled: 'Nothing was charged.', needs_signin: 'Sign in to vplay.gg to buy this.', insufficient: 'You need more VCoins for this.', unavailable: 'This is not for sale right now.', error: 'That did not work. You can try again.' }
  function shop(note = '') {
    card(`<h2>Sweet shop</h2><div class="tag bal">${coin()}<span>${Number(Link.coins).toLocaleString('en')} VCoins</span></div><p id="shopNote" role="status" ${note ? '' : 'hidden'}></p><div class="scroll"></div>`, [], c => {
      const s = c.querySelector('.scroll'); $('shopNote').textContent = note
      const price = (r, it) => { const b = r.querySelector('.pill:last-child'); b.innerHTML = coin() + Number(it.priceVc); b.setAttribute('aria-label', `${r.querySelector('span').firstChild.textContent}: buy for ${Number(it.priceVc)} VCoins`) }
      const art = (r, bg, draw) => { const q = document.createElement('canvas'); q.width = q.height = 168; q.className = 'art'; const d = q.getContext('2d'); d.scale(2, 2); d.fillStyle = bg; d.fillRect(0, 0, 84, 84); d.lineCap = d.lineJoin = 'round'; draw(d); r.prepend(q) }
      const buy = id => async b => {
        c.querySelectorAll('.pill').forEach(p => p.disabled = true)
        const r = await Link.buy(id), ok = r.status === 'purchased'
        if (ok) { if (id === 'skin.sherbet') opts.look = 'sherbet'; if (id === 'sound.velvet') opts.pops = 'velvet'; saveOptions(); hud(); homeHud(); Sfx.finale() }
        if (b.isConnected) shop(ok ? 'It is yours. Enjoy!' : WHY[r.status] ?? WHY.error)
      }
      const boost = (id, name, about, bg, draw) => { const it = Link.item(id); if (!it) return; const r = row(s, name, `${about}. You have ${Link.count(id)}.`, '', false, buy(id)); price(r, it); art(r, bg, draw) }
      const wear = (id, name, about, key, value, bg, draw, more) => {
        const it = Link.item(id), own = Link.owns(id), using = opts[key] === value; if (!it && !own) return
        const r = own ? row(s, name, about, using ? 'On' : 'Off', !using, () => { opts[key] = using ? 'classic' : value; saveOptions(); if (key === 'pops') Sfx.sample(); shop() }) : row(s, name, about, '', false, buy(id))
        if (!own) price(r, it); more?.(r); art(r, bg, draw)
      }
      boost(Link.LIFE, 'Extra life', 'Two more seats when you lose', '#ffd0dc', d => { d.fillStyle = '#8c0f28'; Art.heart(d, 42, 47, 26); d.fill(); d.fillStyle = '#f0304e'; Art.heart(d, 42, 42, 26); d.fill(); d.fillStyle = '#ffffffb0'; dot(d, 27, 29, 7, 4, -.6); d.strokeStyle = '#fff'; d.lineWidth = 7; d.beginPath(); d.moveTo(42, 34); d.lineTo(42, 54); d.moveTo(32, 44); d.lineTo(52, 44); d.stroke() })
      boost(Link.SHUFFLE, 'Shuffle', 'Puts useful bonbons in front', '#ffe9a8', d => { for (const [col, w] of [['#b86a00', 13], ['#ffbf1a', 7]]) { d.strokeStyle = col; d.lineWidth = w; d.beginPath(); for (const f of [1, -1]) { const y = v => 42 + f * v; d.moveTo(14, y(-16)); d.lineTo(26, y(-16)); d.lineTo(50, y(16)); d.lineTo(66, y(16)); d.moveTo(59, y(8)); d.lineTo(68, y(16)); d.lineTo(59, y(24)) } d.stroke() } })
      boost(Link.SEAT, 'Extra seat', 'A sixth seat for one level', '#c9f5f0', d => { d.strokeStyle = '#0b7480'; d.lineWidth = 16; const p = () => { d.beginPath(); d.moveTo(26, 20); d.lineTo(26, 46); d.lineTo(58, 46); d.lineTo(58, 20); d.moveTo(24, 50); d.lineTo(24, 64); d.moveTo(60, 50); d.lineTo(60, 64); d.stroke() }; p(); d.strokeStyle = '#1fbfc0'; d.lineWidth = 9; p(); d.strokeStyle = '#fff'; d.lineWidth = 6; d.beginPath(); d.moveTo(42, 18); d.lineTo(42, 34); d.moveTo(34, 26); d.lineTo(50, 26); d.stroke() })
      boost(Link.BOMB, 'Colour bomb', 'Clears every block of one colour', '#ffd9c2', d => { d.strokeStyle = '#8f5000'; d.lineWidth = 5; d.beginPath(); d.moveTo(54, 30); d.quadraticCurveTo(60, 16, 70, 20); d.stroke(); d.fillStyle = '#ffc81f'; Art.star(d, 70, 19, 11, 0, 7); d.fill(); d.fillStyle = '#2b1730'; dot(d, 38, 50, 25); d.fillStyle = '#4a1a38'; dot(d, 38, 47, 24); ['#f0304e', '#ffc81f', '#58c53a', '#3a86ff'].forEach((col, i) => { d.fillStyle = col; dot(d, 28 + i % 2 * 20, 40 + (i >> 1) * 16, 7) }); d.fillStyle = '#ffffff90'; dot(d, 24, 33, 7, 4, -.6) })
      wear('sound.velvet', 'Velvet Pops', 'Soft, low pops', 'pops', 'velvet', '#e6d3ff', d => { [[30, 50, 19, '#9a55f2'], [57, 33, 14, '#ff6fb0'], [60, 62, 9, '#22c3b5']].forEach(([x, y, r, col]) => { d.fillStyle = dark(col, .35); dot(d, x, y + 3, r); d.fillStyle = col; dot(d, x, y, r); d.fillStyle = '#ffffffb0'; dot(d, x - r * .4, y - r * .45, r * .3, r * .16, -.6) }) }, r => {
        const b = document.createElement('button'); b.className = 'pill ear'; b.textContent = '▶'; b.setAttribute('aria-label', 'Listen to Velvet Pops for free'); r.querySelector('.pill').before(b)
        b.onclick = () => { const was = Sfx.set.velvet; Sfx.set.velvet = true; Sfx.sample(); setTimeout(() => Sfx.set.velvet = was, 900) }
      })
      wear('skin.sherbet', 'Aurora Sherbet', 'Gumdrops, sunset and sparkles', 'look', 'sherbet', LOOKS.sherbet.pit, d => { const keep = look; look = LOOKS.sherbet; 'ktypob'.split('').forEach((v, i) => { d.save(); d.translate(7 + i % 3 * 24, 16 + (i / 3 | 0) * 27); drawBlock(d, 23, v, 0); d.restore() }); look = keep })
      if (Link.item(Link.AVATAR) || Link.count(Link.AVATAR)) { const it = Link.item(Link.AVATAR), paid = Link.count(Link.AVATAR), r = row(s, 'New avatar look', paid ? `${paid} paid change ready to use` : 'Try on for free, pay per change', paid ? 'Use it' : '', false, () => avatar()); if (!paid) price(r, it); art(r, '#ffe27a', d => { d.translate(42, 50); d.scale(.48, .48); Art.mascot(d, wearing(), 1) }) }
    }, again)
  }
  const tap = (id, run) => $(id).onclick = () => { Sfx.start(); if (screen === 'play' && (mode === 'lost' || mode === 'won')) return; Sfx.tap(); run() }
  tap('bSettings', settings); tap('hSettings', settings); tap('bAlbum', album); tap('bShop', () => shop()); tap('nShop', () => shop()); tap('bPurse', () => shop()); tap('bBoard', () => Link.showBoard()); tap('bShuffle', shuffle); tap('bSeat', addSeat); tap('bBomb', bomb)
  tap('bAvatar', () => avatar()); tap('bMe', () => avatar()); tap('bPlay', () => levelCard(Link.save.max + 1))
  tap('bRestart', () => { if (!started) return; card('<h2>Start again?</h2><p>This board goes back to the beginning.</p>', [['Keep playing', closeCard], ['Start again', () => begin(level), 'alt']], null, closeCard) })
  tap('bHome', () => { if (!started) return goHome(); card('<h2>Leave level?</h2><p>This board will not be saved.</p>', [['Keep playing', closeCard], ['Back to the map', () => goHome(), 'alt']], null, closeCard) })
  $('got').insertAdjacentHTML('afterbegin', Home.STAR.replace('<svg', '<svg class="st"'))
  Home.init(levelCard)

  // ---- start ----
  addEventListener('resize', () => { resize(); if (game) { py = BY + EDGE + (PIC - game.H * k) / 2 - k * .1 } })
  async function boot() {
    level = Link.save.max + 1; resize(); applyOptions(); requestAnimationFrame(tick); $('bootBar').style.width = '35%'
    const font = Promise.race([document.fonts?.load('30px "Lilita One"'), wait(2)]).catch(() => { }).then(() => { poster(); $('bootBar').style.width = '60%' })
    await Promise.all([font, Link.boot({ hold: (stop, quiet) => { held = stop; Sfx.hold(quiet || document.hidden) }, change: () => { applyOptions(); hud(); homeHud() } })])
    applyOptions(); homeHud(); $('bootBar').style.width = '100%'; await wait(.25)
    $('bootLine').remove(); $('bStart').hidden = false; $('bStart').focus({ preventScroll: true })
    $('bStart').onclick = () => { // a new player goes straight into level 1; everyone else lands on the map
      Sfx.start(); Sfx.finale(); $('bStart').onclick = null; if (Link.save.max) goHome(); else begin(1)
      $('boot').style.opacity = 0; $('boot').style.pointerEvents = 'none'; setTimeout(() => $('boot').remove(), 380)
    }
  }
  boot()
  if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__cc = { get game() { return game }, get mode() { return mode }, get screen() { return screen }, goHome, avatar, get draft() { return draft }, get level() { return level }, begin, update, opts, laneX, seatX, get at() { return { scale, offX, lineY, seatY } } } // for tests on this computer only
}

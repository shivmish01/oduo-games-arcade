/* Candy Circuit: the mascot, the worlds and the logo. All drawn in code; there are no image files. */
'use strict'
const Art = (() => {
  const TAU = Math.PI * 2, FONT = '"Lilita One","Arial Rounded MT Bold",sans-serif'
  const hex = (a, i) => parseInt(a.slice(i, i + 2), 16)
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(hex(a, i) * (1 - t) + hex(b, i) * t).toString(16).padStart(2, '0')).join('')
  const lite = (c, t) => mix(c, '#ffffff', t), dark = (c, t) => mix(c, '#3a0f2e', t)
  const dot = (c, x, y, rx, ry = rx, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill() }
  const box = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r) }
  const poly = (c, ...q) => { c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.closePath() }
  const line = (c, ...q) => { c.beginPath(); for (let i = 0; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.stroke() }
  const shine = (c, y1, y2, col) => { const g = c.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, lite(col, .42)); g.addColorStop(.5, col); g.addColorStop(1, dark(col, .18)); return g }
  const INK = '#4a1a38'

  // ---- mascot ----
  const PARTS = [
    { name: 'Colour', list: ['Bubblegum', 'Cherry', 'Orange', 'Lemon', 'Lime', 'Mint', 'Blueberry', 'Grape', 'Toffee', 'Vanilla'] },
    { name: 'Wrapper', list: ['Plain', 'Stripes', 'Dots', 'Swirl', 'Hearts', 'Checks'] },
    { name: 'Face', list: ['Happy', 'Wink', 'Cool', 'Starry', 'In love', 'Sleepy', 'Surprised', 'Cheeky'] },
    { name: 'Hat', list: ['None', 'Bow', 'Chef', 'Crown', 'Party', 'Wizard', 'Cap', 'Flower', 'Cat ears', 'Pirate'] },
    { name: 'Extra', list: ['None', 'Glasses', 'Shades', 'Bow tie', 'Headphones', 'Scarf', 'Moustache', 'Medal'] }
  ]
  const SKINS = ['#ff6fb0', '#f23a52', '#ff8a1e', '#ffc81f', '#58c53a', '#22c3b5', '#3a86ff', '#9a55f2', '#b9733f', '#ffe9c4']
  const START = [0, 1, 0, 0, 0]
  const clean = a => PARTS.map((p, i) => Number.isInteger(a?.[i]) && a[i] >= 0 && a[i] < p.list.length ? a[i] : START[i])

  function star(c, x, y, r, spin = -Math.PI / 2, n = 5) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i % 2 ? r * .46 : r, a = spin + i * Math.PI / n; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } c.closePath() }
  function heart(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .8, y - s * 1.1, x, y - s * .35); c.bezierCurveTo(x + s * .8, y - s * 1.1, x + s * 1.5, y - s * .1, x, y + s * .9); c.closePath() }

  /** Draws the mascot round 0,0, about 200 wide and 230 high. mood: idle, happy or sad. */
  function mascot(c, look, t = 0, mood = 'idle') {
    const [ci, wrap, faceOf, hat, extra] = clean(look), col = SKINS[ci], rim = dark(col, .55), happy = mood === 'happy', sad = mood === 'sad'
    const hop = happy ? Math.abs(Math.sin(t * 6)) : 0, breath = Math.sin(t * 2.600) * .018, sway = Math.sin(t * (happy ? 6 : 1.700)) * (happy ? .07 : .025)
    c.save(); c.lineCap = c.lineJoin = 'round'
    c.fillStyle = '#4a1a3840'; dot(c, 0, 106, 56 - hop * 16, 11)
    c.translate(0, -hop * 24)
    // legs and shoes
    c.strokeStyle = rim; c.lineWidth = 15; line(c, -22, 60, -24, 92); line(c, 22, 60, 24, 92)
    for (const f of [-1, 1]) { c.fillStyle = INK; box(c, f * 27 - 21, 84, 42, 23, 11); c.fill(); c.fillStyle = lite(col, .35); box(c, f * 27 - 16, 87, 32, 12, 7); c.fill() }
    c.translate(0, 60); c.rotate(sway); c.scale(1 - breath, 1 + breath + hop * .04); c.translate(0, -60)
    // wrapper twists
    for (const f of [-1, 1]) {
      c.save(); c.scale(f, 1); c.translate(58, 0); c.rotate(happy ? -.35 - hop * .4 : sad ? .45 : -.05 + Math.sin(t * 2.200) * .06)
      c.fillStyle = lite(col, .3); c.strokeStyle = rim; c.lineWidth = 6
      c.beginPath(); c.moveTo(-8, -9); c.lineTo(40, -36); c.quadraticCurveTo(33, -18, 46, -9); c.quadraticCurveTo(35, 0, 46, 10); c.quadraticCurveTo(33, 18, 40, 35); c.lineTo(-8, 11); c.closePath(); c.fill(); c.stroke()
      c.strokeStyle = dark(col, .15); c.lineWidth = 4; line(c, 8, -5, 31, -18); line(c, 10, 1, 34, 1); line(c, 8, 7, 31, 19); c.restore()
    }
    // body
    const body = () => box(c, -66, -66, 132, 134, 62)
    c.fillStyle = shine(c, -66, 68, col); body(); c.fill(); c.save(); body(); c.clip()
    c.fillStyle = c.strokeStyle = lite(col, ci === 9 ? .8 : .38)
    if (ci === 9) c.fillStyle = c.strokeStyle = '#ffc6a0'
    if (wrap === 1) { c.lineWidth = 15; for (let x = -140; x < 150; x += 42) line(c, x, 76, x + 52, -76) }
    if (wrap === 2) for (let y = -60, r = 0; y < 80; y += 27, r++) for (let x = -66 + r % 2 * 16; x < 80; x += 32) dot(c, x, y, 7)
    if (wrap === 3) { c.lineWidth = 12; c.beginPath(); for (let a = 0; a < 20; a += .2) c.lineTo(Math.cos(a) * a * 5, 4 + Math.sin(a) * a * 5); c.stroke() }
    if (wrap === 4) for (let y = -54, r = 0; y < 80; y += 32, r++) for (let x = -60 + r % 2 * 20; x < 80; x += 40) { heart(c, x, y, 9); c.fill() }
    if (wrap === 5) for (let y = -66, r = 0; y < 70; y += 22, r++) for (let x = -66 + r % 2 * 22; x < 70; x += 44) c.fillRect(x, y, 22, 22)
    c.fillStyle = '#3a0f2e22'; c.beginPath(); c.rect(-80, -80, 160, 170); c.ellipse(0, -8, 78, 74, 0, 0, TAU, true); c.fill()
    c.restore(); c.strokeStyle = rim; c.lineWidth = 7; body(); c.stroke()
    c.fillStyle = '#ffffffb8'; dot(c, -36, -46, 15, 8, -.65); dot(c, -52, -26, 4.5, 7, .25)
    // face
    const face = sad ? -1 : faceOf, blink = (t * .8) % 3.400 < .1
    c.fillStyle = '#ff4f7d66'; dot(c, -43, 17, 12, 8); dot(c, 43, 17, 12, 8)
    const eye = (x, kind) => {
      c.strokeStyle = INK; c.lineWidth = 6
      if (kind === 'shut' || blink && !['star', 'heart'].includes(kind)) { c.beginPath(); c.arc(x, -2, 12, .15 * Math.PI, .85 * Math.PI); c.stroke(); return }
      if (kind === 'joy') { c.beginPath(); c.arc(x, 4, 12, 1.150 * Math.PI, 1.850 * Math.PI); c.stroke(); return }
      if (kind === 'star') { c.fillStyle = '#ffd52e'; star(c, x, 0, 19, -Math.PI / 2 + Math.sin(t * 3) * .2); c.fill(); c.lineWidth = 4; c.stroke(); return }
      if (kind === 'heart') { c.fillStyle = '#f0304e'; heart(c, x, -2, 15 + Math.sin(t * 6) * 1.500); c.fill(); c.lineWidth = 4; c.stroke(); return }
      c.fillStyle = '#fff'; dot(c, x, -4, 17, 20); c.lineWidth = 4; c.stroke()
      const lx = Math.sin(t * .9) * 2.500; c.fillStyle = INK; dot(c, x + lx, -2 + (kind === 'sad' ? 4 : 0), 10.5, 13); c.fillStyle = '#fff'; dot(c, x + lx - 4, -8, 4.500); dot(c, x + lx + 4, 3, 2.300)
      if (kind === 'half') { c.fillStyle = dark(col, .12); c.beginPath(); c.ellipse(x, -4, 18, 21, 0, Math.PI, 0); c.fill(); c.lineWidth = 5; line(c, x - 18, -4, x + 18, -4) }
      if (kind === 'sad') { c.lineWidth = 6; const f = Math.sign(x); line(c, x - f * 13, -32, x + f * 13, -25) }
    }
    const kinds = { '-1': ['sad', 'sad'], 0: ['open', 'open'], 1: ['open', 'joy'], 2: ['half', 'half'], 3: ['star', 'star'], 4: ['heart', 'heart'], 5: ['shut', 'shut'], 6: ['open', 'open'], 7: ['joy', 'joy'] }[happy && [0, 6].includes(face) ? 7 : face]
    eye(-25, kinds[0]); eye(25, kinds[1])
    const grin = (w, h) => { c.fillStyle = '#7c1237'; c.beginPath(); c.moveTo(-w, 22); c.quadraticCurveTo(0, 17, w, 22); c.quadraticCurveTo(w * .9, 22 + h, 0, 22 + h); c.quadraticCurveTo(-w * .9, 22 + h, -w, 22); c.closePath(); c.fill(); c.save(); c.clip(); c.fillStyle = '#ff6f8e'; dot(c, 0, 24 + h, w * .7, h * .55); c.fillStyle = '#fff'; c.fillRect(-w, 16, w * 2, 8); c.restore(); c.lineWidth = 4.500; c.strokeStyle = INK; c.stroke() }
    c.strokeStyle = INK; c.lineWidth = 6; c.beginPath()
    if (sad) { c.arc(0, 42, 13, 1.150 * Math.PI, 1.850 * Math.PI); c.stroke(); c.fillStyle = '#7ad3ff'; const d = t * .8 % 1; dot(c, 44, 12 + d * 34, 6 * (1 - d * .5), 9 * (1 - d * .5)) }
    else if (face === 6 && !happy) { c.fillStyle = '#7c1237'; dot(c, 0, 32, 9, 12); c.lineWidth = 4; c.stroke() }
    else if (face === 5) { c.arc(0, 24, 8, .1 * Math.PI, .9 * Math.PI); c.stroke() }
    else if (face === 2) { c.moveTo(-12, 29); c.quadraticCurveTo(6, 36, 17, 22); c.stroke() }
    else { grin(happy ? 21 : 17, happy ? 25 : 18); if (face === 7) { c.fillStyle = '#ff6f8e'; c.strokeStyle = INK; c.lineWidth = 4; box(c, -3, 33, 17, 20, 8); c.fill(); c.stroke() } }
    // extras
    c.strokeStyle = INK; c.lineWidth = 5
    if (extra === 1) { c.fillStyle = '#ffffff40'; for (const x of [-26, 26]) { dot(c, x, -3, 24); c.stroke() } line(c, -4, -6, 4, -6) }
    if (extra === 2) { for (const x of [-27, 27]) { c.fillStyle = '#2b1730'; box(c, x - 25, -23, 50, 36, 15); c.fill(); c.stroke(); c.fillStyle = '#ffffff60'; poly(c, x - 14, -17, x - 3, -17, x - 13, 3, x - 20, 0); c.fill() } line(c, -6, -14, 6, -14) }
    if (extra === 3) { c.fillStyle = '#2f6bff'; poly(c, 0, 64, -30, 48, -30, 82); c.fill(); c.stroke(); poly(c, 0, 64, 30, 48, 30, 82); c.fill(); c.stroke(); c.fillStyle = '#ffd52e'; dot(c, 0, 65, 9); c.stroke() }
    if (extra === 4) { c.lineWidth = 11; c.strokeStyle = INK; c.beginPath(); c.arc(0, -10, 69, 1.080 * Math.PI, 1.920 * Math.PI); c.stroke(); c.lineWidth = 5; for (const f of [-1, 1]) { c.fillStyle = '#ffd52e'; box(c, f * 68 - 14, -28, 28, 46, 13); c.fill(); c.stroke() } }
    if (extra === 5) { c.fillStyle = '#e8304a'; box(c, -58, 47, 116, 21, 10); c.fill(); c.stroke(); box(c, 22, 56, 22, 42, 8); c.fill(); c.stroke(); c.strokeStyle = '#fff'; line(c, 26, 82, 40, 82) }
    if (extra === 6) { c.fillStyle = '#5b2f1c'; c.beginPath(); c.moveTo(0, 15); c.quadraticCurveTo(22, 6, 35, 20); c.quadraticCurveTo(44, 24, 42, 12); c.quadraticCurveTo(50, 34, 26, 32); c.quadraticCurveTo(8, 31, 0, 23); c.quadraticCurveTo(-8, 31, -26, 32); c.quadraticCurveTo(-50, 34, -42, 12); c.quadraticCurveTo(-44, 24, -35, 20); c.quadraticCurveTo(-22, 6, 0, 15); c.fill() }
    if (extra === 7) { c.fillStyle = '#3a86ff'; poly(c, 18, 40, 30, 62, 42, 40); c.fill(); c.stroke(); c.fillStyle = '#ffd52e'; dot(c, 30, 71, 15); c.stroke(); c.fillStyle = '#e08a00'; star(c, 30, 71, 8); c.fill() }
    // hats
    c.strokeStyle = INK; c.lineWidth = 6; c.translate(0, -62)
    if (hat === 1) { c.fillStyle = '#ff3f74'; for (const f of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(f * 18, -34, f * 52, -32, f * 46, 0); c.bezierCurveTo(f * 52, 28, f * 20, 24, 0, 0); c.fill(); c.stroke() } c.fillStyle = '#ff8fb0'; dot(c, 0, 0, 12); c.stroke() }
    if (hat === 2) { c.fillStyle = '#fff'; c.beginPath(); c.arc(-24, -24, 23, .6 * Math.PI, 1.700 * Math.PI); c.arc(0, -38, 25, 1.100 * Math.PI, 1.900 * Math.PI); c.arc(24, -24, 23, 1.300 * Math.PI, .4 * Math.PI); c.closePath(); c.fill(); c.stroke(); box(c, -34, -12, 68, 24, 7); c.fill(); c.stroke() }
    if (hat === 3) { c.fillStyle = shine(c, -48, 10, '#ffc81f'); poly(c, -42, 10, -48, -36, -22, -14, 0, -48, 22, -14, 48, -36, 42, 10); c.fill(); c.stroke(); c.fillStyle = '#f23a52'; dot(c, 0, -4, 8); c.fillStyle = '#3a86ff'; dot(c, -25, 0, 6); dot(c, 25, 0, 6) }
    if (hat === 4) { c.fillStyle = '#22c3b5'; poly(c, -32, 8, 0, -74, 32, 8); c.fill(); c.save(); c.clip(); c.strokeStyle = '#ffd52e'; c.lineWidth = 10; for (const y of [-50, -26, -2]) line(c, -40, y + 10, 40, y - 10); c.restore(); c.stroke(); c.fillStyle = '#ff6fb0'; dot(c, 0, -76, 12); c.stroke() }
    if (hat === 5) { c.fillStyle = '#6a3be0'; c.beginPath(); c.moveTo(-36, 6); c.quadraticCurveTo(-16, -44, 20, -84); c.quadraticCurveTo(18, -40, 36, 6); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, 7, 62, 14, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ffd52e'; star(c, -4, -18, 12); c.fill(); star(c, 12, -46, 7); c.fill() }
    if (hat === 6) { c.fillStyle = '#3a86ff'; c.beginPath(); c.arc(0, 4, 44, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f23a52'; c.beginPath(); c.moveTo(6, -6); c.quadraticCurveTo(66, -12, 76, 10); c.quadraticCurveTo(40, 8, 6, 12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; star(c, -12, -16, 12); c.fill() }
    if (hat === 7) { c.save(); c.translate(26, 0); c.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; dot(c, Math.cos(a) * 17, Math.sin(a) * 17, 12); c.lineWidth = 4; c.stroke() } c.fillStyle = '#ffd52e'; dot(c, 0, 0, 11); c.stroke(); c.restore() }
    if (hat === 8) for (const f of [-1, 1]) { c.fillStyle = col; poly(c, f * 16, 4, f * 46, -42, f * 58, 20); c.fill(); c.stroke(); c.fillStyle = '#ffb3cf'; poly(c, f * 28, -4, f * 44, -24, f * 49, 6); c.fill() }
    if (hat === 9) { c.fillStyle = '#35203f'; c.beginPath(); c.moveTo(-60, 10); c.quadraticCurveTo(-46, -54, 0, -40); c.quadraticCurveTo(46, -54, 60, 10); c.quadraticCurveTo(0, -12, -60, 10); c.fill(); c.stroke(); c.fillStyle = '#fff'; dot(c, 0, -22, 10, 9); c.fillRect(-5, -16, 10, 8); c.fillStyle = '#35203f'; dot(c, -4, -22, 2.600); dot(c, 4, -22, 2.600) }
    c.restore()
  }

  // ---- worlds ----
  const WORLDS = [
    { name: 'Bubblegum Hills', sky: '#ff86bd', top: '#ffd3e8', hill: ['#ff9dca', '#ff7db6', '#f9609f'], path: '#fff3df', a: '#f23a52', b: '#22c3b5', c: '#ffc81f' },
    { name: 'Lemon Lagoon', sky: '#3db8f5', top: '#c8f3ff', hill: ['#8be0f0', '#ffe372', '#ffcf3d'], path: '#fffbe8', a: '#ff8a1e', b: '#3a86ff', c: '#ff6fb0' },
    { name: 'Minty Woods', sky: '#38c6a6', top: '#d2fbe6', hill: ['#8fe9b9', '#5fd48c', '#3fbf6e'], path: '#fff6e0', a: '#ff6fb0', b: '#f23a52', c: '#ffc81f' },
    { name: 'Toffee Canyon', sky: '#ff9a4d', top: '#ffe2ad', hill: ['#ffc074', '#f79b4b', '#e07c38'], path: '#fff3d6', a: '#9a55f2', b: '#f23a52', c: '#22c3b5' },
    { name: 'Grape Galaxy', sky: '#5a35c4', top: '#a87bf0', hill: ['#8f5ce6', '#7443d6', '#5b30b8'], path: '#ffe6fb', a: '#ff6fb0', b: '#ffc81f', c: '#22c3b5', night: true },
    { name: 'Frosting Peaks', sky: '#58a8f0', top: '#e6f7ff', hill: ['#e3f4ff', '#c9e6fb', '#a5d2f5'], path: '#fff', a: '#f23a52', b: '#9a55f2', c: '#22c3b5' },
    { name: 'Cherry Carnival', sky: '#e8385a', top: '#ffb59a', hill: ['#ff8c86', '#f4606c', '#d93f58'], path: '#fff1d6', a: '#ffc81f', b: '#3a86ff', c: '#22c3b5' }
  ]
  const world = n => WORLDS[Math.floor((n - 1) / 10) % WORLDS.length]

  const deco = {
    pop(c, x, y, r, a, b = '#fff') {
      c.fillStyle = '#3a0f2e28'; dot(c, x + r * .2, y + 2, r * .7, r * .18); c.strokeStyle = '#fff'; c.lineWidth = r * .2; line(c, x, y, x, y - r * 1.900); c.strokeStyle = '#0001'; c.lineWidth = r * .07; line(c, x + r * .06, y, x + r * .06, y - r)
      y -= r * 2.400; c.fillStyle = dark(a, .4); dot(c, x, y + r * .1, r); c.fillStyle = a; dot(c, x, y, r); c.strokeStyle = b; c.lineWidth = r * .17; c.beginPath(); for (let t = 0; t < 15; t += .15) c.lineTo(x + Math.cos(t) * t * r * .058, y + Math.sin(t) * t * r * .058); c.stroke()
      c.fillStyle = '#ffffff9a'; dot(c, x - r * .48, y - r * .56, r * .24, r * .12, -.7)
    },
    gum(c, x, y, r, a) {
      c.fillStyle = '#3a0f2e28'; dot(c, x + r * .2, y, r * 1.100, r * .22); c.fillStyle = shine(c, y - r * 1.900, y, a); c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x - r * .95, y - r * 1.900, x, y - r * 1.900); c.quadraticCurveTo(x + r * .95, y - r * 1.900, x + r, y); c.quadraticCurveTo(x, y + r * .3, x - r, y); c.fill()
      c.fillStyle = '#ffffffa0'; for (let i = 0; i < 12; i++) dot(c, x + Math.sin(i * 5.100) * r * .62, y - r * (.25 + (i * .37 % 1.300)), r * .05); dot(c, x - r * .35, y - r * 1.400, r * .2, r * .1, -.7)
    },
    cane(c, x, y, h, a, flip = 1) {
      const p = () => { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.arc(x + flip * h * .22, y - h, h * .22, flip > 0 ? Math.PI : 0, flip > 0 ? .1 : Math.PI - .1, flip < 0); c.stroke() }
      c.fillStyle = '#3a0f2e28'; dot(c, x + h * .06, y, h * .2, h * .05); c.lineCap = 'round'; c.strokeStyle = dark(a, .35); c.lineWidth = h * .2; p(); c.strokeStyle = '#fff'; c.lineWidth = h * .15; p(); c.lineCap = 'butt'; c.strokeStyle = a; c.setLineDash([h * .1, h * .12]); p(); c.setLineDash([]); c.lineCap = 'round'
    },
    cake(c, x, y, s, a, b) {
      c.fillStyle = '#3a0f2e28'; dot(c, x + s * .1, y, s * .8, s * .16); c.fillStyle = shine(c, y - s * .8, y, b); poly(c, x - s * .75, y - s * .75, x + s * .75, y - s * .75, x + s * .55, y, x - s * .55, y); c.fill(); c.strokeStyle = '#ffffff55'; c.lineWidth = s * .09; for (const k of [-.4, 0, .4]) line(c, x + k * s * 1.200, y - s * .7, x + k * s * .9, y - s * .06)
      c.fillStyle = dark(a, .2); dot(c, x, y - s * .75, s * .92, s * .32); c.fillStyle = a; dot(c, x, y - s * .85, s * .9, s * .32); dot(c, x, y - s * 1.180, s * .66, s * .3); dot(c, x, y - s * 1.480, s * .38, s * .25); c.fillStyle = '#f23a52'; dot(c, x, y - s * 1.780, s * .2); c.fillStyle = '#ffffffb0'; dot(c, x - s * .4, y - s * 1.250, s * .15, s * .06, -.5)
    },
    cloud(c, x, y, s, col = '#ffffffd0') { c.fillStyle = col; dot(c, x, y, s, s * .36); dot(c, x - s * .4, y - s * .2, s * .4); dot(c, x + s * .25, y - s * .32, s * .5) }
  }
  function any(c, r, x, y, s, w) {
    const cols = [w.a, w.b, w.c], a = cols[r() * 3 | 0], k = r() * 5 | 0
    if (k < 2) deco.pop(c, x, y, s * .5, a); else if (k === 2) deco.gum(c, x, y, s * .5, a); else if (k === 3) deco.cane(c, x, y, s * 1.500, a, r() < .5 ? 1 : -1); else deco.cake(c, x, y, s * .6, a === '#f23a52' ? '#ff9dca' : a, w.hill[2])
  }
  function sky(c, W, H, w, seed = 3) {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, w.sky); g.addColorStop(1, w.top); c.fillStyle = g; c.fillRect(0, 0, W, H)
    const r = Core.random(seed)
    if (w.night) for (let i = 0; i < W * H / 9000; i++) { c.fillStyle = '#ffffff' + ['60', 'a0', 'e0'][i % 3]; star(c, r() * W, r() * H * .8, 2 + r() * 6, r()); c.fill() }
    c.save(); c.translate(W / 2, H * .5); c.fillStyle = '#ffffff16'; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, W + H, i * TAU / 12, i * TAU / 12 + .24); c.fill() } c.restore()
    for (let i = 0; i < W / 230 + 2; i++) deco.cloud(c, r() * W, H * (.06 + r() * .5), 50 + r() * 60, w.night ? '#ffffff30' : '#ffffffc0')
  }
  /** A landscape that ends at H, for behind the board and the title. */
  function scene(c, W, H, w, seed = 3, clear = 330) {
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); sky(c, W, H, w, seed)
    const r = Core.random(seed + 1)
    w.hill.forEach((col, k) => {
      const y = H - 250 + k * 78
      for (let x = -80 - k * 90; x < W + 200; x += 330) { const hx = x + r() * 70, hr = 200 + r() * 70; c.fillStyle = lite(col, .35); dot(c, hx, y + 130, hr, 150); c.fillStyle = col; dot(c, hx, y + 138, hr, 150) }
      c.fillStyle = col; c.fillRect(0, y + 135, W, 300)
      const mid = W / 2; for (let x = 50; x < W; x += 165 + r() * 90) if (Math.abs(x - mid) > clear) any(c, r, x, y + 128 + r() * 30, 58 + k * 20 + r() * 34, w)
    }); c.restore()
  }

  /** Big sweet-shop lettering. Each word sits on its own arc. */
  function logo(c, x, y, s = 1) {
    c.save(); c.translate(x, y); c.scale(s, s); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'
    const words = [['CANDY', -62, 128, ['#ff5c9d', '#ffb31f', '#58c53a', '#2fa4ff', '#a55cf5']], ['CIRCUIT', 62, 104, ['#fff', '#fff', '#fff', '#fff', '#fff', '#fff', '#fff']]]
    const each = run => { for (const [word, wy, size, cols] of words) { c.font = `${size}px ${FONT}`; const ws = [...word].map(l => c.measureText(l).width + size * .05), all = ws.reduce((a, b) => a + b); let at = -all / 2;[...word].forEach((l, i) => { const mid = at + ws[i] / 2, a = mid / 1150; c.save(); c.translate(mid, wy + Math.abs(mid) ** 2 / 2300); c.rotate(a); run(l, size, cols[i]); c.restore(); at += ws[i] }) } }
    c.strokeStyle = '#4a1a3855'; c.lineWidth = 48; each(l => c.strokeText(l, 0, 16))
    c.strokeStyle = '#8c1450'; c.lineWidth = 46; each(l => c.strokeText(l, 0, 5)); c.strokeStyle = '#e0287a'; c.lineWidth = 34; each(l => c.strokeText(l, 0, 0))
    c.strokeStyle = '#fff'; c.lineWidth = 17; each((l, z, f) => f !== '#fff' && c.strokeText(l, 0, 0))
    each((l, z, f) => { const g = c.createLinearGradient(0, -z * .4, 0, z * .4); if (f === '#fff') { g.addColorStop(0, '#fff'); g.addColorStop(.55, '#fff3a8'); g.addColorStop(1, '#ffb81f') } else { g.addColorStop(0, lite(f, .5)); g.addColorStop(.5, f); g.addColorStop(1, dark(f, .15)) } c.fillStyle = g; c.fillText(l, 0, 0) })
    c.restore()
  }
  return { PARTS, START, WORLDS, world, clean, mascot, scene, sky, any, deco, logo, star, heart, dot, box, mix, lite, dark, FONT }
})()

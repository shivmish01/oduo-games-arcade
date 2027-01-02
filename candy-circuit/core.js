/* Candy Circuit: the rules. No drawing and no browser code, so it also runs in Node for level checks.
 *
 * A bonbon rides one lap of the square belt round the picture. At every row and column it looks inwards:
 * if the nearest block is its own colour, it pops it. With pops left after a lap it takes a seat.
 * Coming back with no seat free loses the level. Clearing every block wins. */
'use strict'
const Core = (() => {
  const SIDE = 568          // belt centre line, in design pixels
  const PIC = 470           // the square that holds the picture
  const EDGE = (SIDE - PIC) / 2
  const LAP = SIDE * 4
  const SPEED = 400, FAST = 1.8, GAP = 82
  const BELT = 5, SEATS = 5, EXTRA_SEATS = 2

  const random = seed => () => {
    seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }

  /** Every place on the belt that faces a row or column, in riding order. */
  function stations(W, H) {
    const S = Math.max(W, H), c = PIC / S, ox = (S - W) / 2, oy = (S - H) / 2, out = []
    const add = (side, at, start, move, count) => out.push({ s: side * SIDE + EDGE + at * c, side, start, move, count })
    for (let x = 0; x < W; x++) add(0, ox + x + .5, (H - 1) * W + x, -W, H)
    for (let y = H - 1; y >= 0; y--) add(1, S - oy - y - .5, y * W + W - 1, -1, W)
    for (let x = W - 1; x >= 0; x--) add(2, S - ox - x - .5, x, W, H)
    for (let y = 0; y < H; y++) add(3, oy + y + .5, y * W, 1, W)
    return out
  }
  const nearest = (cells, st) => {
    for (let i = st.start, n = st.count; n--; i += st.move) if (cells[i]) return i
    return -1
  }
  /** Rides a whole lap at once. Changes cells and ice; returns how many pops were used. */
  function lap(cells, ice, stops, colour, pops) {
    let used = 0
    for (const st of stops) {
      if (used === pops) break
      const i = nearest(cells, st)
      if (i < 0 || cells[i] !== colour) continue
      used++
      if (ice[i]) ice[i] = 0; else cells[i] = null
    }
    return used
  }
  const tryLap = (cells, ice, stops, colour, pops) => lap(cells.slice(), ice.slice(), stops, colour, pops)

  class Game {
    constructor(level) {
      this.W = level.W; this.H = level.H
      this.cells = level.cells.slice(); this.ice = level.ice.slice()
      this.total = this.left = this.cells.reduce((n, c, i) => n + (c ? 1 + this.ice[i] : 0), 0)
      this.stops = stations(this.W, this.H)
      this.lanes = level.lanes.map(l => l.map(b => ({ ...b })))
      this.seats = Array(SEATS).fill(null)
      this.belt = []; this.events = []
      this.state = 'play'; this.finale = false; this.parks = 0; this.stuck = null; this.continued = false; this.seatAdded = false
      this.reveal()
    }
    reveal() { for (const l of this.lanes) if (l[0]) l[0].hidden = false }
    emit(type, data) { this.events.push({ type, ...data }) }
    get beltFull() { return this.belt.length >= BELT }
    get freeSeats() { return this.seats.filter(s => !s).length }
    get queued() { return this.lanes.reduce((n, l) => n + l.length, 0) }

    /** from: 'lane' or 'seat'. Returns the bonbon, or null if it can't go now. */
    launch(from, i) {
      if (this.state !== 'play' || this.beltFull) return null
      const b = from === 'lane' ? this.lanes[i]?.[0] : this.seats[i]
      if (!b) return null
      if (from === 'lane') { this.lanes[i].shift(); this.reveal() } else this.seats[i] = null
      b.s = Math.min(0, ...this.belt.map(o => o.s - GAP)); b.k = 0
      this.belt.push(b)
      this.emit('launch', { b, from, i })
      this.checkFinale()
      return b
    }
    /** Everyone left fits on the belt: they keep riding until the picture is gone. This always wins,
     * because pops and blocks match exactly, so someone can always pop the outermost block. */
    checkFinale() {
      if (this.finale || this.state !== 'play' || this.queued) return
      if (this.belt.length + this.seats.filter(Boolean).length > BELT) return
      this.finale = true
      this.emit('finale')
      this.seats.forEach((b, i) => b && this.launch('seat', i))
    }
    step(dt) {
      if (this.state !== 'play') return
      const move = SPEED * (this.finale ? FAST : 1) * dt
      for (const b of this.belt.slice()) {
        b.s += move
        while (b.k < this.stops.length && this.stops[b.k].s <= b.s && b.n) {
          const st = this.stops[b.k++], i = nearest(this.cells, st)
          if (i < 0 || this.cells[i] !== b.c) continue
          b.n--; this.left--
          const cracked = !!this.ice[i]
          if (cracked) this.ice[i] = 0; else this.cells[i] = null
          this.emit('pop', { b, i, side: st.side, cracked })
        }
        if (!b.n) { this.belt.splice(this.belt.indexOf(b), 1); this.emit('done', { b }); this.checkFinale() }
        else if (b.s >= LAP) {
          if (this.finale) { b.s -= LAP; b.k = 0; continue }
          const seat = this.seats.indexOf(null)
          if (seat < 0) { b.s = LAP; this.stuck = b; this.state = 'lost'; this.emit('lost', { b }); return }
          this.sit(b, seat)
        }
      }
      if (!this.left) { this.state = 'won'; this.emit('won') }
    }
    sit(b, seat) {
      this.belt.splice(this.belt.indexOf(b), 1)
      this.seats[seat] = b; this.parks++
      this.emit('sit', { b, seat })
      this.checkFinale()
    }
    /** The extra life: two more seats, everything else exactly as it was. */
    revive() {
      if (this.state !== 'lost') return false
      for (let i = 0; i < EXTRA_SEATS; i++) this.seats.push(null)
      this.state = 'play'; this.continued = true
      const b = this.stuck; this.stuck = null
      this.sit(b, this.seats.indexOf(null))
      return true
    }
    /** The extra seat: one more, once per level, before things go wrong. Returns true only if it was added. */
    get canAddSeat() { return this.state === 'play' && !this.finale && !this.seatAdded }
    addSeat() {
      if (!this.canAddSeat) return false
      this.seats.push(null); this.seatAdded = true; this.emit('seat', { i: this.seats.length - 1 })
      return true
    }
    /** How many blocks of each colour are left. */
    colours() { const n = {}; for (const c of this.cells) if (c) n[c] = (n[c] || 0) + 1; return n }
    /** The colour bomb: clears a colour. Its bonbons leave too, so pops still match blocks exactly. */
    bomb(colour) {
      if (this.state !== 'play' || !this.cells.includes(colour)) return false
      const cells = [], gone = [], keep = b => { if (b?.c !== colour) return true; gone.push(b); return false }
      this.cells.forEach((c, i) => { if (c === colour) { cells.push(i); this.left -= 1 + this.ice[i]; this.cells[i] = null; this.ice[i] = 0 } })
      this.lanes = this.lanes.map(l => l.filter(keep)); this.belt = this.belt.filter(keep); this.seats = this.seats.map(b => b && keep(b) ? b : null)
      this.reveal(); this.emit('bomb', { colour, cells, gone }); this.checkFinale()
      return true
    }
    get canShuffle() { return this.state === 'play' && this.queued > 1 }
    /** Deals the queue again, with the most useful bonbons in front. Returns true only if it really happened. */
    shuffle(rand = Math.random) {
      if (!this.canShuffle) return false
      const sizes = this.lanes.map(l => l.length), pool = this.lanes.flat()
      for (const b of pool) b.rank = tryLap(this.cells, this.ice, this.stops, b.c, b.n) / b.n + rand() * .2
      pool.sort((a, b) => b.rank - a.rank)
      const next = sizes.map(() => [])
      // Nobody goes missing and no lane grows: each row is filled before the one behind it.
      for (let row = 0; pool.length; row++) sizes.forEach((n, i) => { if (row < n) next[i].push(pool.shift()) })
      this.lanes = next; this.reveal(); this.emit('shuffle')
      return true
    }
  }

  // ---- making and checking levels ----

  /** A player that sends one bonbon at a time. noise 0 always picks the best ride, 1 picks any. */
  function bot(level, noise = 0, rand = random(1)) {
    const cells = level.cells.slice(), ice = level.ice.slice(), stops = stations(level.W, level.H)
    const lanes = level.lanes.map(l => l.slice()), seats = []
    let parks = 0
    for (let turn = 0; turn < 400; turn++) {
      if (!lanes.some(l => l.length) && seats.length <= BELT) return { won: true, parks }
      const options = []
      lanes.forEach((l, i) => l[0] && options.push({ b: l[0], lane: i }))
      seats.forEach((b, i) => options.push({ b, seat: i }))
      for (const o of options) {
        const hits = tryLap(cells, ice, stops, o.b.c, o.b.n)
        o.hits = hits
        o.score = hits === o.b.n ? 1000 + hits : hits / o.b.n * 100 + (o.seat >= 0 && hits ? 60 : 0) - (o.seat >= 0 && !hits ? 500 : 0)
      }
      options.sort((a, b) => b.score - a.score)
      const fair = options.filter(o => o.hits)
      const o = rand() < noise && fair.length ? fair[rand() * fair.length | 0] : options[0]
      if (o.seat >= 0) seats.splice(o.seat, 1); else lanes[o.lane].shift()
      const n = o.b.n - lap(cells, ice, stops, o.b.c, o.b.n)
      if (n) { if (seats.length >= SEATS) return { won: false, parks }; seats.push({ c: o.b.c, n }); parks++ }
    }
    return { won: false, parks }
  }

  /** Turns a picture into a level. Pops always add up to exactly the blocks of each colour. */
  function build(pic, { seed, lanes, ammo, mess = 0, ice = 0, hidden = 0 }) {
    const rand = random(seed), { W, H, cells } = pic, frost = cells.map(c => +(!!c && rand() < ice))
    const count = {}
    cells.forEach((c, i) => { if (c) count[c] = (count[c] || 0) + 1 + frost[i] })
    const pool = []
    for (const c in count) for (let rest = count[c]; rest;) {
      let n = ammo[rand() * ammo.length | 0]
      if (rest - n < 5) n = rest
      pool.push({ c, n }); rest -= n
    }
    // Put them in an order that works, then disturb it a little.
    const work = cells.slice(), wIce = frost.slice(), stops = stations(W, H), order = [], carry = []
    while (pool.length) {
      for (let again = true; again;) {
        again = false
        for (const b of carry) { const h = b.n && lap(work, wIce, stops, b.c, b.n); if (h) { b.n -= h; again = true } }
      }
      let best = 0, top = -1
      pool.forEach((b, i) => { const v = tryLap(work, wIce, stops, b.c, b.n) / b.n + rand() * .15; if (v > top) { top = v; best = i } })
      const [b] = pool.splice(best, 1)
      order.push(b)
      carry.push({ c: b.c, n: b.n - lap(work, wIce, stops, b.c, b.n) })
    }
    for (let i = 0; i < order.length - 1; i++) if (rand() < mess) {
      const j = Math.min(order.length - 1, i + 1 + (rand() * 5 | 0));[order[i], order[j]] = [order[j], order[i]]
    }
    const out = Array.from({ length: lanes }, () => [])
    order.forEach((b, i) => out[i % lanes].push({ id: i, c: b.c, n: b.n, hidden: i >= lanes && rand() < hidden }))
    return { W, H, cells, ice: frost, lanes: out }
  }
  const winRate = (level, noise, tries) => {
    let won = 0
    for (let i = 0; i < tries; i++) won += bot(level, noise, random(i * 97 + 5)).won
    return won / tries
  }
  return { SIDE, PIC, EDGE, LAP, SPEED, GAP, BELT, SEATS, Game, build, bot, winRate, random, stations }
})()
if (typeof module !== 'undefined') module.exports = Core

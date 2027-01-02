/* Candy Circuit: every sound is made here with the Web Audio API. There are no sound files. */
'use strict'
const Sfx = (() => {
  let ctx, out, tune, noise, held = false, timer = 0, beat = 0, next = 0
  const set = { sound: true, music: true, velvet: false }
  const SCALE = [0, 2, 4, 7, 9]
  const hz = n => 262 * 2 ** ((SCALE[n % 5] + 12 * Math.floor(n / 5)) / 12)
  function start() {
    if (ctx) { if (!held && ctx.state !== 'running') ctx.resume(); return }
    const A = window.AudioContext || window.webkitAudioContext
    if (!A) return
    ctx = new A()
    const squash = ctx.createDynamicsCompressor()
    squash.connect(ctx.destination)
    out = ctx.createGain(); out.gain.value = .5; out.connect(squash)
    tune = ctx.createGain(); tune.gain.value = .11; tune.connect(squash)
    noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate)
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    if (held) ctx.suspend()
    timer = setInterval(music, 90)
  }
  function tone(f, { to = f, t = 0, len = .12, vol = .3, type = 'triangle', dest = out } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + t
    o.type = type; o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + len)
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .006); g.gain.exponentialRampToValueAtTime(.0001, at + len)
    o.connect(g).connect(dest); o.start(at); o.stop(at + len + .02)
  }
  function hiss(freq, len, vol, t = 0, q = 1.5) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), at = ctx.currentTime + t
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.0001, at + len)
    s.connect(f).connect(g).connect(out); s.start(at, Math.random() * .3, len)
  }
  // A slow music-box loop, written ahead a little at a time.
  const LOOP = [[0, 7], [4], [7], [4], [2, 9], [5], [9], [5], [1, 8], [4], [8], [6], [0, 7], [3], [5], []]
  function music() {
    if (!set.music || held || ctx.state !== 'running') { next = 0; return }
    if (!next) next = ctx.currentTime + .1
    while (next < ctx.currentTime + .3) {
      for (const n of LOOP[beat % 16]) tone(hz(n + (beat % 64 > 31 ? 1 : 0)), { t: next - ctx.currentTime, len: .8, vol: n > 6 ? .5 : .8, type: 'sine', dest: tune })
      beat++; next += .29
    }
  }
  const play = {
    launch() { tone(210, { to: 620, len: .13, vol: .28 }); hiss(1800, .06, .12) },
    pop(n) {
      if (set.velvet) { const f = hz(n % 15) / 2; tone(f * 1.5, { to: f, len: .17, vol: .42, type: 'sine' }); hiss(420, .09, .2, 0, .8) }
      else { const f = hz(4 + n % 15); tone(f * 1.25, { to: f, len: .09, vol: .2 }); hiss(3200, .035, .12) }
    },
    crack() { hiss(5200, .09, .3, 0, 3); tone(1900, { to: 2600, len: .06, vol: .1 }) },
    sit() { tone(330, { to: 190, len: .12, vol: .3, type: 'sine' }) },
    done() { [0, 2, 4].forEach((n, i) => tone(hz(n + 7), { t: i * .05, len: .16, vol: .17 })) },
    no() { tone(170, { to: 130, len: .12, vol: .26, type: 'square' }) },
    bomb() { tone(150, { to: 34, len: .5, vol: .6, type: 'sine' }); hiss(260, .4, .7, 0, .6); hiss(2400, .18, .25, .03) },
    shuffle() { for (let i = 0; i < 7; i++) hiss(900 + i * 420, .07, .2, i * .045) },
    finale() { for (let i = 0; i < 8; i++) tone(hz(i + 3), { t: i * .05, len: .14, vol: .16 }) },
    win() { [0, 2, 4, 5, 7, 9, 10].forEach((n, i) => tone(hz(n + 5), { t: i * .09, len: .36, vol: .22 })) },
    lose() { [7, 5, 3, 0].forEach((n, i) => tone(hz(n) / 1.5, { t: i * .15, len: .3, vol: .26, type: 'sine' })) },
    tap() { tone(520, { to: 700, len: .05, vol: .14 }) }
  }
  const api = { set, start, hold(v) { held = v; if (ctx) v ? ctx.suspend() : ctx.resume() }, sample() { start(); for (let i = 0; i < 9; i++) setTimeout(() => ctx && play.pop(i), i * 85) } }
  for (const k in play) api[k] = (...a) => { if (ctx && set.sound && !held && ctx.state === 'running') play[k](...a) }
  return api
})()

/* Candy Circuit: the world map. Ten levels to a world, one winding path, and the mascot standing on your level. */
'use strict'
const Home = (() => {
  const $ = id => document.getElementById(id)
  const STEP = 124, TOP = 210, WORLD = TOP + STEP * 10, PAD = 260
  const at = n => Math.floor((n - 1) / 10)
  const nodeX = n => Math.sin(n * .82) * 195
  const nodeY = n => { const f = Math.floor(n), y = k => PAD + at(k) * WORLD + TOP + (k - 1 - at(k) * 10) * STEP + 50; return y(f) + (y(f + 1) - y(f)) * (n - f) }
  const STAR = '<svg viewBox="0 0 24 24"><path d="m12 2.500 2.900 6.200 6.800.8-5 4.700 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.700 6.800-.8z"/></svg>'
  let pick = () => { }, size = { w: 720, k: 1 }, built = '', watcher = null, hop = 0

  function paint(canvas, i) {
    const W = size.w, base = i ? PAD + i * WORLD : 0, H = WORLD + (i ? 0 : PAD), w = Art.WORLDS[i % Art.WORLDS.length], next = Art.WORLDS[(i + 1) % Art.WORLDS.length]
    canvas.width = W * size.k; canvas.height = H * size.k
    const c = canvas.getContext('2d'), r = Core.random(i * 31 + 5), Y = y => H - (y - base); c.scale(size.k, size.k); c.lineJoin = c.lineCap = 'round'
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, w.top); g.addColorStop(.5, w.hill[0]); g.addColorStop(1, w.hill[1]); c.fillStyle = g; c.fillRect(0, 0, W, H)
    for (let y = 90, k = 0; y < H + 260; y += 128, k++) { // rolling hills, far to near, with sweets growing on them
      const left = k % 2, col = Art.mix(w.hill[k % 3], w.hill[(k + 1) % 3], .3), x = left ? W / 2 - 300 - r() * 90 : W / 2 + 300 + r() * 90, rx = W * .3 + 190 + r() * 60
      c.fillStyle = Art.lite(col, .4); Art.dot(c, x, y + 108, rx, 158); c.fillStyle = col; Art.dot(c, x, y + 118, rx, 158)
      c.fillStyle = Art.lite(col, .14); for (let j = 0; j < 7; j++) Art.dot(c, x + (r() - .5) * rx * 1.400, y + 50 + r() * 120, 7 + r() * 16)
      if (w.night) { c.fillStyle = '#ffffffb0'; for (let j = 0; j < 5; j++) { Art.star(c, r() * W, y + r() * 120, 3 + r() * 6); c.fill() } }
      const out = W / 2 - 360
      for (let sx = left ? 40 : W - 40; left ? sx < Math.max(150, out + 60) : sx > W - Math.max(150, out + 60); sx += (left ? 1 : -1) * (120 + r() * 70)) { // never under the path
        const n = (base + H - y - 250 - nodeY(1)) / WORLD * 10 + 1, px = W / 2 + nodeX(Math.max(1, n + i * .3))
        if (Math.abs(sx - px) > 150) Art.any(c, r, sx, y + 40 + r() * 40, 70 + r() * 42, w)
      }
    }
    const road = (width, col, dy, dash) => { c.strokeStyle = col; c.lineWidth = width; c.setLineDash(dash || []); c.beginPath(); for (let n = i * 10 + (i ? 0 : 1); n <= i * 10 + 11; n += .05) c.lineTo(W / 2 + nodeX(n), Y(nodeY(n)) + dy); c.stroke(); c.setLineDash([]) }
    road(74, Art.dark(w.hill[2], .45) + '66', 12); road(70, Art.dark(w.hill[2], .3), 6); road(64, '#fff', 0); road(50, w.path, 0); road(9, Art.mix(w.path, w.hill[2], .55), 0, [1, 24])
    c.fillStyle = Art.dark(next.hill[1], .35); const edge = (dy, col) => { c.fillStyle = col; c.fillRect(0, -4, W, 20 + dy); for (let x = (W / 2) % 64 - 64; x < W + 64; x += 64) Art.dot(c, x, 14 + dy, 33, 30) }
    edge(8, Art.dark(next.hill[1], .35)); edge(0, next.hill[1])
  }
  function build(max, stars) {
    const worlds = Math.max(Math.ceil(Levels.COUNT / 10), at(max + 1) + 1), key = [max, JSON.stringify(stars), worlds, size.w, size.k].join()
    if (key === built) return
    built = key; watcher?.disconnect()
    const land = $('land'); land.style.height = PAD + worlds * WORLD + 'px'
    let html = ''
    for (let i = 0; i < worlds; i++) {
      const w = Art.WORLDS[i % Art.WORLDS.length], open = max >= i * 10
      html += `<section style="bottom:${i ? PAD + i * WORLD : 0}px;height:${WORLD + (i ? 0 : PAD)}px"><canvas data-i="${i}" aria-hidden="true"></canvas></section><h3 style="bottom:${PAD + i * WORLD + 62}px" class="${open ? '' : 'shut'}">${w.name}<small>Levels ${i * 10 + 1} to ${i * 10 + 10}</small></h3>`
      for (let n = i * 10 + 1; n <= i * 10 + 10; n++) {
        const state = n <= max ? 'done' : n === max + 1 ? 'now' : 'lock', s = stars[n] || (n <= max ? 1 : 0)
        html += `<button class="node ${state}${n % 10 === 0 ? ' boss' : ''}" data-n="${n}" style="bottom:${nodeY(n) - 46}px;left:calc(50% + ${nodeX(n).toFixed(1)}px)" ${state === 'lock' ? 'disabled' : ''} aria-label="Level ${n}${state === 'done' ? `, ${s} of 3 stars` : state === 'lock' ? ', locked' : ''}">${n}${state === 'done' ? `<span>${[1, 2, 3].map(k => STAR.replace('<svg', `<svg class="${k <= s ? 'on' : ''}"`)).join('')}</span>` : ''}</button>`
      }
    }
    land.innerHTML = html + '<canvas id="pin" class="ava" data-fit="1" aria-hidden="true"></canvas>'
    watcher = new IntersectionObserver(list => { for (const e of list) { const c = e.target.firstChild; if (e.isIntersecting && !c.done) { c.done = 1; paint(c, +c.dataset.i) } else if (!e.isIntersecting && c.done) { c.done = 0; c.width = 0 } } }, { root: $('map'), rootMargin: '400px' })
    land.querySelectorAll('section').forEach(s => watcher.observe(s))
  }
  const stand = n => { const p = $('pin').style; p.bottom = nodeY(n) + 24 + 'px'; p.left = `calc(50% + ${nodeX(n)}px)` }
  return {
    STAR,
    init(onPick) { pick = onPick; $('land').addEventListener('click', e => { const b = e.target.closest('.node'); if (b) pick(+b.dataset.n) }) },
    resize(w, k) { size = { w, k: Math.min(k, 2) }; if (!$('home').hidden) { built = ''; Home.show(Link.save) } },
    /** from: the level just won, so the mascot walks on from there. Resolves when it has arrived. */
    async show(save, from = 0) {
      $('home').hidden = false
      const now = save.max + 1, mine = ++hop; build(save.max, save.stars)
      const pin = $('pin'); pin.style.transition = 'none'; stand(from || now); pin.dataset.mood = ''
      pin.scrollIntoView({ block: 'center' })
      if (!from) return true
      await new Promise(r => setTimeout(r, 420)); if (mine !== hop) return false
      pin.style.transition = ''; pin.dataset.mood = 'happy'; stand(now); $('land').querySelector(`[data-n="${now}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      await new Promise(r => setTimeout(r, 950)); if (mine !== hop) return false
      pin.dataset.mood = ''; return !$('home').hidden
    },
    hide() { hop++; $('home').hidden = true }
  }
})()

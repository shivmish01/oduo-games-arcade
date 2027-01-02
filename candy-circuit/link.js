/* Candy Circuit: saved progress and everything to do with vplay.gg (rounds, ads, shop, cloud save).
 * Away from vplay.gg, or if its script can't load, the game plays the same without a shop. */
'use strict'
const Link = (() => {
  const V = window.VPlay, KEY = 'candy-circuit', GAME = 'candy-circuit'
  const MIN = 4500 // vplay.gg does not rank rounds under 3 seconds; the rest covers a slow connection
  const local = ['localhost', '127.0.0.1'].includes(location.hostname)
  const read = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) ?? or } catch { return or } }
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { } }

  const me = read(KEY + '.device', null) || Math.random().toString(36).slice(2, 10)
  store(KEY + '.device', me)

  /* Progress. It is built so that joining two copies can never lose or bring back anything:
   *   max       highest level cleared
   *   stars     best stars per level
   *   receipts  every paid boost ever handed over, by receipt
   *   used      boosts used, counted separately by each device
   *   avatar    [change number, colour, wrapper, face, hat, extra]; the highest change number is the newest */
  const tidy = s => ({ v: 1, max: s?.max | 0, stars: { ...s?.stars }, receipts: { ...s?.receipts }, used: { ...s?.used }, avatar: Array.isArray(s?.avatar) ? s.avatar.slice(0, 6) : [0] })
  function merge(a, b) {
    a = tidy(a); b = tidy(b)
    a.max = Math.max(a.max, b.max)
    for (const k in b.stars) a.stars[k] = Math.max(a.stars[k] || 0, b.stars[k])
    Object.assign(a.receipts, b.receipts)
    for (const d in b.used) { const u = a.used[d] = { ...a.used[d] }; for (const k in b.used[d]) u[k] = Math.max(u[k] || 0, b.used[d][k]) }
    if (b.avatar[0] > a.avatar[0] || b.avatar[0] === a.avatar[0] && String(b.avatar) > String(a.avatar)) a.avatar = b.avatar
    return a
  }
  let save = tidy(read(KEY + '.save', null))
  const LIFE = 'boost.life', SHUFFLE = 'boost.shuffle', AVATAR = 'avatar.change', SEAT = 'boost.seat', BOMB = 'boost.bomb'
  const free = { [LIFE]: () => 1, [SHUFFLE]: () => 1 + Math.floor(save.max / 5), [AVATAR]: () => 0, [SEAT]: () => +(save.max >= 5), [BOMB]: () => +(save.max >= 10) } // gifts: one life, a shuffle every 5 levels, and a first seat and bomb to try

  let on = false, items = [], owned = [], coins = 0, began = 0, waiting = 0, queued = 0
  let paused = false, muted = false, buying = false, cb = {}
  const has = n => on && V.feature(n)
  const hold = () => cb.hold?.(paused, paused || muted)

  function keep() {
    save = merge(save, read(KEY + '.save', null)) // another tab may have moved on
    store(KEY + '.save', save)
    if (on) { V.saveCloud(save); V.flush() }
    cb.change?.()
  }
  /** Hands over a paid boost once, saves it, and only then tells vplay.gg it arrived. */
  function deliver(item, receipt) {
    if (!(item in free)) return
    save.receipts[receipt] = item; keep()
    V.finishPurchase(receipt)
  }
  async function connect() {
    const v = await V.init({ gameId: GAME, ...(local && { hostOrigins: [location.origin] }) })
    if (v.mode !== 'vplay') return
    on = true; items = v.items || []; owned = v.entitlements || []; coins = v.vcoins
    V.on('pause', () => { paused = true; hold() }); V.on('resume', () => { paused = false; hold() })
    V.on('mute', () => { muted = true; hold() }); V.on('unmute', () => { muted = false; hold() })
    V.on('entitlements', list => { if (Array.isArray(list)) owned = list; cb.change?.() })
    V.on('vcoins', n => { if (Number.isFinite(n)) coins = n; cb.change?.() })
    V.on('config', () => cb.change?.())
    save = merge(save, v.save); keep()
    for (const p of await V.pendingPurchases()) deliver(p.itemId, p.receipt)
  }
  addEventListener('pagehide', () => on && V.flush())

  const api = {
    LIFE, SHUFFLE, AVATAR, SEAT, BOMB, read, store,
    get save() { return save }, get on() { return on }, get coins() { return coins },
    item: id => items.find(i => i.id === id),
    owns: id => owned.includes(id) || !!items.find(i => i.id === id)?.owned,
    get shop() { return has('purchases') && items.length > 0 },
    get board() { return has('leaderboard') },
    async boot(callbacks) {
      cb = callbacks
      if (V) { V.loading(.3); await Promise.race([connect().catch(() => { }), new Promise(r => setTimeout(r, 4000))]); V.loading(1) }
    },
    showBoard() { if (on) V.showLeaderboard() },

    /** How many of a boost the player has left. */
    count(item) {
      let n = free[item]()
      for (const r in save.receipts) if (save.receipts[r] === item) n++
      for (const d in save.used) n -= save.used[d][item] || 0
      return Math.max(0, n)
    },
    /** Call only after the boost has really worked. */
    spend(item) { const u = save.used[me] ||= {}; u[item] = (u[item] || 0) + 1; keep() },

    /** The first bonbon of a level. Not earlier: it would cut off the ad after the last level. */
    play(level) {
      if (!on) return
      if (waiting) { queued = level; return } // a quick win is still being counted; this round follows it
      if (began) return
      began = Date.now(); V.gameplayStart(); V.level(level)
    },
    leave() { if (waiting) queued = 0; else if (began) { began = 0; V.gameplayStop() } },
    win(level, stars) {
      save.max = Math.max(save.max, level); save.stars[level] = Math.max(save.stars[level] || 0, stars); keep()
      if (!began) return
      queued = 0; clearTimeout(waiting)
      waiting = setTimeout(() => {
        waiting = began = 0; V.win({ score: save.max, level }).catch(() => { })
        if (queued) { const l = queued; queued = 0; api.play(l) }
      }, Math.max(0, MIN - (Date.now() - began)))
    },
    lose(level) { if (began) { began = 0; V.gameOver({ score: save.max, level, reason: 'seats_full' }).catch(() => { }) } },

    /** vplay.gg's own "keep playing?" screen: a video, VCoins, or no thanks. */
    async life() { return on && (await V.continueRun({ itemId: LIFE, title: 'The seats are full!', reward: '2 extra seats, same board' })).continued },
    canAskShuffle: () => on && (V.host?.revision || 0) >= 5 && (V.ads.available('rewarded', 'continue') || has('purchases') && items.some(i => i.id === SHUFFLE)),
    async askShuffle() { return (await V.continueRun({ bonus: true, itemId: SHUFFLE, title: 'Need a better queue?', reward: '1 shuffle' })).continued },
    /** vplay.gg shows its own confirm screen with its own price. One purchase at a time. */
    async buy(id) {
      if (buying) return { status: 'cancelled' }
      buying = true
      const r = await V.purchase(id).catch(() => ({ status: 'error' })).finally(() => buying = false)
      if (r.status === 'purchased') { if (r.receipt) deliver(id, r.receipt); else owned = r.entitlements || [...owned, id]; coins = r.vcoins ?? coins; cb.change?.() }
      return r
    },
    /** Puts on a new look. On vplay.gg that uses one paid change; both are saved in the same step. */
    wear(look) {
      if (on && !api.count(AVATAR)) return false
      save.avatar = [save.avatar[0] + 1, ...look]
      if (on) api.spend(AVATAR); else keep()
      return true
    },
    merge // for the tests
  }
  return api
})()

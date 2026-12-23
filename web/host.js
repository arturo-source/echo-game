// Anfitrión mínimo: presta pantalla, altavoz, teclado y memoria. El juego entero vive en Blood.
(async () => {
  const W = 640, H = 360, STEP = 1 / 60, BLOCK = 1024
  const canvas = document.getElementById('screen')
  const ctx = canvas.getContext('2d', { alpha: false })

  const SPANISH_BIT = 1 << 18
  const spanish = () => (store.get() & SPANISH_BIT) !== 0

  const fail = (e) => {
    const box = document.getElementById('error')
    box.hidden = false
    const why = e && e.message || e
    box.textContent = spanish()
      ? 'Eco se ha detenido: ' + why + '. Recarga la página para seguir.'
      : 'Echo has stopped: ' + why + '. Reload the page to continue.'
    console.error(e)
  }

  const store = {
    get() { try { return Number(localStorage.getItem('echo.save')) || 0 } catch { return 0 } },
    set(v) { try { localStorage.setItem('echo.save', String(v)) } catch { /* sin almacenamiento, sin progreso */ } },
  }

  let echo
  try {
    const b64 = document.getElementById('wasm').textContent.trim()
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
    echo = (await WebAssembly.instantiate(bytes, {})).instance.exports
    echo.__wasm_call_ctors?.()
  } catch (e) { return fail(e) }

  let saved = store.get()
  const game = echo.echo_open(saved)
  const pixels = echo.blood_alloc(W * H * 4, 16) >>> 0
  const sound = echo.blood_alloc(BLOCK * 8, 16) >>> 0
  const image = new ImageData(W, H)

  // ── Mandos ───────────────────────────────────────────────
  const KEYS = {
    ArrowUp: 1, KeyW: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 4, KeyA: 4, ArrowRight: 8, KeyD: 8,
    ShiftLeft: 16, ShiftRight: 16, Space: 32, KeyE: 64, Enter: 256, NumpadEnter: 256,
    Escape: 512, KeyR: 1024, KeyN: 2048, KeyL: 4096,
  }
  const MOUSE = 128
  const down = new Set()
  // Una pulsación más corta que un fotograma no debe perderse.
  let tapped = 0
  let mouse = false, mx = W / 2, my = H / 2

  addEventListener('keydown', (e) => {
    const bit = KEYS[e.code]
    if (!bit || e.ctrlKey || e.metaKey || e.altKey) return
    e.preventDefault()
    down.add(e.code)
    if (!e.repeat) tapped |= bit
    wake()
  })
  addEventListener('keyup', (e) => down.delete(e.code))
  addEventListener('blur', () => { down.clear(); mouse = false })

  const point = (e) => {
    const r = canvas.getBoundingClientRect()
    mx = (e.clientX - r.left) / r.width * W
    my = (e.clientY - r.top) / r.height * H
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    canvas.focus()
    canvas.setPointerCapture(e.pointerId)
    point(e)
    mouse = true
    tapped |= MOUSE
    wake()
  })
  addEventListener('pointermove', point)
  addEventListener('pointerup', () => { mouse = false })
  addEventListener('pointercancel', () => { mouse = false })

  // ── Sonido ───────────────────────────────────────────────
  let audio = null, next = 0
  function wake() {
    try {
      audio ??= new AudioContext({ latencyHint: 'interactive' })
      if (audio.state === 'suspended') audio.resume()
    } catch { /* sin altavoz también se puede jugar */ }
  }
  function feed() {
    if (!audio || audio.state !== 'running') return
    const rate = audio.sampleRate
    if (next < audio.currentTime + 0.01) next = audio.currentTime + 0.03
    while (next < audio.currentTime + 0.07) {
      echo.echo_audio(game, sound, BLOCK, sound + BLOCK * 4, BLOCK, rate)
      const buffer = audio.createBuffer(2, BLOCK, rate)
      buffer.copyToChannel(new Float32Array(echo.memory.buffer, sound, BLOCK), 0)
      buffer.copyToChannel(new Float32Array(echo.memory.buffer, sound + BLOCK * 4, BLOCK), 1)
      const node = audio.createBufferSource()
      node.buffer = buffer
      node.connect(audio.destination)
      node.start(next)
      next += BLOCK / rate
    }
  }

  // ── Pantalla ─────────────────────────────────────────────
  function fit() {
    const s = Math.min(innerWidth / W, innerHeight / H)
    // Con sitio de sobra, píxeles enteros; si no, lo que quepa.
    const k = s >= 2 ? Math.floor(s * devicePixelRatio) / devicePixelRatio : s
    canvas.style.width = Math.round(W * k) + 'px'
    canvas.style.height = Math.round(H * k) + 'px'
  }
  addEventListener('resize', fit)
  fit()
  canvas.focus()

  let last = performance.now(), debt = 0
  function frame(now) {
    try {
      debt = Math.min(debt + (now - last) / 1000, 0.1)
      last = now
      while (debt >= STEP) {
        let bits = tapped | (mouse ? MOUSE : 0)
        for (const code of down) bits |= KEYS[code]
        tapped = 0
        echo.echo_step(game, bits, mx, my)
        debt -= STEP
      }
      echo.echo_paint(game, pixels, W * H)
      image.data.set(new Uint8ClampedArray(echo.memory.buffer, pixels, W * H * 4))
      ctx.putImageData(image, 0, 0)
      feed()
      const s = echo.echo_save(game) >>> 0
      if (s !== saved) store.set(saved = s)
      requestAnimationFrame(frame)
    } catch (e) { fail(e) }
  }
  requestAnimationFrame(frame)
})()

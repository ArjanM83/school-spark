// A short burst of confetti and stars on a full-screen canvas.

const COLORS = ['#ff6fae', '#ffb3d9', '#9b6bff', '#c9b6ff', '#57b8ff', '#4fd8a8', '#ffd45c', '#ff9f43']

type P = { x: number; y: number; vx: number; vy: number; r: number; rot: number; vr: number; c: string; star: boolean; life: number }

export function confetti(amount = 160, origin?: { x: number; y: number }) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const canvas = document.createElement('canvas')
  canvas.className = 'confetti-canvas'
  const dpr = window.devicePixelRatio || 1
  canvas.width = innerWidth * dpr
  canvas.height = innerHeight * dpr
  document.body.appendChild(canvas)
  const g = canvas.getContext('2d')!
  g.scale(dpr, dpr)
  const ox = origin?.x ?? innerWidth / 2
  const oy = origin?.y ?? innerHeight * 0.35
  const parts: P[] = Array.from({ length: amount }, () => {
    const a = Math.random() * Math.PI * 2
    const v = 4 + Math.random() * 9
    return {
      x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6,
      r: 5 + Math.random() * 7, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      c: COLORS[Math.floor(Math.random() * COLORS.length)], star: Math.random() < 0.3, life: 0,
    }
  })
  const star = (r: number) => {
    g.beginPath()
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.45 : r
      const a = (i * Math.PI) / 5 - Math.PI / 2
      g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
    }
    g.closePath()
    g.fill()
  }
  let frame = 0
  const step = () => {
    frame++
    g.clearRect(0, 0, innerWidth, innerHeight)
    for (const p of parts) {
      p.vy += 0.28
      p.vx *= 0.985
      p.x += p.vx
      p.y += p.vy
      p.rot += p.vr
      g.save()
      g.translate(p.x, p.y)
      g.rotate(p.rot)
      g.globalAlpha = Math.max(0, 1 - frame / 170)
      g.fillStyle = p.c
      if (p.star) star(p.r)
      else g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2)
      g.restore()
    }
    if (frame < 170) requestAnimationFrame(step)
    else canvas.remove()
  }
  requestAnimationFrame(step)
}

import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  drawAngle: number
  length: number
  lineWidth: number
  color: string
  alpha: number
  phase: number
  speed: number
}

// Muted Google-palette — vivid enough to read, soft enough to stay calm
const COLORS = [
  '#4285F4',
  '#EA4335',
  '#FBBC05',
  '#34A853',
  '#A8C7FA',
  '#F3A9A4',
  '#FDE293',
  '#A8D5B5',
]

const REPEL_RADIUS = 150
const REPEL_STRENGTH = 6
const VEL_LERP = 0.035   // how fast velocity tracks the flow field
const ANGLE_LERP = 0.07  // how fast the drawn angle follows velocity

function particleCount(): number {
  return window.innerWidth < 768 ? 65 : 160
}

// Layered-sine flow field — no library, gives slow organic curves
function flowAngle(x: number, y: number, t: number, phase: number): number {
  return (
    Math.sin(x / 650 + t * 0.22 + phase) * Math.PI +
    Math.cos(y / 500 + t * 0.17) * Math.PI * 0.55
  )
}

// Shortest-path angle interpolation to avoid 360°→0° snapping
function lerpAngle(from: number, to: number, amt: number): number {
  const diff = ((to - from + Math.PI * 3) % (Math.PI * 2)) - Math.PI
  return from + diff * amt
}

// Fibonacci spiral with center-bias — creates the denser-middle look
function buildParticles(count: number, w: number, h: number): Particle[] {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))
  const maxR = Math.min(w, h) * 0.46
  const cx = w / 2
  const cy = h / 2

  return Array.from({ length: count }, (_, i) => {
    const norm = i / count
    // sqrt bias: low i → near center
    const r = Math.sqrt(norm) * maxR * (0.65 + Math.random() * 0.35)
    const a = i * goldenAngle + (Math.random() - 0.5) * 0.5
    const x = Math.max(0, Math.min(w, cx + r * Math.cos(a)))
    const y = Math.max(0, Math.min(h, cy + r * Math.sin(a)))
    const phase = Math.random() * Math.PI * 2
    const speed = 0.25 + Math.random() * 0.45
    const initAngle = Math.random() * Math.PI * 2

    return {
      x,
      y,
      vx: Math.cos(initAngle) * speed * 0.5,
      vy: Math.sin(initAngle) * speed * 0.5,
      drawAngle: initAngle,
      length: 3 + Math.random() * 9,
      lineWidth: 0.7 + Math.random() * 1.1,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: 0.15 + Math.random() * 0.35,
      phase,
      speed,
    }
  })
}

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef({ x: -9999, y: -9999 })
  const particlesRef = useRef<Particle[]>([])
  const rafRef = useRef<number>(0)
  const startRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    function resize() {
      if (!canvas) return
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      particlesRef.current = buildParticles(
        particleCount(),
        canvas.width,
        canvas.height,
      )
    }

    function onMouseMove(e: MouseEvent) {
      mouseRef.current = { x: e.clientX, y: e.clientY }
    }

    function onMouseLeave() {
      mouseRef.current = { x: -9999, y: -9999 }
    }

    function tick(timestamp: number) {
      if (!canvas || !ctx) return
      if (startRef.current === 0) startRef.current = timestamp
      const t = (timestamp - startRef.current) * 0.001

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.lineCap = 'round'

      const mouse = mouseRef.current

      for (const p of particlesRef.current) {
        // Flow field gives each particle a smooth target direction
        const targetAngle = flowAngle(p.x, p.y, t, p.phase)
        const targetVx = Math.cos(targetAngle) * p.speed
        const targetVy = Math.sin(targetAngle) * p.speed

        // Smoothstep repulsion — no hard edge, fades to zero at radius
        let repelX = 0
        let repelY = 0
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const dist = Math.hypot(dx, dy)
        if (dist < REPEL_RADIUS && dist > 1) {
          const et = dist / REPEL_RADIUS
          const ease = et * et * (3 - 2 * et) // smoothstep
          const force = (1 - ease) * REPEL_STRENGTH / dist
          repelX = dx * force
          repelY = dy * force
        }

        // Lerp velocity toward (flow target + repulsion) — the key to smoothness
        p.vx += (targetVx + repelX - p.vx) * VEL_LERP
        p.vy += (targetVy + repelY - p.vy) * VEL_LERP

        p.x += p.vx
        p.y += p.vy

        // Soft edge wrap
        if (p.x < -20) p.x = canvas.width + 20
        else if (p.x > canvas.width + 20) p.x = -20
        if (p.y < -20) p.y = canvas.height + 20
        else if (p.y > canvas.height + 20) p.y = -20

        // Smoothly rotate the rendered dash toward current velocity
        p.drawAngle = lerpAngle(p.drawAngle, Math.atan2(p.vy, p.vx), ANGLE_LERP)

        // Draw — no save/restore, properties overwritten each iteration
        const cos = Math.cos(p.drawAngle)
        const sin = Math.sin(p.drawAngle)
        const hl = p.length / 2
        ctx.globalAlpha = p.alpha
        ctx.strokeStyle = p.color
        ctx.lineWidth = p.lineWidth
        ctx.beginPath()
        ctx.moveTo(p.x - cos * hl, p.y - sin * hl)
        ctx.lineTo(p.x + cos * hl, p.y + sin * hl)
        ctx.stroke()
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    resize()
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseleave', onMouseLeave)
    window.addEventListener('resize', resize)
    rafRef.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseleave', onMouseLeave)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      aria-hidden="true"
    />
  )
}

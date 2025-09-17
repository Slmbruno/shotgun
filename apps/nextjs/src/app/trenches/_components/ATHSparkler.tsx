"use client"

import React from "react"

import { cn } from "@shotgun/utils"

interface Particle {
  x: number
  y: number
  velocityX: number
  velocityY: number
  age: number
  maxAge: number
  size: number
}

interface ParticleConfig {
  speed: { min: number; max: number }
  angle: { spread: number; direction: number }
  lifetime: { min: number; max: number }
  size: { min: number; max: number }
  spawnRate: number
  gravity: number
}

interface ATHSparklerProps {
  className?: string
  percent: number
  config?: Partial<ParticleConfig>
}

const defaultConfig: ParticleConfig = {
  speed: { min: 0.5, max: 1.0 },
  angle: { spread: Math.PI * 0.4, direction: -Math.PI / 2 },
  lifetime: { min: 60, max: 160 },
  size: { min: 0.5, max: 2 },
  spawnRate: 0.9,
  gravity: 0.01,
}

// This is going to be replaced with a CSS animation when I figure out how to make it work properly

const ATHSparkler: React.FC<ATHSparklerProps> = ({ className, percent, config }) => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const animationRef = React.useRef<number | null>(null)
  const particlesRef = React.useRef<Particle[]>([])
  const flameIntensityRef = React.useRef<number>(1)

  const particleConfig = React.useMemo(() => {
    return { ...defaultConfig, ...config }
  }, [config])

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const canvasWidth = 128
    const canvasHeight = 128
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1)

    canvas.width = canvasWidth * pixelRatio
    canvas.height = canvasHeight * pixelRatio
    canvas.style.width = `${canvasWidth}px`
    canvas.style.height = `${canvasHeight}px`
    ctx.scale(pixelRatio, pixelRatio)

    const origin = { x: canvasWidth / 2, y: canvasHeight / 2 }

    const drawStaticGlow = (ctx: CanvasRenderingContext2D) => {
      const gradient = ctx.createRadialGradient(origin.x, origin.y, 0, origin.x, origin.y, 8)
      gradient.addColorStop(0, "rgba(255, 215, 0, 0.8)")
      gradient.addColorStop(0.5, "rgba(255, 215, 0, 0.4)")
      gradient.addColorStop(1, "rgba(255, 215, 0, 0)")

      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(origin.x, origin.y, 8, 0, Math.PI * 2)
      ctx.fill()
    }

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (prefersReducedMotion) {
      drawStaticGlow(ctx)
      return
    }

    const createParticle = (): Particle => {
      const angle =
        (Math.random() - 0.5) * particleConfig.angle.spread + particleConfig.angle.direction
      const speed =
        particleConfig.speed.min +
        Math.random() * (particleConfig.speed.max - particleConfig.speed.min)

      return {
        x: origin.x + (Math.random() - 0.5) * 2,
        y: origin.y,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        age: 0,
        maxAge:
          particleConfig.lifetime.min +
          Math.random() * (particleConfig.lifetime.max - particleConfig.lifetime.min),
        size:
          particleConfig.size.min +
          Math.random() * (particleConfig.size.max - particleConfig.size.min),
      }
    }

    const updateParticles = () => {
      const particles = particlesRef.current

      if (Math.random() < particleConfig.spawnRate) {
        particles.push(createParticle())
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i]
        if (!particle) continue

        particle.x += particle.velocityX
        particle.y += particle.velocityY
        particle.velocityY += particleConfig.gravity
        particle.velocityX *= 0.995
        particle.age++

        if (
          particle.age >= particle.maxAge ||
          particle.x < -5 ||
          particle.x > canvasWidth + 5 ||
          particle.y < -10 ||
          particle.y > canvasHeight + 5
        ) {
          particles.splice(i, 1)
        }
      }
    }

    const render = () => {
      ctx.clearRect(0, 0, canvasWidth, canvasHeight)

      flameIntensityRef.current += (Math.random() - 0.5) * 0.3
      flameIntensityRef.current = Math.max(0.7, Math.min(1.3, flameIntensityRef.current))

      const baseRadius = 3 * flameIntensityRef.current
      const glowRadius = 6 * flameIntensityRef.current

      const outerGradient = ctx.createRadialGradient(
        origin.x,
        origin.y,
        0,
        origin.x,
        origin.y,
        glowRadius
      )
      outerGradient.addColorStop(0, `rgba(255, 215, 0, ${0.8 * flameIntensityRef.current})`)
      outerGradient.addColorStop(0.3, `rgba(255, 180, 0, ${0.6 * flameIntensityRef.current})`)
      outerGradient.addColorStop(0.7, `rgba(255, 120, 0, ${0.3 * flameIntensityRef.current})`)
      outerGradient.addColorStop(1, "rgba(255, 80, 0, 0)")

      ctx.fillStyle = outerGradient
      ctx.beginPath()
      ctx.arc(origin.x, origin.y, glowRadius, 0, Math.PI * 2)
      ctx.fill()

      const innerGradient = ctx.createRadialGradient(
        origin.x,
        origin.y,
        0,
        origin.x,
        origin.y,
        baseRadius
      )
      innerGradient.addColorStop(0, `rgba(255, 255, 200, ${0.9 * flameIntensityRef.current})`)
      innerGradient.addColorStop(0.5, `rgba(255, 215, 0, ${0.8 * flameIntensityRef.current})`)
      innerGradient.addColorStop(1, `rgba(255, 180, 0, ${0.4 * flameIntensityRef.current})`)

      ctx.fillStyle = innerGradient
      ctx.beginPath()
      ctx.arc(origin.x, origin.y, baseRadius, 0, Math.PI * 2)
      ctx.fill()

      ctx.globalCompositeOperation = "lighter"
      particlesRef.current.forEach((particle) => {
        const lifeRatio = 1 - particle.age / particle.maxAge
        const alpha = lifeRatio * 0.8

        const r = 255
        const g = Math.floor(215 + (255 - 215) * lifeRatio * 0.5)
        const b = Math.floor(0 + 200 * lifeRatio * lifeRatio)

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size * lifeRatio, 0, Math.PI * 2)
        ctx.fill()
      })
      ctx.globalCompositeOperation = "source-over"
    }

    const animate = () => {
      updateParticles()
      render()
      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      particlesRef.current = []
    }
  }, [particleConfig])

  return (
    <canvas
      ref={canvasRef}
      className={cn(
        "pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2",
        className
      )}
      style={{ left: `${percent}%` }}
      aria-hidden="true"
    />
  )
}

export default ATHSparkler

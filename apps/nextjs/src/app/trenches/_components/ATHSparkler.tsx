"use client"

import React, { useEffect, useState } from "react"

import { cn } from "@shotgun/utils"

type ATHSparklerProps = {
  percent: number
  className?: string
}

type Sparkle = {
  id: number
  color: { h: number; s: string; l: string }
  speed: number
  delay: number
  rotation: string
  travel: number
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomFloat(min: number, max: number) {
  return Math.random() * (max - min) + min
}

function randomColor() {
  return {
    h: randomInt(35, 55),
    s: "100%",
    l: "60%",
  }
}

const MAX_SPARKLES = 40

const ATHSparkler: React.FC<ATHSparklerProps> = ({ percent, className }) => {
  const [sparkles, setSparkles] = useState<Sparkle[]>([])

  useEffect(() => {
    setSparkles(
      Array.from({ length: MAX_SPARKLES }).map((_, i) => ({
        id: i,
        color: randomColor(),
        speed: randomFloat(0.1, 0.3),
        delay: Math.random() * 2 + (i * 2) / MAX_SPARKLES,
        rotation: `${randomInt(180, 0)}deg`,
        travel: randomInt(20, 35),
      }))
    )
  }, [])

  return (
    <div
      className={cn(
        "pointer-events-none absolute z-10 flex h-full w-8 items-center overflow-visible",
        "top-0",
        className
      )}
      style={{
        left: `${percent}%`,
        transform: "translate(-50%, 0)",
      }}
      aria-hidden="true"
    >
      {sparkles.map((sparkle) => (
        <div
          key={sparkle.id}
          className={cn(
            "absolute top-1/2 left-1/2",
            "animate-[sparkler_calc(var(--speed)*_1s)_ease_calc(var(--delay)*_-1s)_infinite]"
          )}
          style={
            {
              "--h": sparkle.color.h,
              "--s": sparkle.color.s,
              "--l": sparkle.color.l,
              "--speed": sparkle.speed,
              "--delay": sparkle.delay,
              "--rotation": sparkle.rotation,
              "--travel": sparkle.travel,
              boxShadow: "0 0 6px 1px hsl(var(--h), var(--s), var(--l))",
              width: 3,
              height: 3,
              background: "#fff",
              borderRadius: "100%",
              transform: "translate(-50%, -50%) rotate(var(--rotation)) translate(0, 0)",
            } as React.CSSProperties
          }
        ></div>
      ))}
    </div>
  )
}

export default ATHSparkler

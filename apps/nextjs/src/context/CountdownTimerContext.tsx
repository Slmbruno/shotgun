"use client"

import React, { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import { useAccountStore } from "@shotgun/zustand"

interface CountdownTimerContextType {
  timeLeft: number
  isActive: boolean
  formatTime: (seconds: number) => string
  startTimer: () => void
  stopTimer: () => void
  completeFirstTrade: () => void
}

const CountdownTimerContext = createContext<CountdownTimerContextType | null>(null)

interface CountdownTimerProviderProps {
  children: ReactNode
}

const TIMER_DURATION = 60 * 60 // 1 hour in seconds

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60

  return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`
}

export const CountdownTimerProvider: React.FC<CountdownTimerProviderProps> = ({ children }) => {
  const [timeLeft, setTimeLeft] = useState(0)
  const [isActive, setIsActive] = useState(false)

  const profile = useAccountStore((s) => s.profile)

  const firstTradeCompleted = useAccountStore((s) => s.firstTradeCompleted)
  const { setFirstTradeCompleted } = useAccountStore((s) => s.actions)

  const timerExpiry = useMemo(() => {
    if (!profile?.created_at) return null

    return new Date(profile.created_at).getTime() + TIMER_DURATION * 1000
  }, [profile?.created_at])

  const shouldTimerRun = useMemo(() => {
    return Boolean(timerExpiry && !firstTradeCompleted)
  }, [timerExpiry, firstTradeCompleted])

  const startTimer = () => {
    setIsActive(true)
  }

  const stopTimer = () => {
    setIsActive(false)
    setTimeLeft(0)
  }

  const completeFirstTrade = () => {
    setFirstTradeCompleted(true)
    setIsActive(false)
    setTimeLeft(0)
    toast.success(
      "🎉 First trade completed! You've unlocked 5% additional cashback on all trades!",
      { duration: 5000 }
    )
  }

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    const checkAndUpdateTimer = () => {
      if (!shouldTimerRun || !timerExpiry) {
        setIsActive(false)
        setTimeLeft(0)
        return 0
      }

      const now = Date.now()
      const remaining = Math.max(0, Math.floor((timerExpiry - now) / 1000))

      setTimeLeft(remaining)
      setIsActive(remaining > 0)

      return remaining
    }

    const remaining = checkAndUpdateTimer()

    if (shouldTimerRun && remaining > 0) {
      interval = setInterval(checkAndUpdateTimer, 1000)
    }

    return () => {
      if (interval) {
        clearInterval(interval)
      }
    }
  }, [shouldTimerRun, timerExpiry])

  return (
    <CountdownTimerContext.Provider
      value={{
        timeLeft,
        isActive,
        startTimer,
        stopTimer,
        formatTime,
        completeFirstTrade,
      }}
    >
      {children}
    </CountdownTimerContext.Provider>
  )
}

export const useCountdownTimerContext = (): CountdownTimerContextType => {
  const context = useContext(CountdownTimerContext)

  if (!context) {
    throw new Error("useCountdownTimerContext must be used within a CountdownTimerProvider")
  }

  return context
}

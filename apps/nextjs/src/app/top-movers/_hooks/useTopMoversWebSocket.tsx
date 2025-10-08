"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"
import * as Ably from "ably"
import { useAbly } from "ably/react"

import { MarketCapTier, TokensByTier, TopMoverData } from "@shotgun/types/top-movers"
import { useAblyConnectionStore, useAccountStore } from "@shotgun/zustand"

import { getMarketCapTier } from "~/app/trenches/utils"
import useTopMoversStore from "./useTopMoversStore"

type WebSocketMessage = {
  room: string
  type: "tokens_leaderboard"
  data: TopMoverData[]
}

const WebSocketClientContext = createContext<{
  tokensByTier: TokensByTier
  pause: (tier: MarketCapTier) => void
  resume: () => void
  isPaused: MarketCapTier | null
} | null>(null)

export const TopMoversWebSocketProvider = ({ children }: { children: React.ReactNode }) => {
  const [isPaused, setIsPaused] = useState<MarketCapTier | null>(null)

  const isJoinedRef = useRef(false)
  const channelRef = useRef<Ably.RealtimeChannel | null>(null)

  const tokensByTier = useTopMoversStore((s) => s.tokensByTier)
  const isInitialized = useTopMoversStore((s) => s.isInitialized)
  const isInitializing = useTopMoversStore((s) => s.isInitializing)
  const decayTokenScores = useTopMoversStore((s) => s.actions.decayTokenScores)
  const updateTokensByTier = useTopMoversStore((s) => s.actions.updateTokensByTier)
  const updateTokensInPlace = useTopMoversStore((s) => s.actions.updateTokensInPlace)
  const initializeStore = useTopMoversStore((s) => s.actions.initializeStore)
  const resetInitialization = useTopMoversStore((s) => s.actions.resetInitialization)
  const sortTier = useTopMoversStore((s) => s.actions.sortTier)

  const isPausedRef = useRef(isPaused)
  const tokensByTierRef = useRef(tokensByTier)
  const updateTokensByTierRef = useRef(updateTokensByTier)
  const updateTokensInPlaceRef = useRef(updateTokensInPlace)

  useEffect(() => {
    isPausedRef.current = isPaused
  }, [isPaused])

  useEffect(() => {
    tokensByTierRef.current = tokensByTier
  }, [tokensByTier])

  useEffect(() => {
    updateTokensByTierRef.current = updateTokensByTier
  }, [updateTokensByTier])

  useEffect(() => {
    updateTokensInPlaceRef.current = updateTokensInPlace
  }, [updateTokensInPlace])

  useEffect(() => {
    const interval = setInterval(() => {
      if (isPausedRef.current === null) {
        decayTokenScores()
      }
    }, 5000)
    return () => clearInterval(interval)
  }, [decayTokenScores])

  const client = useAbly()
  const connectionState = useAblyConnectionStore((s) => s.connectionState)

  const authToken = useAccountStore((s) => s.authToken)

  useEffect(() => {
    if (!isInitialized && !isInitializing) {
      void initializeStore()
    }
  }, [isInitialized, isInitializing, initializeStore, authToken])

  useEffect(() => {
    return () => {
      resetInitialization()
    }
  }, [resetInitialization])

  const pause = (tier: MarketCapTier) => {
    isPausedRef.current = tier
    setIsPaused(tier)
  }

  const resume = () => {
    const previouslyPausedTier = isPausedRef.current
    isPausedRef.current = null
    setIsPaused(null)

    if (previouslyPausedTier) {
      sortTier(previouslyPausedTier)
    }
  }

  const isTierPaused = (tier: MarketCapTier): boolean => {
    return isPausedRef.current === tier
  }

  const onWSMessage = useCallback((data: WebSocketMessage) => {
    const { data: tokens } = data

    const pausedTokens: Record<string, TopMoverData> = {}
    const regularTokens: TopMoverData[] = []

    tokens.forEach((token) => {
      const tier = getMarketCapTier(token.market_cap)
      if (isTierPaused(tier)) {
        pausedTokens[token.token_address] = token
      } else {
        regularTokens.push(token)
      }
    })

    if (Object.keys(pausedTokens).length > 0) {
      updateTokensInPlaceRef.current(pausedTokens)
    }

    if (regularTokens.length > 0) {
      updateTokensByTierRef.current(regularTokens, isPausedRef.current)
    }
  }, [])

  const joinChannel = useCallback(() => {
    if (isJoinedRef.current) return

    const channel = client.channels.get("tokens_leaderboard")
    channelRef.current = channel

    void channel.subscribe((ablyMessage: Ably.Message) => {
      onWSMessage({
        room: "tokens_leaderboard",
        type: "tokens_leaderboard",
        data: ablyMessage.data as TopMoverData[],
      })
    })

    isJoinedRef.current = true
  }, [client, onWSMessage])

  useEffect(() => {
    if (connectionState === "connected" && isInitialized) {
      joinChannel()
    }
  }, [connectionState, isInitialized, joinChannel])

  useEffect(() => {
    return () => {
      if (channelRef.current) {
        const channel = channelRef.current

        if (channel.state === "attached") {
          channel.unsubscribe()
          void channel.detach()
        }

        channelRef.current = null
      }
      isJoinedRef.current = false
    }
  }, [])

  return (
    <WebSocketClientContext.Provider value={{ tokensByTier, pause, resume, isPaused }}>
      {children}
    </WebSocketClientContext.Provider>
  )
}

export const useTopMoversWebSocket = () => {
  const context = useContext(WebSocketClientContext)

  if (!context) {
    throw new Error("useTopMoversWebSocket must be used within a TopMoversWebSocketProvider")
  }
  return context
}

export default useTopMoversWebSocket

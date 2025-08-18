import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"
import * as Ably from "ably"
import { useAbly } from "ably/react"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"
import useTrenchesStore from "./useTrenchesStore"

type WebSocketMessage = {
  room: string
  type: "trenches"
  data: TrenchData[]
}

const WebSocketClientContext = createContext<{
  trenches: Record<string, TrenchData>
  pause: (trenchType: CurveStatus) => void
  resume: () => void
  isPaused: CurveStatus | null
} | null>(null)

export const TrenchesWebSocketClientProvider = ({ children }: { children: React.ReactNode }) => {
  const [isPaused, setIsPaused] = useState<CurveStatus | null>(null)
  const [tempTrenches, setTempTrenches] = useState<Record<string, TrenchData>>({})

  const isJoinedRef = useRef(false)
  const channelRef = useRef<Ably.RealtimeChannel | null>(null)

  // Log WebSocket provider renders
  console.log("🌐 TrenchesWebSocketClientProvider render", {
    isPaused,
    tempTrenchesCount: Object.keys(tempTrenches).length,
  })

  const trenches = useTrenchesStore((s) => s.trenches)
  const isInitialized = useTrenchesStore((s) => s.isInitialized)
  const isInitializing = useTrenchesStore((s) => s.isInitializing)
  const updateTrenches = useTrenchesStore((s) => s.actions.updateTrenches)
  const initializeStore = useTrenchesStore((s) => s.actions.initializeStore)

  // Keep refs in sync with state to avoid stale closures in websocket callback
  const isPausedRef = useRef(isPaused)
  const trenchesRef = useRef(trenches)
  const updateTrenchesRef = useRef(updateTrenches)

  useEffect(() => {
    console.log("⏸️ isPaused ref update:", isPaused)
    isPausedRef.current = isPaused
  }, [isPaused])

  useEffect(() => {
    console.log("📊 trenches ref update, count:", Object.keys(trenches).length)
    trenchesRef.current = trenches
  }, [trenches])

  useEffect(() => {
    console.log("🔄 updateTrenches ref update")
    updateTrenchesRef.current = updateTrenches
  }, [updateTrenches])

  const client = useAbly()

  const authToken = useAccountStore((s) => s.authToken)

  useEffect(() => {
    console.log("🏪 Store initialization check:", {
      isInitialized,
      isInitializing,
      hasAuthToken: !!authToken,
    })
    if (!isInitialized && !isInitializing) {
      console.log("🚀 Initializing store...")
      void initializeStore(env.NEXT_PUBLIC_API_URL, authToken)
    }
  }, [isInitialized, isInitializing, initializeStore, authToken])

  const pause = (trenchType: CurveStatus) => {
    isPausedRef.current = trenchType
    setIsPaused(trenchType)
  }

  const resume = () => {
    updateTrenchesRef.current(tempTrenches)
    setTempTrenches({})
    isPausedRef.current = null
    setIsPaused(null)
  }

  const isCurvePaused = (curve_status: CurveStatus): boolean => {
    return isPausedRef.current === curve_status
  }

  const onWSMessage = useCallback((data: WebSocketMessage) => {
    console.log("📨 WebSocket message received", {
      dataCount: data.data.length,
      isPaused: isPausedRef.current,
    })
    const { data: payload } = data

    const pausedItems: Record<string, TrenchData> = {}
    const regularItems: Record<string, TrenchData> = {}

    payload.forEach((updatedToken) => {
      const currentToken = trenchesRef.current[updatedToken.token_address]

      function addToPausedItems(token: TrenchData) {
        pausedItems[token.token_address] = token
      }

      function addToRegularItems(token: TrenchData) {
        regularItems[token.token_address] = token
      }

      // no previous token state existed
      if (!currentToken) {
        if (isCurvePaused(updatedToken.curve_status)) {
          return addToPausedItems(updatedToken)
        }

        return addToRegularItems(updatedToken)
      }

      // we already have a token
      if (!isCurvePaused(updatedToken.curve_status) && !isCurvePaused(currentToken.curve_status)) {
        return addToRegularItems(updatedToken)
      }

      // either current or updated token curve is paused
      if (updatedToken.curve_status !== currentToken.curve_status) {
        return addToPausedItems(updatedToken)
      }

      // curve is paused and current curve == updated curve
      if (isPausedRef.current !== CurveStatus.GRADUATING) {
        return addToRegularItems(updatedToken)
      }

      // curve is GRADUATING
      if (currentToken.curve_percent !== updatedToken.curve_percent) {
        // this will change order so we have to add to paused items
        return addToPausedItems(updatedToken)
      }

      return addToRegularItems(updatedToken)
    })

    if (Object.keys(pausedItems).length > 0) {
      console.log("⏸️ Adding paused items:", Object.keys(pausedItems).length)
      setTempTrenches((prev) => ({ ...prev, ...pausedItems }))
    }

    if (Object.keys(regularItems).length > 0) {
      console.log("✅ Updating regular items:", Object.keys(regularItems).length)
      updateTrenchesRef.current(regularItems)
    }
  }, [])

  const joinChannel = useCallback(() => {
    if (isJoinedRef.current) return

    const channel = client.channels.get("trenches")
    channelRef.current = channel

    void channel.subscribe((ablyMessage: Ably.Message) => {
      onWSMessage({
        room: "trenches",
        type: "trenches",
        data: ablyMessage.data as TrenchData[],
      })
    })

    isJoinedRef.current = true
  }, [client, onWSMessage])

  useEffect(() => {
    console.log("🔗 WebSocket connection check:", {
      connectionState: client.connection.state,
      isInitialized,
      isJoined: isJoinedRef.current,
    })
    if (client.connection.state === "connected" && isInitialized) {
      console.log("📡 Joining channel...")
      joinChannel()
    }
  }, [client.connection.state, isInitialized, joinChannel])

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
    <WebSocketClientContext.Provider value={{ trenches, pause, resume, isPaused }}>
      {children}
    </WebSocketClientContext.Provider>
  )
}

const useTrenchesWebSocketClient = () => {
  const context = useContext(WebSocketClientContext)

  if (!context) {
    throw new Error(
      "useTrenchesWebSocketClient must be used within a TrenchesWebSocketClientProvider"
    )
  }

  return context
}

export default useTrenchesWebSocketClient

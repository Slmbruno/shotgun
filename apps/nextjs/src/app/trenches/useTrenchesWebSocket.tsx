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

  // Keep ref in sync with state to avoid stale closures in websocket callback
  const isPausedRef = useRef(isPaused)

  useEffect(() => {
    isPausedRef.current = isPaused
  }, [isPaused])

  const trenches = useTrenchesStore((s) => s.trenches)
  const isInitialized = useTrenchesStore((s) => s.isInitialized)
  const isInitializing = useTrenchesStore((s) => s.isInitializing)
  const updateTrenches = useTrenchesStore((s) => s.actions.updateTrenches)
  const initializeStore = useTrenchesStore((s) => s.actions.initializeStore)

  const client = useAbly()

  const authToken = useAccountStore((s) => s.authToken)

  useEffect(() => {
    if (!isInitialized && !isInitializing) {
      void initializeStore(env.NEXT_PUBLIC_API_URL, authToken)
    }
  }, [isInitialized, isInitializing, initializeStore, authToken])

  const pause = (trenchType: CurveStatus) => {
    setIsPaused(trenchType)
  }

  const resume = () => {
    updateTrenches(tempTrenches)
    setTempTrenches({})
    setIsPaused(null)
  }

  const onWSMessage = useCallback(
    (data: WebSocketMessage) => {
      const { data: payload } = data

      const pausedItems: Record<string, TrenchData> = {}
      const regularItems: Record<string, TrenchData> = {}

      payload.forEach((item) => {
        if (isPausedRef.current && item.curve_status === isPausedRef.current) {
          pausedItems[item.token_address] = item
        } else {
          regularItems[item.token_address] = item
        }
      })

      if (Object.keys(pausedItems).length > 0) {
        Object.entries(pausedItems).forEach(([tokenAddress, item]) => {
          setTempTrenches((prev) => ({ ...prev, [tokenAddress]: item }))
        })
      }

      if (Object.keys(regularItems).length > 0) {
        updateTrenches(regularItems)
      }
    },
    [updateTrenches]
  )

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
    if (client.connection.state === "connected" && isInitialized) {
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

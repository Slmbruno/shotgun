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

      payload.forEach((updatedToken) => {
        const currentToken = trenches[updatedToken.token_address]

        // Not paused
        if (isPausedRef.current === null) {
          regularItems[updatedToken.token_address] = updatedToken
          return
        }

        const tokenBelongsToPausedTrench = updatedToken.curve_status === isPausedRef.current

        if (tokenBelongsToPausedTrench) {
          const tokenHasChangedStatus = currentToken?.curve_status !== updatedToken.curve_status

          if (!currentToken || tokenHasChangedStatus) {
            pausedItems[updatedToken.token_address] = updatedToken
            return
          }

          // Special case for Graduating trench since the sorting is based on curve_percent which can change
          if (isPausedRef.current === CurveStatus.GRADUATING) {
            if (currentToken.curve_percent !== updatedToken.curve_percent) {
              pausedItems[updatedToken.token_address] = updatedToken
            } else {
              regularItems[updatedToken.token_address] = updatedToken
            }
            return
          }

          // Token is on the paused trench and has not changed status
          regularItems[updatedToken.token_address] = updatedToken
        } else {
          if (!currentToken) {
            regularItems[updatedToken.token_address] = updatedToken
            return
          }

          switch (isPausedRef.current) {
            case CurveStatus.LATEST:
              regularItems[updatedToken.token_address] = updatedToken
              break
            case CurveStatus.GRADUATING:
              if (updatedToken.curve_status === CurveStatus.GRADUATING) {
                // Token is changing trenches
                pausedItems[updatedToken.token_address] = updatedToken
              } else {
                regularItems[updatedToken.token_address] = updatedToken
              }
              break
            case CurveStatus.GRADUATED:
              if (updatedToken.curve_status === CurveStatus.GRADUATED) {
                // Token is changing trenches
                pausedItems[updatedToken.token_address] = updatedToken
              } else {
                regularItems[updatedToken.token_address] = updatedToken
              }
              break
            default:
              regularItems[updatedToken.token_address] = updatedToken
              break
          }

          return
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
    [trenches, updateTrenches]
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

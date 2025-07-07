import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import useWebSocket, { ReadyState } from "react-use-websocket"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"

import { env } from "~/env"

type WebSocketMessage =
  | {
      room: string
      type: "data"
      data: TrenchData
    }
  | {
      room: string
      type: "joined"
      data: TrenchData[]
    }

const WebSocketClientContext = createContext<{
  isLoading: boolean
  readyState: ReadyState
  isPaused: CurveStatus | null
  pause: (trenchType: CurveStatus) => void
  resume: () => void
} | null>(null)

export const WebSocketClientProvider = ({ children }: { children: React.ReactNode }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [isPaused, setIsPaused] = useState<CurveStatus | null>(null)
  const [tempTrenches, setTempTrenches] = useState<Record<string, TrenchData>>({})

  const queryClient = useQueryClient()

  const { sendJsonMessage, readyState, lastMessage } = useWebSocket(env.NEXT_PUBLIC_WS_URL, {
    shouldReconnect: () => true,
    reconnectInterval: 3000,
    reconnectAttempts: 10,
  })

  const handlePause = useCallback((trenchType: CurveStatus) => {
    setIsPaused(trenchType)
  }, [])

  const handleResume = useCallback(() => {
    queryClient.setQueryData<Record<string, TrenchData>>(["trenches"], (old) => {
      return {
        ...old,
        ...tempTrenches,
      }
    })
    setTempTrenches({})
    setIsPaused(null)
  }, [queryClient, tempTrenches])

  const onWSMessage = useCallback(
    (data: WebSocketMessage) => {
      if (isLoading) setIsLoading(false)

      const { data: payload, type } = data

      switch (type) {
        case "joined": {
          const trenches: Record<string, TrenchData> = {}
          payload.forEach((token) => (trenches[token.token_address] = token))
          queryClient.setQueryData(["trenches"], trenches)
          break
        }
        case "data": {
          if (isPaused && payload.curve_status === isPaused) {
            queryClient.setQueryData<Record<string, TrenchData>>(["trenches"], (old) => {
              if (!old) return

              if (!old[payload.token_address]) {
                setTempTrenches((prev) => ({ ...prev, [payload.token_address]: payload }))
              } else {
                return { ...old, [payload.token_address]: payload }
              }
            })

            break
          }

          queryClient.setQueryData<Record<string, TrenchData>>(["trenches"], (old) => {
            if (!old) return { [payload.token_address]: payload }
            return {
              ...old,
              [payload.token_address]: payload,
            }
          })
          break
        }
        default:
          console.error("Unknown message type:", type)
          break
      }
    },
    [isLoading, queryClient, isPaused]
  )

  useEffect(() => {
    if (lastMessage?.data) {
      try {
        const data = JSON.parse(lastMessage.data as string) as WebSocketMessage
        onWSMessage(data)
      } catch (error: unknown) {
        console.error(
          "Failed to parse WebSocket message:",
          error instanceof Error ? error.message : String(error)
        )
      }
    }
  }, [lastMessage, onWSMessage])

  useEffect(() => {
    if (readyState === ReadyState.OPEN) {
      sendJsonMessage({
        type: "join",
        room: "trenches",
      })
    }
  }, [readyState, sendJsonMessage])

  const contextValue = useMemo(
    () => ({
      isLoading,
      readyState,
      isPaused,
      pause: handlePause,
      resume: handleResume,
    }),
    [isLoading, readyState, handlePause, handleResume, isPaused]
  )

  return (
    <WebSocketClientContext.Provider value={contextValue}>
      {children}
    </WebSocketClientContext.Provider>
  )
}

export const useWebsocketClient = () => {
  const context = useContext(WebSocketClientContext)

  if (!context) {
    throw new Error("useWebsocketClient must be used within a WebSocketClientContext")
  }

  return context
}

export default useWebsocketClient

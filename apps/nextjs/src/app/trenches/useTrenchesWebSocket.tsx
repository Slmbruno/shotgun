import { createContext, useCallback, useContext, useEffect, useState } from "react"
import useWebSocket, { ReadyState } from "react-use-websocket"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"

import { env } from "~/env"
import useTrenchesStore from "./useTrenchesStore"

type WebSocketMessage =
  | {
      room: string
      type: "data"
      data: TrenchData[]
    }
  | {
      room: string
      type: "joined"
      data: TrenchData[]
    }

const WebSocketClientContext = createContext<{
  trenches: Record<string, TrenchData>
  pause: (trenchType: CurveStatus) => void
  resume: () => void
  isPaused: CurveStatus | null
  readyState: ReadyState
} | null>(null)

export const TrenchesWebSocketClientProvider = ({ children }: { children: React.ReactNode }) => {
  const [isPaused, setIsPaused] = useState<CurveStatus | null>(null)

  const [tempTrenches, setTempTrenches] = useState<Record<string, TrenchData>>({})
  const {
    trenches,
    actions: { updateTrenches },
  } = useTrenchesStore()

  const { sendJsonMessage, readyState, lastMessage } = useWebSocket(env.NEXT_PUBLIC_WS_URL, {
    shouldReconnect: () => true,
    reconnectInterval: 3000,
    reconnectAttempts: 10,
  })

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
      const { data: payload, type } = data

      switch (type) {
        case "joined": {
          const trenchesData: Record<string, TrenchData> = {}
          payload.forEach((token) => (trenchesData[token.token_address] = token))
          updateTrenches(trenchesData)
          break
        }
        case "data": {
          const pausedItems: Record<string, TrenchData> = {}
          const regularItems: Record<string, TrenchData> = {}

          payload.forEach((item) => {
            if (isPaused && item.curve_status === isPaused) {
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

          break
        }
        default:
          console.error("Unknown message type:", type)
          break
      }
    },
    [isPaused, updateTrenches]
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
      sendJsonMessage({ type: "join", room: "trenches" })
    }

    return () => {
      sendJsonMessage({ type: "leave", room: "trenches" })
    }
  }, [readyState, sendJsonMessage])

  return (
    <WebSocketClientContext.Provider value={{ trenches, pause, resume, isPaused, readyState }}>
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

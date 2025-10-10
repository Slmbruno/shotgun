"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"
import * as Ably from "ably"
import { useAbly } from "ably/react"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { useAblyConnectionStore, useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"
import updateDeep from "../utils/updateDeep"
import useTrenchesStore from "./useTrenchesStore"

type PartialTrenchData = Partial<TrenchData> & Pick<TrenchData, "token_address">

type WebSocketMessage = {
  room: string
  type: "trenches"
  data: (PartialTrenchData | TrenchData)[]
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
    isPausedRef.current = isPaused
  }, [isPaused])

  useEffect(() => {
    trenchesRef.current = trenches
  }, [trenches])

  useEffect(() => {
    updateTrenchesRef.current = updateTrenches
  }, [updateTrenches])

  const client = useAbly()
  const connectionState = useAblyConnectionStore((s) => s.connectionState)

  const authToken = useAccountStore((s) => s.authToken)

  useEffect(() => {
    if (!isInitialized && !isInitializing) {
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

  const isCurvePaused = (curve_status: CurveStatus | undefined): boolean => {
    return isPausedRef.current === curve_status
  }

  const onWSMessage = useCallback((data: WebSocketMessage) => {
    const { data: payload } = data

    const pausedItems: Record<string, TrenchData> = {}
    const regularItems: Record<string, TrenchData> = {}

    payload.forEach((tokenUpdate: PartialTrenchData | TrenchData) => {
      const currentToken = trenchesRef.current[tokenUpdate.token_address]

      function addToPausedItems(token: PartialTrenchData | TrenchData) {
        pausedItems[token.token_address] = updateDeep<TrenchData>(currentToken, token)
      }
      function addToRegularItems(token: PartialTrenchData | TrenchData) {
        regularItems[token.token_address] = updateDeep<TrenchData>(currentToken, token)
      }

      // no previous token state existed
      if (!currentToken) {
        if (!tokenUpdate.risk)
          tokenUpdate.risk = {
            score: 0,
            risks: [],
            rugged: false,
            dev_percent: 0,
            top_10_percent: 0,
            snipers_percent: 0,
            insiders_percent: 0,
            snipers: [],
            insiders: [],
          }

        if (isCurvePaused(tokenUpdate.curve_status)) {
          return addToPausedItems(tokenUpdate)
        }

        return addToRegularItems(tokenUpdate)
      }

      // we already have a token
      if (!isCurvePaused(tokenUpdate.curve_status) && !isCurvePaused(currentToken.curve_status)) {
        return addToRegularItems(tokenUpdate)
      }

      // either current or updated token curve is paused
      if (tokenUpdate.curve_status !== currentToken.curve_status) {
        return addToPausedItems(tokenUpdate)
      }

      // curve is paused and current curve === updated curve
      if (isPausedRef.current !== CurveStatus.GRADUATING) {
        return addToRegularItems(tokenUpdate)
      }

      // curve is GRADUATING
      if (currentToken.curve_percent !== tokenUpdate.curve_percent) {
        // this will change order so we have to add to paused items
        return addToPausedItems(tokenUpdate)
      }

      return addToRegularItems(tokenUpdate)
    })

    if (Object.keys(pausedItems).length > 0) {
      setTempTrenches((prev) => ({ ...prev, ...pausedItems }))
    }

    if (Object.keys(regularItems).length > 0) {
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
        data: ablyMessage.data as (PartialTrenchData | TrenchData)[],
      })
    })

    isJoinedRef.current = true
  }, [client, onWSMessage])

  useEffect(() => {
    if (connectionState !== "connected") return
    if (!isInitialized) return

    joinChannel()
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

"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"
import * as Ably from "ably"
import { useAbly } from "ably/react"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import updateDeep, { PartialDeep } from "@shotgun/utils/updateDeep"
import { useAblyConnectionStore, useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"
import useTrenchesStore from "./useTrenchesStore"

type PartialTrenchData = PartialDeep<TrenchData> &
  Pick<TrenchData, "token_address"> &
  Pick<TrenchData, "curve_status">

type WebSocketMessage = {
  room: string
  type: "trenches"
  data: PartialTrenchData[]
}

const WebSocketClientContext = createContext<{
  trenches: Record<string, TrenchData>
  pause: (trenchType: CurveStatus) => void
  resume: () => void
  isPaused: CurveStatus | null
} | null>(null)

export const TrenchesWebSocketClientProvider = ({ children }: { children: React.ReactNode }) => {
  const [isPaused, setIsPaused] = useState<CurveStatus | null>(null)
  const [tempTrenches, setTempTrenches] = useState<Record<string, PartialTrenchData>>({})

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

    const pausedItems: Record<string, PartialTrenchData> = {}
    const regularItems: Record<string, PartialTrenchData> = {}

    function addToPausedItems(tokenUpdate: PartialTrenchData) {
      pausedItems[tokenUpdate.token_address] = tokenUpdate
    }

    function addToRegularItems(tokenUpdate: PartialTrenchData) {
      regularItems[tokenUpdate.token_address] = tokenUpdate
    }

    payload.forEach((tokenUpdate) => {
      const currentToken = trenchesRef.current[tokenUpdate.token_address]

      // no previous token state existed
      if (!currentToken) {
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
      if (tokenUpdate.curve_percent !== undefined) {
        // this will change order so we have to add to paused items
        return addToPausedItems(tokenUpdate)
      }

      return addToRegularItems(tokenUpdate)
    })

    if (Object.keys(pausedItems).length > 0) {
      setTempTrenches((prev) => updateDeep(prev, pausedItems))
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
        data: ablyMessage.data as PartialTrenchData[],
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

"use client"

import { useConnectionStateListener } from "ably/react"

import { useAblyConnectionStore } from "@shotgun/zustand"

export const AblyConnectionMonitor = () => {
  const setConnectionState = useAblyConnectionStore((s) => s.actions.setConnectionState)

  useConnectionStateListener((state) => {
    setConnectionState(state.current)
  })

  return null
}

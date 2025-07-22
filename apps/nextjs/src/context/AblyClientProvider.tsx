"use client"

import React from "react"
import * as Ably from "ably"
import { AblyProvider } from "ably/react"

import { env } from "~/env"

const client = new Ably.Realtime({
  key: env.NEXT_PUBLIC_ABLY_API_KEY,
})

export const AblyClientProvider = ({ children }: { children: React.ReactNode }) => {
  return <AblyProvider client={client}>{children}</AblyProvider>
}

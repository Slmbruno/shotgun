"use client"

import { useEffect } from "react"

import { useHyperliquidAddressWithFallback } from "~/app/trade/perps/_hooks"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"
import { subscriptionClient } from "~/app/trade/perps/utils"

export default function HyperliquidSubscriptions() {
  const userAddress = useHyperliquidAddressWithFallback()

  const setAllMids = useHyperliquidStore((state) => state.actions.setAllMids)
  const setWebData2 = useHyperliquidStore((state) => state.actions.setWebData2)

  useEffect(() => {
    const sub = subscriptionClient.webData2(
      {
        user: userAddress,
      },
      (data) => {
        setWebData2(data)
      }
    )

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [setWebData2, userAddress])

  useEffect(() => {
    const sub = subscriptionClient.allMids((data) => {
      setAllMids(data.mids)
    })

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [setAllMids])

  return null
}

"use client"

import React from "react"

import TradeBar from "~/app/trending/_components/TradeBar"

import { MarketCapTier } from "@shotgun/types/top-movers"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import useTopMoversStore from "~/app/trenches/useTopMoversStore"
import useTopMoversWebSocket from "~/app/trenches/useTopMoversWebSocket"
import TokenList from "./TokenList"
import TokenRow from "./TokenRow"

type Props = {
  title: string
  titleTooltip?: string
  pageKey: TPageKey
  tier: MarketCapTier
}

const TopMover = ({ title, titleTooltip, pageKey, tier }: Props) => {
  const { pause, resume, isPaused } = useTopMoversWebSocket()

  const { data, isLoading } = useTopMoversStore((s) => ({
    data: s.tokensByTier[tier],
    isLoading: s.isLoading,
  }))

  return (
    <TokenList
      title={title}
      titleTooltip={titleTooltip}
      isPausedFlag={isPaused === tier}
      onHoverPause={() => pause(tier)}
      onHoverResume={resume}
      data={data}
      isLoading={isLoading}
      estimateSize={(isLarge: boolean) => (isLarge ? 121 : 159)}
      getKey={(t) => t.token_address}
      renderRow={(t, i) => (
        <TokenRow key={t.token_address} data={t} pageKey={pageKey} position={i} />
      )}
      renderHeaderRight={() => <TradeBar amountPresetKey={pageKey} />}
    />
  )
}

TopMover.displayName = "TopMover"

export default React.memo(TopMover)

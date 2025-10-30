"use client"

import React from "react"

import useTopMoversStore from "../_hooks/useTopMoversStore"
import useTopMoversWebSocket from "../_hooks/useTopMoversWebSocket"

import TokenList from "../../trenches/_components/TokenList"
import TokenRow from "../../trenches/_components/TokenRow"
import TradeBar from "~/app/_trending/_components/TradeBar"

import { MarketCapTier } from "@shotgun/types/top-movers"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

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
      renderHeaderRight={() => (
        <div className="w-fit lg:flex lg:w-auto lg:items-center lg:gap-2">
          <TradeBar amountPresetKey={pageKey} />
        </div>
      )}
    />
  )
}

TopMover.displayName = "TopMover"

export default React.memo(TopMover)

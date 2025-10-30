"use client"

import React, { useMemo } from "react"

import TradeBar from "~/app/_trending/_components/TradeBar"
import TokenList from "~/app/trenches/_components/TokenList"
import TokenRow from "~/app/trenches/_components/TokenRow"
import TrenchFiltersDialog from "~/app/trenches/_components/TrenchFiltersDialog"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { useBlacklistStore } from "@shotgun/zustand"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import useTrenchesStore from "../useTrenchesStore"
import useTrenchesWebSocketClient from "../useTrenchesWebSocket"
import { isFilterValid, isTokenBlacklisted } from "../utils"

type Props = {
  title: string
  pageKey: TPageKey
  trenchType: CurveStatus
}

const sortBy: Record<CurveStatus, keyof TrenchData> = {
  [CurveStatus.GRADUATED]: "migrated_time",
  [CurveStatus.GRADUATING]: "curve_percent",
  [CurveStatus.LATEST]: "created_time",
}

const Trench = ({ title, pageKey, trenchType }: Props) => {
  const blacklistItems = useBlacklistStore((s) => s.items)

  const { pause, resume, isPaused } = useTrenchesWebSocketClient()

  const filters = useTrenchesStore((s) => s.filters)
  const trenches = useTrenchesStore((s) => s.trenches)
  const isLoading = useTrenchesStore(
    (s) =>
      (trenchType === CurveStatus.LATEST && s.isLoadingLatest) ||
      (trenchType === CurveStatus.GRADUATING && s.isLoadingGraduating) ||
      (trenchType === CurveStatus.GRADUATED && s.isLoadingGraduated)
  )

  const data = useMemo(() => {
    return Object.values(trenches)
      .filter(
        (trench) =>
          trench.curve_status === trenchType &&
          isFilterValid(trench, filters) &&
          !isTokenBlacklisted(
            {
              address: trench.token_address,
              dev_address: trench.dev_address,
              name: trench.name,
              symbol: trench.symbol,
            },
            blacklistItems,
            false
          )
      )
      .sort((a, b) => Number(b[sortBy[trenchType]]) - Number(a[sortBy[trenchType]]))
  }, [filters, trenchType, trenches, blacklistItems])

  return (
    <TokenList
      title={title}
      isPausedFlag={isPaused === trenchType}
      onHoverPause={() => pause(trenchType)}
      onHoverResume={resume}
      data={data}
      isLoading={isLoading}
      estimateSize={(isLarge: boolean) => (isLarge ? 105 : 143)}
      getKey={(t) => t.token_address}
      renderRow={(t) => <TokenRow key={t.token_address} data={t} pageKey={pageKey} />}
      renderHeaderRight={() => (
        <div className="flex w-full justify-between lg:w-auto lg:items-center lg:gap-2">
          <TradeBar amountPresetKey={pageKey} trenchType={trenchType} />
          <TrenchFiltersDialog trenchType={trenchType} />
        </div>
      )}
    />
  )
}

Trench.displayName = "Trench"

export default React.memo(Trench)

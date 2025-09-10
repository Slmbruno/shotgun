"use client"

import React, { useEffect, useMemo, useRef } from "react"
import { useVirtualizer } from "@tanstack/react-virtual"

import { useMediaQuery } from "~/hooks/useMediaQuery"

import WebsocketStatusButton from "~/app/trade/spot/_components/WebsocketStatusButton"
import TradeBar from "~/app/trending/_components/TradeBar"
import Loader from "~/components/Loader"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { useBlacklistStore } from "@shotgun/zustand"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import useTrenchesStore from "../useTrenchesStore"
import useTrenchesWebSocketClient from "../useTrenchesWebSocket"
import { isFilterValid, isTokenBlacklisted } from "../utils"
import TokenRow from "./TokenRow"
import TrenchFiltersDialog from "./TrenchFiltersDialog"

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
  const parentRef = useRef<HTMLDivElement>(null)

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

  const isLarge = useMediaQuery("(min-width: 1536px)")

  const virtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => (isLarge ? 102 : 140),
    overscan: 5,
  })

  useEffect(() => {
    virtualizer.measure()
  }, [isLarge, virtualizer, title, data.length])

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-md border">
      <div className="bg-card flex flex-shrink-0 items-center justify-between border-b py-3 pr-2 pl-4">
        <div className="flex items-center gap-2">
          <h1 className="font-medium lg:text-base">{title}</h1>

          <WebsocketStatusButton isPaused={isPaused === trenchType} />
        </div>

        <div className="flex items-center gap-2">
          <TradeBar amountPresetKey={pageKey} trenchType={trenchType} />
          <TrenchFiltersDialog trenchType={trenchType} />
        </div>
      </div>

      <div
        ref={parentRef}
        onMouseEnter={() => pause(trenchType)}
        onMouseLeave={resume}
        className="custom-scrollbar flex flex-1 flex-col overflow-y-auto"
      >
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Loader contained />
          </div>
        ) : (
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {virtualizer.getVirtualItems().map((virtualItem) => {
              const token = data[virtualItem.index]

              if (!token) return null

              return (
                <div
                  key={virtualItem.key}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: `${virtualItem.size}px`,
                    transform: `translateY(${virtualItem.start}px)`,
                  }}
                >
                  <TokenRow key={token.token_address} data={token} pageKey={pageKey} />
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

Trench.displayName = "Trench"

export default React.memo(Trench)

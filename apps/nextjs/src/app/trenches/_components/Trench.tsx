"use client"

import React, { useEffect, useMemo, useRef } from "react"
import { useVirtualizer } from "@tanstack/react-virtual"
import { Settings2 } from "lucide-react"

import { useMediaQuery } from "~/hooks/useMediaQuery"

import WebsocketStatusButton from "~/app/trade/spot/_components/WebsocketStatusButton"
import TradeBar from "~/app/trending/_components/TradeBar"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Loader from "~/components/Loader"
import { Button } from "~/components/ui"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import useTrenchesStore from "../useTrenchesStore"
import useTrenchesWebSocketClient from "../useTrenchesWebSocket"
import TokenRow from "./TokenRow"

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
  const { pause, resume, isPaused } = useTrenchesWebSocketClient()
  const parentRef = useRef<HTMLDivElement>(null)

  const trenches = useTrenchesStore((s) => s.trenches)
  const isLoading = useTrenchesStore(
    (s) => s.isLoadingLatest || s.isLoadingGraduating || s.isLoadingGraduated
  )
  const data = useMemo(() => {
    return Object.values(trenches)
      .filter((trench) =>
        trench.curve_status ? trench.curve_status === trenchType : CurveStatus.LATEST
      )
      .sort((a, b) => Number(b[sortBy[trenchType]]) - Number(a[sortBy[trenchType]]))
  }, [trenchType, trenches])

  const isLarge = useMediaQuery("(min-width: 1536px)")

  const virtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => (isLarge ? 102 : 140),
    overscan: 5,
  })

  // Remeasure all items when screen size changes
  useEffect(() => {
    virtualizer.measure()
  }, [isLarge, virtualizer])

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-md border">
      <div className="bg-card flex flex-shrink-0 items-center justify-between border-b py-3 pr-2 pl-4">
        <div className="flex items-center gap-2">
          <h1 className="text-base font-medium">{title}</h1>

          <WebsocketStatusButton isPaused={isPaused === trenchType} />
        </div>

        <div className="flex items-center gap-2">
          <TradeBar amountPresetKey={pageKey} trenchType={trenchType} />

          <FeatureEnabled featureFlag="DEV_ENV">
            <Button variant="ghost" size="icon">
              <Settings2 className="size-4" />
            </Button>
          </FeatureEnabled>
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

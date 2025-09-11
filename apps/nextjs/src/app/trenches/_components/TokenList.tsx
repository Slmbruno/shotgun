"use client"

import React, { useEffect, useRef } from "react"
import { useVirtualizer } from "@tanstack/react-virtual"

import { useMediaQuery } from "~/hooks/useMediaQuery"

import WebsocketStatusButton from "~/app/trade/spot/_components/WebsocketStatusButton"
import Loader from "~/components/Loader"

import { TopMoverData } from "@shotgun/types/top-movers"
import { TrenchData } from "@shotgun/types/trenches"

type TokenListProps<T extends TrenchData | TopMoverData> = {
  title: string
  isPausedFlag: boolean
  onHoverPause: () => void
  onHoverResume: () => void

  data: T[]
  isLoading: boolean

  estimateSize: (isLarge: boolean) => number

  getKey: (item: T, index: number) => React.Key
  renderRow: (item: T) => React.ReactNode

  renderHeaderRight?: () => React.ReactNode
}

const TokenListInner = <T extends TrenchData | TopMoverData>({
  title,
  isPausedFlag,
  onHoverPause,
  onHoverResume,
  data,
  isLoading,
  estimateSize,
  getKey,
  renderRow,
  renderHeaderRight,
}: TokenListProps<T>) => {
  const parentRef = useRef<HTMLDivElement>(null)
  const isLarge = useMediaQuery("(min-width: 1536px)")

  const virtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => estimateSize(isLarge),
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
          <WebsocketStatusButton isPaused={isPausedFlag} />
        </div>
        <div className="flex items-center gap-2">{renderHeaderRight?.()}</div>
      </div>

      <div
        ref={parentRef}
        onMouseEnter={onHoverPause}
        onMouseLeave={onHoverResume}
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
            {virtualizer.getVirtualItems().map(({ index, start, size }) => {
              const item = data[index]
              if (!item) return null
              return (
                <div
                  key={String(getKey(item, index))}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: `${size}px`,
                    transform: `translateY(${start}px)`,
                  }}
                >
                  {renderRow(item)}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default React.memo(TokenListInner)

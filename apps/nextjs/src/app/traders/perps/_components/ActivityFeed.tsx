import React from "react"
import { UseQueryResult } from "@tanstack/react-query"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Skeleton } from "~/components/ui"

import { ActivityFeed as ActivityFeedI } from "@shotgun/types"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

type Props = {
  query: UseQueryResult<ActivityFeedI[], Error>
  className?: string
}

const ActivityFeed = ({ query, className = "" }: Props) => {
  const { data, isLoading } = query

  const { formatCurrency } = useCurrencyFormatter()

  if (isLoading)
    return (
      <div className="custom-scrollbar flex h-full min-h-0 flex-1 flex-col overflow-y-auto">
        {Array(10)
          .fill({})
          .map((_, index) => (
            <div
              key={index}
              className={cn("flex items-center gap-4 truncate p-2", {
                "bg-background-surface": index % 2 !== 0,
              })}
            >
              <Skeleton className="h-5 w-8" />
              <Skeleton className="h-5 w-full" />
            </div>
          ))}
      </div>
    )

  if (data?.length === 0) {
    return (
      <div className="grid size-full place-content-center">
        <p className="text-foreground-tertiary text-base">No Activity Found</p>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "custom-scrollbar flex h-full min-h-0 flex-1 flex-col overflow-y-auto text-xs lg:text-sm",
        className
      )}
    >
      {data?.map((entry, index) => (
        <div key={index} className="flex shrink-0 items-center gap-4 truncate p-2">
          <p className="text-foreground-tertiary w-8">{getTimeDifference(entry.block_time)}</p>
          <p className="text-foreground-tertiary text-wrap">
            {formatAddress(entry.wallet_address)} {entry.type.toLowerCase()}{" "}
            {formatCurrency(entry.size_delta, { abbreviate: true })} {entry.index_token.denom}{" "}
            {entry.is_long ? "LONG" : "SHORT"} on {entry.protocol}
          </p>
        </div>
      ))}
    </div>
  )
}

export default ActivityFeed

import { UseQueryResult } from "@tanstack/react-query"

import { Image, Skeleton } from "~/components/ui"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { FRRanking } from "@shotgun/types/funding-rate"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

type Props = {
  title: string
  query: UseQueryResult<FRRanking, Error>
}

const StatsGroup = ({ title, query }: Props) => {
  return (
    <div className="flex-1 rounded-lg border-border-background lg:my-8 lg:border lg:p-4">
      <h2 className="mb-4 whitespace-nowrap">{title}</h2>

      <div className="flex flex-col gap-3">
        {query.isLoading
          ? Array(4)
              .fill({})
              .map((_, index) => <GroupSkeleton key={index} />)
          : Object.entries(query.data ?? {})
              .slice(0, 4)
              .map(([protocol, value], index) => (
                <div key={index} className="flex items-center justify-between text-xs lg:text-sm">
                  <div className="flex items-center gap-2">
                    <Image
                      alt=""
                      src={PROTOCOLS[protocol as ProtocolKeys].image}
                      className="size-4 rounded-full border border-border-secondary"
                    />
                    <p className="text-muted-foreground">{protocol}</p>
                  </div>

                  <p
                    className={cn({
                      "text-muted-foreground": value === null,
                      "text-[#80C69A]": value && value > 0,
                      "text-[#E57070]": value && value < 0,
                    })}
                  >
                    {formatPercentage(value, { decimals: 4 })}
                  </p>
                </div>
              ))}
      </div>
    </div>
  )
}

function GroupSkeleton() {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Skeleton className="size-4 rounded-full border border-border-secondary" />
        <Skeleton className="h-5 w-20" />
      </div>

      <Skeleton className="h-5 w-20" />
    </div>
  )
}

export default StatsGroup

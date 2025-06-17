import { UseQueryResult } from "@tanstack/react-query"

import { Card, CardContent } from "~/components/Card"
import { Image, Skeleton } from "~/components/ui"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { FRRanking } from "@shotgun/types/funding-rate"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

type Props = {
  title: string
  query: UseQueryResult<FRRanking, Error>
}

const StatsGroup = ({ title, query }: Props) => {
  return (
    <Card className="size-full">
      <CardContent className="size-full gap-4">
        <h2 className="font-medium whitespace-nowrap">{title}</h2>
        <div className="flex flex-col gap-2">
          {query.isLoading
            ? Array(5)
                .fill({})
                .map((_, index) => <GroupSkeleton key={index} />)
            : Object.entries(query.data ?? {})
                .slice(0, 5)
                .map(([protocol, value], index) => (
                  <div key={index} className="flex items-center justify-between text-xs lg:text-sm">
                    <div className="flex items-center gap-1.5">
                      <Image
                        alt=""
                        src={PERPS_PROTOCOLS[protocol as PerpsProtocolKeys].image}
                        className="size-4 rounded-full"
                      />
                      <p className="text-muted-foreground">
                        {PERPS_PROTOCOLS[protocol as PerpsProtocolKeys].name}
                      </p>
                    </div>

                    <p
                      className={cn({
                        "text-positive-foreground": value && value > 0,
                        "text-destructive-foreground": value && value < 0,
                        "text-muted-foreground": value === null,
                      })}
                    >
                      {formatPercentage(value, { decimals: 2 })}
                    </p>
                  </div>
                ))}
        </div>
      </CardContent>
    </Card>
  )
}

function GroupSkeleton() {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Skeleton className="border-border-secondary size-4 rounded-full border" />
        <Skeleton className="h-5 w-20" />
      </div>

      <Skeleton className="h-5 w-20" />
    </div>
  )
}

export default StatsGroup

import { UseQueryResult } from "@tanstack/react-query"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Card, CardContent } from "~/components/Card"
import { Image, Skeleton } from "~/components/ui"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { OIRanking } from "@shotgun/types/open-interest"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

type Props = {
  title: string
  query: UseQueryResult<OIRanking, Error>
  percentage?: boolean
}

const StatsGroup = ({ title, query, percentage = false }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const Row = ({ protocol, value }: { protocol: PerpsProtocolKeys; value: number | null }) => (
    <div className="flex items-center justify-between text-xs lg:text-sm">
      <div className="flex items-center gap-1.5">
        <Image alt="" src={PERPS_PROTOCOLS[protocol].image} className="size-4 rounded-full" />
        <p className="text-foreground-tertiary text-xs">{PERPS_PROTOCOLS[protocol].name}</p>
      </div>

      <p
        className={cn({
          "text-positive-foreground": value && value > 0,
          "text-destructive-foreground": value && value < 0,
          "text-foreground-tertiary": !percentage || value === null,
        })}
      >
        {percentage ? formatPercentage(value) : formatCurrency(value, { abbreviate: true })}
      </p>
    </div>
  )

  return (
    <Card>
      <CardContent className="gap-4">
        <h2 className="font-medium whitespace-nowrap">{title}</h2>

        <div className="flex flex-col gap-2">
          {query.isLoading
            ? Array(5)
                .fill({})
                .map((_, index) => <GroupSkeleton key={index} />)
            : Object.entries(query.data ?? {})
                .slice(0, 5)
                .map(([protocol, entry], index) => (
                  <Row
                    key={index}
                    protocol={protocol as PerpsProtocolKeys}
                    value={percentage ? entry.change_24h : entry.value}
                  />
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
        <Skeleton className="size-4 rounded-full" />
        <Skeleton className="h-5 w-20" />
      </div>

      <Skeleton className="h-5 w-20" />
    </div>
  )
}

export default StatsGroup

import { Card, CardContent } from "~/components/Card"
import { Skeleton } from "~/components/ui"

import { formatAmount } from "@shotgun/utils/format"

type Props = {
  title: string
  isLoading: boolean
  value?: number
}

const StatsCard = ({ title, value, isLoading }: Props) => (
  <Card>
    <CardContent>
      <p className="text-foreground-tertiary text-xs lg:text-base">{title}</p>

      {isLoading ? (
        <Skeleton className="flex h-8 w-20" />
      ) : (
        <p className="text-sm font-medium lg:text-xl">{formatAmount(value)}</p>
      )}
    </CardContent>
  </Card>
)

export default StatsCard

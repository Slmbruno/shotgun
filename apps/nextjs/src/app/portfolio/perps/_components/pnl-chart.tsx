"use client"

import { formatDate } from "date-fns"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "~/components/ui/Chart"

const chartConfig = {} satisfies ChartConfig

export default function PnlChart({
  data,
  isNegative,
}: {
  data: { date: string; value: number; timestamp: number }[]
  isNegative: boolean
}) {
  const colorVariable = isNegative ? "var(--destructive)" : "var(--positive)"

  return (
    <ChartContainer config={chartConfig}>
      <AreaChart accessibilityLayer data={data}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="date" tickLine={false} axisLine={false} minTickGap={60} />
        <ChartTooltip
          content={
            <ChartTooltipContent
              hideIndicator
              labelFormatter={(_value, payload) => {
                return (
                  <div className="flex items-center gap-1.5">
                    <span className="text-foreground font-mono">
                      {/* eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access */}
                      {formatDate(payload[0]?.payload.timestamp, "PPpp")}
                    </span>
                  </div>
                )
              }}
              formatter={(value) => {
                return (
                  <div className="flex items-center gap-1.5">
                    <span className="text-foreground font-mono font-semibold">
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                      }).format(Number(value))}
                    </span>
                  </div>
                )
              }}
            />
          }
        />
        <Area
          dataKey="value"
          type="linear"
          fill={colorVariable}
          fillOpacity={0.1}
          stroke={colorVariable}
        />
      </AreaChart>
    </ChartContainer>
  )
}

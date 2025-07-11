"use client"

import { useMemo } from "react"
import { formatDate } from "date-fns"
import { Area, AreaChart, CartesianGrid, DotProps, XAxis } from "recharts"

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "~/components/ui/Chart"

const chartConfig = {} satisfies ChartConfig

type ChartData = {
  date: string
  value: number
  timestamp: number
}

export default function PnlChart({ data }: { data: ChartData[] }) {
  const gradientOffset = useMemo(() => {
    const dataMax = Math.max(...data.map((i) => i.value))
    const dataMin = Math.min(...data.map((i) => i.value))

    if (dataMax <= 0) {
      return 0
    }
    if (dataMin >= 0) {
      return 1
    }

    return dataMax / (dataMax - dataMin)
  }, [data])

  return (
    <ChartContainer config={chartConfig}>
      <AreaChart accessibilityLayer data={data}>
        <defs>
          <linearGradient id="splitColor" x1="0" y1="0" x2="0" y2="1">
            <stop offset={gradientOffset} stopColor="var(--positive)" stopOpacity={1} />
            <stop offset={gradientOffset} stopColor="var(--destructive)" stopOpacity={1} />
          </linearGradient>
        </defs>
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
          fill="url(#splitColor)"
          fillOpacity={0.1}
          stroke="url(#splitColor)"
          activeDot={(
            props: DotProps & {
              payload: ChartData
            }
          ) => {
            const dotColor = props.payload.value > 0 ? "var(--positive)" : "var(--destructive)"

            return (
              <circle
                cx={props.cx}
                cy={props.cy}
                r={props.r}
                fill={dotColor}
                stroke={dotColor}
                strokeWidth={2}
              />
            )
          }}
        />
      </AreaChart>
    </ChartContainer>
  )
}

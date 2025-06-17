import { useMemo } from "react"
import { ActivityIndicator } from "react-native"
import { GridSectionConfig, RadarChart } from "react-native-gifted-charts"
import { usePathname } from "expo-router"

import { useTraderGeneralStatsQuery } from "@shotgun/hooks/perps"

import { statsKeysLabelMap, TierStatsKeys } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { perpsApiBaseUrl } from "~/constants"

const gridSection: GridSectionConfig = {
  stroke: "#21263D",
  strokeWidth: 1,
  fill: "transparent",
  showGradient: false,
}

type Props = {
  address: string
  protocol: PerpsProtocolKeys
}

const Chart = ({ address, protocol }: Props) => {
  const pathname = usePathname()
  const { data, isLoading } = useTraderGeneralStatsQuery(perpsApiBaseUrl, { address, protocol })

  // TODO: repeated
  const { labels, values } = useMemo(() => {
    const isSpot = pathname.includes("spot")

    if (!data) return { labels: [], values: [] }

    const totalTraders = isSpot ? 1000 : data.trader_comparisons.total_traders

    function calcPercentage(val: number) {
      if (val === 0) return val

      return 100 - (val / totalTraders) * 100
    }

    if (isSpot) {
      const entries = Object.entries({
        avg_leverage: 123,
        avg_volume: 4,
        pnl: 87,
        roi: 50,
        trade_count: 89,
      })

      const labels = entries.map(([key]) => statsKeysLabelMap[key as TierStatsKeys])
      const values = entries.map(([_, value]) => calcPercentage(value))

      return { labels, values }
    }

    const filteredEntries = Object.entries(data.trader_comparisons).filter(
      (e) => e[0] !== "total_traders" && e[0] !== "win_rate" && e[0] !== "profit_rate"
    )

    const labels = filteredEntries.map(([key]) => statsKeysLabelMap[key as TierStatsKeys])
    const values = filteredEntries.map(([, value]) => calcPercentage(Number(value)))

    return { labels, values }
  }, [data, pathname])

  if (isLoading) {
    return <ActivityIndicator size="large" color="#5C7CED" />
  }

  return (
    <RadarChart
      data={values}
      labels={labels}
      labelConfig={{ stroke: "white", fontWeight: "bold" }}
      labelsPositionOffset={20}
      dataLabels={values.map((v) => `${v.toFixed(2)}%`)}
      dataLabelsPositionOffset={5}
      polygonConfig={{
        stroke: "#6091F1",
        strokeWidth: 1,
        fill: "rgba(96,145,241,0.1)",
      }}
      maxValue={100}
      gridConfig={{
        stroke: "#21263D",
        strokeWidth: 1,
        strokeDashArray: [1],
        fill: "transparent",
        showGradient: false,
        gridSections: [gridSection, gridSection, gridSection, gridSection, gridSection],
      }}
    />
  )
}

export default Chart

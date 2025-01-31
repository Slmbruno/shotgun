import { View } from "react-native"

// type Props = {
//   protocol: ProtocolKeys | null
//   traderAddress: string
// }

const Chart = () => {
  // const pathname = usePathname()
  // const generalStatsQuery = useTraderGeneralStatsQuery(traderAddress, protocol)

  // const data = useMemo(() => {
  //   const isSpot = pathname.includes("spots")

  //   if (!generalStatsQuery.data) return []

  //   const totalTraders = isSpot ? 1000 : generalStatsQuery.data.trader_comparisons.total_traders

  //   function calcPercentage(val: number) {
  //     return 100 - (val / totalTraders) * 100
  //   }

  //   if (isSpot)
  //     return Object.entries({
  //       avg_leverage: 123,
  //       avg_volume: 4,
  //       pnl: 87,
  //       roi: 50,
  //       trade_count: 89,
  //     }).map(([key, value]) => {
  //       const label = statsKeysLabelMap[key as TierStatsKeys]

  //       return { label, value: calcPercentage(value) }
  //     })

  //   return Object.entries(generalStatsQuery.data.trader_comparisons)
  //     .filter((e) => e[0] !== "total_traders" && e[0] !== "win_rate" && e[0] !== "profit_rate")
  //     .map(([key, value]) => {
  //       const label = statsKeysLabelMap[key as TierStatsKeys]

  //       return { label, value: calcPercentage(Number(value)) }
  //     })
  // }, [generalStatsQuery.data, pathname])

  return (
    <View style={{ height: 200 }}>
      {/* <PolarChart
        data={DATA()}
        labelKey={"label"} // 👈 specify data key for labels
        valueKey={"value"} // 👈 specify data key for values
        colorKey={"color"} // 👈 specify data key for color
      >
        <Pie.Chart />
      </PolarChart> */}
    </View>
  )
}

export default Chart

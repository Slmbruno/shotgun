import { useCallback, useEffect, useMemo, useRef } from "react"
import { EntityId, IChartingLibraryWidget } from "public/static/charting_library/charting_library"

import useWalletDataClient from "../_components/useWalletData"

import { OrderType } from "@shotgun/types/execution"
import { SpotTransaction } from "@shotgun/types/spot"
import useSettingsStore from "@shotgun/zustand/useSettingsStore"

import useSpotTradingStore from "../useSpotTradingStore"
import { isValidTradingViewWidget } from "./utils"

const useAvgLinesOnTVChart = (
  tvWidgetRef: { current: IChartingLibraryWidget | null },
  isChartReady: boolean
) => {
  const shapesRef = useRef<EntityId[]>([])

  const { spotWallets } = useWalletDataClient()

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const isMarketCap = useSettingsStore((s) => s.isMarketCap)
  const userTransactions = useSpotTradingStore((s) => s.userTransactions)
  const currentTokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)

  const userTrades = useMemo<SpotTransaction[]>(() => {
    if (!currentTokenAddress) return []

    return spotWallets.flatMap(
      (wallet) => userTransactions[wallet.address]?.[currentTokenAddress] ?? []
    )
  }, [currentTokenAddress, spotWallets, userTransactions])

  const cleanupShapes = useCallback(() => {
    if (!isValidTradingViewWidget(tvWidgetRef.current)) return

    for (const shapeId of shapesRef.current) {
      tvWidgetRef.current.activeChart().removeEntity(shapeId)
    }

    shapesRef.current = []
  }, [tvWidgetRef])

  const drawAvgLines = useCallback(
    (txs: SpotTransaction[]) => {
      if (
        !isChartReady ||
        !isValidTradingViewWidget(tvWidgetRef.current) ||
        !tokenInfo ||
        !txs.length
      )
        return

      cleanupShapes()

      const mult = isMarketCap ? Number(tokenInfo.pool.supply) : 1

      let totalCost = 0
      let totalExit = 0
      let buyTradesCount = 0
      let sellTradesCount = 0

      for (const tx of txs) {
        if (tx.kind === OrderType.BUY) {
          totalCost += tx.price.usd * mult
          buyTradesCount += 1
        } else {
          totalExit += tx.price.usd * mult
          sellTradesCount += 1
        }
      }

      const avgCostBasis = totalCost / buyTradesCount
      const avgExitPrice = totalExit / sellTradesCount

      if (buyTradesCount) {
        const color = "#8ed1af"

        const avgCostBasisLine = tvWidgetRef.current.activeChart().createShape(
          // TODO: update tv lib
          // @ts-expect-error time is not used
          { price: avgCostBasis },
          {
            zOrder: "top",
            disableSave: true,
            shape: "horizontal_line",
            disableSelection: true,
            lock: true,
            overrides: {
              linewidth: 2,
              linestyle: 2,
              linecolor: color,
              showLabel: true,
              text: "Avg. Cost Basis",
              textcolor: color,
              textSize: 20,
              horzLabelsAlign: "right",
              vertLabelsAlign: "bottom",
            },
          }
        )

        if (avgCostBasisLine) shapesRef.current.push(avgCostBasisLine)
      }

      if (sellTradesCount) {
        const color = "#F4944A"

        const avgExitPriceLine = tvWidgetRef.current.activeChart().createShape(
          // @ts-expect-error time is not used
          { price: avgExitPrice },
          {
            zOrder: "top",
            disableSave: true,
            shape: "horizontal_line",
            disableSelection: true,
            lock: true,
            overrides: {
              linewidth: 2,
              linestyle: 2,
              linecolor: color,
              showLabel: true,
              text: "Avg. Exit Price",
              textcolor: color,
              textSize: 20,
              horzLabelsAlign: "right",
              vertLabelsAlign: "bottom",
            },
          }
        )

        if (avgExitPriceLine) shapesRef.current.push(avgExitPriceLine)
      }
    },
    [isChartReady, tvWidgetRef, tokenInfo, cleanupShapes, isMarketCap]
  )

  useEffect(() => {
    if (!isChartReady || !tvWidgetRef.current) return

    void drawAvgLines(userTrades)
  }, [userTrades, isChartReady, drawAvgLines, tvWidgetRef])

  return cleanupShapes
}

export default useAvgLinesOnTVChart

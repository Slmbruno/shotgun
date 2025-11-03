import { useCallback, useEffect, useRef } from "react"
import { EntityId, IChartingLibraryWidget } from "public/static/charting_library/charting_library"

import { useDeleteLimitOrderMutation, useLimitOrdersQuery } from "@shotgun/hooks/execution"

import { LimitOrder, OrderStatus, TriggerCondition } from "@shotgun/types/execution"
import { formatAmount } from "@shotgun/utils/format"
import { useSettingsStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"
import useSpotTradingStore from "../useSpotTradingStore"
import { isValidTradingViewWidget } from "./utils"

const useLimitOrdersOnTVChart = (
  tvWidgetRef: { current: IChartingLibraryWidget | null },
  isChartReady: boolean
) => {
  const shapesRef = useRef<EntityId[]>([])

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const isMarketCap = useSettingsStore((s) => s.isMarketCap)

  const { data, isLoading } = useLimitOrdersQuery(executionApiBaseUrl)
  const { mutate: deleteLimitOrder } = useDeleteLimitOrderMutation(executionApiBaseUrl)

  const cleanupShapes = useCallback(() => {
    if (!isValidTradingViewWidget(tvWidgetRef.current)) return

    for (const shapeId of shapesRef.current) {
      tvWidgetRef.current.activeChart().removeEntity(shapeId)
    }

    shapesRef.current = []
  }, [tvWidgetRef])

  const drawLimitOrders = useCallback(
    (orders: LimitOrder[]) => {
      if (
        !isChartReady ||
        !isValidTradingViewWidget(tvWidgetRef.current) ||
        !tokenInfo ||
        isLoading
      )
        return

      cleanupShapes()

      const tokenSupply = Number(tokenInfo.pool.supply)

      for (const order of orders) {
        if (![tokenInfo.metadata.address].includes(order.token_address)) continue

        for (const trigger of order.triggers) {
          const multiplier = isMarketCap ? tokenSupply : 1
          const triggerMarketCap = Number(trigger.value) * multiplier

          if (order.order_status === OrderStatus.EXECUTED) continue

          const destructiveColor = "#F94C72"
          const positiveColor = "#2ECE73"

          const lineColor =
            trigger.condition === TriggerCondition.GTE ? destructiveColor : positiveColor
          const textColor =
            trigger.condition === TriggerCondition.LTE ? positiveColor : destructiveColor

          const label = trigger.condition === TriggerCondition.LTE ? "Buy Below" : "Sell Above"
          const triggerLabel = `${label} $${formatAmount(triggerMarketCap)} ${isMarketCap ? "MC" : ""} | ${formatAmount(trigger.value)} ${tokenInfo.metadata.symbol}`

          const limitOrderTargetLine = tvWidgetRef.current.activeChart().createShape(
            { price: triggerMarketCap, time: order.created_timestamp },
            {
              zOrder: "top",
              disableSave: true,
              shape: "horizontal_line",
              disableSelection: true,
              lock: true, // Limit orders updates are not allowed atm
              overrides: {
                linewidth: 2,
                linestyle: 2,
                linecolor: lineColor,
                showLabel: true,
                text: triggerLabel,
                textcolor: textColor,
                textSize: 20,
                horzLabelsAlign: "center",
                vertLabelsAlign: "bottom",
              },
            }
          )

          // TODO: check time
          const cancelButton = tvWidgetRef.current
            .activeChart()
            .createMultipointShape([{ time: 0x9184e729fff, price: triggerMarketCap }], {
              disableSave: true,
              shape: "text",
              lock: true,
              disableSelection: true,
              overrides: {
                color: destructiveColor,
                text: "Cancel",
                drawBorder: true,
                bold: false,
                backgroundColor: "#101014",
                fillBackground: true,
                borderColor: destructiveColor,
                fontsize: 12,
              },
            })

          tvWidgetRef.current.subscribe("drawing_event", (shape, eventType) => {
            if (!isValidTradingViewWidget(tvWidgetRef.current)) return

            if (eventType === "click" && shape === cancelButton) {
              deleteLimitOrder(order.order_id)
            }
          })

          if (cancelButton) shapesRef.current.push(cancelButton)
          if (limitOrderTargetLine) shapesRef.current.push(limitOrderTargetLine)
        }
      }
    },
    [isChartReady, tvWidgetRef, tokenInfo, isLoading, cleanupShapes, isMarketCap, deleteLimitOrder]
  )

  useEffect(() => {
    if (!isChartReady || !tvWidgetRef.current) return

    void drawLimitOrders(data ?? [])
  }, [data, isChartReady, drawLimitOrders, tvWidgetRef])

  return cleanupShapes
}

export default useLimitOrdersOnTVChart

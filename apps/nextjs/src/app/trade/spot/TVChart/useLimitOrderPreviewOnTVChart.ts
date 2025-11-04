import { useCallback, useEffect, useRef } from "react"
import {
  DrawingEventType,
  EntityId,
  IChartingLibraryWidget,
  ILineDataSourceApi,
} from "public/static/charting_library/charting_library"

import useBuySellFormStore from "../_components/BuySellWidget/useBuySellFormStore"

import useSettingsStore from "@shotgun/zustand/useSettingsStore"

import useSpotTradingStore from "../useSpotTradingStore"
import { isValidTradingViewWidget } from "./utils"

function useLimitOrderPreviewOnTVChart(
  chartRef: { current: IChartingLibraryWidget | null },
  isChartReady: boolean
) {
  const filterTab = useBuySellFormStore((s) => s.filterTab)
  const limitMktCap = useBuySellFormStore((s) => s.limitMktCap)
  const { setLimitMktCap } = useBuySellFormStore((s) => s.actions)

  const isMarketCap = useSettingsStore((s) => s.isMarketCap)
  const supply = useSpotTradingStore((s) => s.tokenInfo?.pool.supply) ?? 1

  const shapeIdRef = useRef<EntityId | null>(null)
  const drawingHandlerRef = useRef<((id: EntityId, t: DrawingEventType) => void) | null>(null)

  const getShapeApi = useCallback((): ILineDataSourceApi | null => {
    if (!isValidTradingViewWidget(chartRef.current) || !shapeIdRef.current) return null

    try {
      return chartRef.current.activeChart().getShapeById(shapeIdRef.current)
    } catch {
      return null
    }
  }, [chartRef])

  const ensureLine = useCallback(
    (price: number): ILineDataSourceApi | null => {
      if (!isValidTradingViewWidget(chartRef.current)) return null

      const existingShape = getShapeApi()

      if (existingShape) {
        existingShape.setPoints([
          // @ts-expect-error time is not used
          { price },
        ])
        return existingShape
      }

      const id = chartRef.current.activeChart().createShape(
        // @ts-expect-error time is not used
        { price },
        {
          disableSave: true,
          shape: "horizontal_line",
          lock: false,
          disableSelection: true,
          overrides: {
            linecolor: "#FFDA6C",
            linewidth: 2,
            linestyle: 2,
            text: "Limit Order Target",
            showLabel: true,
            horzLabelsAlign: "right",
            textcolor: "#FFDA6C",
            vertLabelsAlign: "bottom",
          },
        }
      )

      if (!id) return null

      shapeIdRef.current = id
      return chartRef.current.activeChart().getShapeById(id)
    },
    [chartRef, getShapeApi]
  )

  const cleanup = useCallback(() => {
    if (!isValidTradingViewWidget(chartRef.current)) return

    try {
      if (shapeIdRef.current) {
        chartRef.current.activeChart().removeEntity(shapeIdRef.current)
      }
    } catch {
      /* already gone */
    }

    shapeIdRef.current = null

    if (drawingHandlerRef.current) {
      chartRef.current.unsubscribe("drawing_event", drawingHandlerRef.current)
      drawingHandlerRef.current = null
    }
  }, [chartRef])

  useEffect(() => {
    if (!isChartReady || !isValidTradingViewWidget(chartRef.current)) return

    if (!limitMktCap || filterTab !== "Limit") {
      cleanup()
      return
    }

    const price = isMarketCap ? Number(limitMktCap) : Number(limitMktCap) / Number(supply)

    // verify/create line
    void ensureLine(price)

    const handler: (eventId: EntityId, eventType: DrawingEventType) => void = (
      eventId,
      eventType
    ) => {
      if (eventType !== "move" || eventId !== shapeIdRef.current) return

      // Defer to let TV update internal state, but keep handler return type as void
      queueMicrotask(() => {
        const api = getShapeApi()

        if (!api) return

        const moved = api.getPoints()[0]?.price

        if (moved == null) return

        if (isMarketCap) setLimitMktCap(moved.toString())
        else setLimitMktCap((moved * Number(supply)).toString())
      })
    }

    if (drawingHandlerRef.current) {
      chartRef.current.unsubscribe("drawing_event", drawingHandlerRef.current)
    }
    chartRef.current.subscribe("drawing_event", handler)
    drawingHandlerRef.current = handler

    return cleanup
  }, [
    chartRef,
    cleanup,
    ensureLine,
    filterTab,
    getShapeApi,
    isChartReady,
    isMarketCap,
    limitMktCap,
    setLimitMktCap,
    supply,
  ])

  return cleanup
}

export default useLimitOrderPreviewOnTVChart

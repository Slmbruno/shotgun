import type { Bar, IChartingLibraryWidget } from "public/static/charting_library/charting_library"
import type { RefObject } from "react"
import { EntityId } from "public/static/charting_library/charting_library"

import type { Event } from "~/app/trade/spot/WebsocketClient"

type MarkResult = { y: number; timeSec: number }

type LineWhich = "hover" | "perm"

class ChartLineManager {
  private tvWidgetRef: RefObject<IChartingLibraryWidget | null>
  private marksRef: RefObject<Event[]>
  private lastCandles: RefObject<Map<string, Bar>>
  private getIsMarketCap: () => boolean
  private getSupply: () => number
  private generateIdFromEvent: (entry: Event) => string | number

  private hoverLineId: EntityId | null = null
  private permLineId: EntityId | null = null
  private clickedMarkId: string | number | null = null

  constructor(args: {
    tvWidgetRef: RefObject<IChartingLibraryWidget | null>
    marksRef: RefObject<Event[]>
    lastCandles: RefObject<Map<string, Bar>>
    getIsMarketCap: () => boolean
    getSupply: () => number
    generateIdFromEvent: (entry: Event) => string | number
  }) {
    this.tvWidgetRef = args.tvWidgetRef
    this.marksRef = args.marksRef
    this.lastCandles = args.lastCandles
    this.getIsMarketCap = args.getIsMarketCap
    this.getSupply = args.getSupply
    this.generateIdFromEvent = args.generateIdFromEvent
  }

  private placeLine = (which: LineWhich, price: number, timeSec: number, color: string) => {
    if (!this.tvWidgetRef.current) return
    const chart = this.tvWidgetRef.current.activeChart()
    const currentId = which === "hover" ? this.hoverLineId : this.permLineId
    if (currentId) {
      chart.removeEntity(currentId)
      if (which === "hover") this.hoverLineId = null
      else this.permLineId = null
    }
    const id = chart.createShape(
      { price, time: timeSec },
      {
        shape: "horizontal_line",
        lock: true,
        disableSave: true,
        disableSelection: true,
        overrides: { linecolor: color },
      }
    )
    if (which === "hover") this.hoverLineId = id
    else this.permLineId = id
  }

  private clearLine = (which: LineWhich) => {
    if (!this.tvWidgetRef.current) return
    const chart = this.tvWidgetRef.current.activeChart()
    const currentId = which === "hover" ? this.hoverLineId : this.permLineId
    if (!currentId) return
    chart.removeEntity(currentId)
    if (which === "hover") this.hoverLineId = null
    else this.permLineId = null
  }

  private resolveYAndTimeFromMark = (markId: string | number): MarkResult | undefined => {
    const entry = this.marksRef.current.find((entry) => {
      const fullId = this.generateIdFromEvent(entry)
      return markId === fullId
    })
    if (!entry || !entry.price) return
    const y = this.getIsMarketCap() ? entry.price * (this.getSupply() || 1) : entry.price
    const last = Array.from(this.lastCandles.current.values()).pop()
    if (!last) return
    const timeSec = Math.floor(last.time / 1000)
    return { y, timeSec }
  }

  placeHoverLine = (price: number, timeSec: number) =>
    this.placeLine("hover", price, timeSec, "#7ed676")

  placePermanentLine = (price: number, timeSec: number) =>
    this.placeLine("perm", price, timeSec, "#4aa3ff")

  clearHoverLine = () => this.clearLine("hover")
  clearPermanentLine = () => this.clearLine("perm")

  handleMarkHover = (markId: string | number) => {
    if (this.clickedMarkId && this.clickedMarkId === markId) {
      this.clearHoverLine()
      return
    }
    const res = this.resolveYAndTimeFromMark(markId)
    if (!res) return
    this.placeHoverLine(res.y, res.timeSec)
  }

  handleMarkClick = (markId: string | number) => {
    if (this.clickedMarkId && this.clickedMarkId === markId) {
      this.clearPermanentLine()
      this.clickedMarkId = null
      return
    }
    const res = this.resolveYAndTimeFromMark(markId)
    if (!res) return
    this.clearHoverLine()
    this.clickedMarkId = markId
    this.placePermanentLine(res.y, res.timeSec)
  }

  handleMarkOut = () => {
    this.clearHoverLine()
  }

  destroy = () => {
    this.clearPermanentLine()
    this.clearHoverLine()
  }
}

export default ChartLineManager

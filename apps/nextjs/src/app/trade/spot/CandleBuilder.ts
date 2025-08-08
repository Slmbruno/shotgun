import { Bar } from "public/static/charting_library/charting_library"

const INVALID_VALUE = -1

export type Candle = {
  interval: number
  start: number
  end: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

function normalizeTime(time: number, interval: number): number {
  if (time > 1e11) time = Math.floor(time / 1000)
  return Math.floor(time / interval) * interval
}

export class CandleBuilder {
  private intervalSec: number
  private current: Candle
  private candles: Candle[] = []

  constructor(intervalSec: number) {
    this.intervalSec = intervalSec
    this.current = this.newCandle()
  }

  private newCandle(): Candle {
    return {
      interval: this.intervalSec,
      start: 0,
      end: 0,
      open: INVALID_VALUE,
      high: INVALID_VALUE,
      low: INVALID_VALUE,
      close: INVALID_VALUE,
      volume: 0,
    }
  }

  private validCandle(candle: Candle): boolean {
    const invalidOHLC = [candle.open, candle.high, candle.low, candle.close].includes(INVALID_VALUE)
    const invalidTime = candle.start === 0 || candle.end === 0
    return !invalidOHLC && !invalidTime
  }

  private isInvalidCandleTimestamp(time: number): boolean {
    return time < this.current.start
  }

  private shouldCandleJumpInterval(time: number): boolean {
    const isTimeAtOrAfterCurrentEnd = time >= this.current.end
    return isTimeAtOrAfterCurrentEnd
  }

  private initCandle(time: number, price: number) {
    this.current.start = time
    this.current.end = time + this.intervalSec
    this.current.open = price
    this.current.high = price
    this.current.low = price
    this.current.close = price
  }

  private initNewCandleInterval(time: number, price: number) {
    const oldOpen = this.current.open
    const oldClose = this.current.close
    console.log(
      `[SPOT-CHART][DEBUG] New candle interval: oldOpen=${oldOpen}, oldClose=${oldClose}, newPrice=${price}`
    )
    this.current.start = time
    this.current.end = time + this.intervalSec
    this.current.open = this.current.close
    this.current.high = Math.max(this.current.close, price)
    this.current.low = Math.min(this.current.close, price)
    this.current.close = price
    this.current.volume = 0
  }

  setCandle(lastCandle: Bar) {
    // time from Bar is in milliseconds
    this.current = {
      interval: this.intervalSec,
      start: lastCandle.time / 1000,
      end: lastCandle.time / 1000 + this.intervalSec,
      open: lastCandle.open,
      high: lastCandle.high,
      low: lastCandle.low,
      close: lastCandle.close,
      volume: lastCandle.volume || 0,
    }
  }

  updatePrice(time: number, price: number): boolean {
    if (price === 0) return false
    const normalized = normalizeTime(time, this.intervalSec)

    if (this.isInvalidCandleTimestamp(normalized)) return false

    if (!this.validCandle(this.current)) {
      this.initCandle(normalized, price)
    } else if (this.shouldCandleJumpInterval(normalized)) {
      this.candles.push({ ...this.current })
      this.initNewCandleInterval(normalized, price)
    }

    this.current.high = Math.max(this.current.high, price)
    this.current.low = Math.min(this.current.low, price)
    this.current.close = price

    return true
  }

  updateVolume(time: number, volume: number): boolean {
    const normalized = normalizeTime(time, this.intervalSec)

    if (this.isInvalidCandleTimestamp(normalized)) return false

    if (this.shouldCandleJumpInterval(normalized)) {
      this.candles.push({ ...this.current })
      this.initNewCandleInterval(normalized, this.current.close)
    }

    this.current.volume += volume
    return this.validCandle(this.current)
  }

  getCurrentCandle(): Candle | undefined {
    if (this.validCandle(this.current) && this.candles.length > 0) {
      const prev = this.candles[this.candles.length - 1]
      const prevClose = prev?.close ?? 0
      if (prevClose > 0 && this.current.open > 0 && this.current.open < prevClose * 0.1) {
        console.error("[SPOT-CHART][ANOMALY] getCurrentCandle open << prev close", {
          open: this.current.open,
          prevClose,
          candle: { ...this.current },
          stack: new Error().stack,
        })
      }
    }
    return this.validCandle(this.current) ? { ...this.current } : undefined
  }
}

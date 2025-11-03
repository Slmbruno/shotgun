import { useEffect, useMemo, useState } from "react"

import { Input, Slider } from "~/components/ui"

import useSpotTradingStore from "../../useSpotTradingStore"
import useBuySellFormStore from "./useBuySellFormStore"
import { parseInputValue } from "./utils"

const LimitMCapForm = () => {
  const [currentMktCap, setCurrentMktCap] = useState<number>(0)
  const [limitMktCapPct, setLimitMktCapPct] = useState<number | string>(0)

  const limitMktCap = useBuySellFormStore((s) => s.limitMktCap)
  const realtimeTokenInfo = useSpotTradingStore((s) => s.realTimeTokenInfo)
  const { setLimitMktCap } = useBuySellFormStore((s) => s.actions)

  const realtimeMktCap = useMemo(
    () => Number(realtimeTokenInfo?.pool.market_cap ?? 0),
    [realtimeTokenInfo]
  )

  useEffect(() => {
    setCurrentMktCap(realtimeMktCap)
    setLimitMktCap(realtimeMktCap.toString())
  }, [])

  // Keep % in sync with absolute mcap (avoid NaN/Infinity)
  useEffect(() => {
    const lim = Number(limitMktCap)
    if (currentMktCap <= 0) {
      setLimitMktCapPct(0)
      return
    }

    const pctRaw = (lim / currentMktCap) * 100 - 100
    setLimitMktCapPct(Number(pctRaw.toFixed(2)))
  }, [limitMktCap, currentMktCap])

  return (
    <div className="p-3">
      <Input
        prefix="MCap"
        suffix="$"
        type="text"
        value={typeof limitMktCap === "string" ? limitMktCap : String(limitMktCap)}
        onChange={(e) => {
          const cleaned = e.target.value.replace(/[^0-9.]/g, "")

          if (cleaned === "") {
            setLimitMktCap("")
            return
          }

          const mktCapNum = Math.floor(Number(cleaned))
          if (!Number.isFinite(mktCapNum) || mktCapNum < 0) return
          setLimitMktCap(parseInputValue(String(mktCapNum)))
        }}
      />

      <div className="mt-3 flex items-center gap-2">
        <span className="text-foreground-tertiary text-xs">-100%</span>

        <Slider
          step={1}
          min={-100}
          max={100}
          onValueChange={(e) => {
            if (e[0] === undefined) return

            const pctNumber = Number(e[0])
            const mktCap = Math.floor(currentMktCap * (1 + pctNumber / 100)).toString()

            setLimitMktCap(mktCap)
            setLimitMktCapPct(pctNumber)
          }}
          value={[Number(limitMktCapPct)]}
        />

        <span className="text-foreground-tertiary text-xs">+100%</span>

        <div className="w-[180px]">
          <Input
            type="text"
            suffix="%"
            value={
              typeof limitMktCapPct === "number" && Number.isFinite(limitMktCapPct)
                ? limitMktCapPct
                : typeof limitMktCapPct === "string"
                  ? limitMktCapPct
                  : 0
            }
            onChange={(e) => {
              const rawValue = e.target.value.replace(/[^0-9.-]/g, "")

              if (rawValue === "" || rawValue === "-") {
                setLimitMktCapPct(rawValue)
                setLimitMktCap(String(currentMktCap || 0))
                return
              }

              const pct = Number(rawValue)
              if (!Number.isFinite(pct)) return

              const base = currentMktCap > 0 ? currentMktCap : 0
              const mCap = Math.floor(base * (1 + pct / 100))
              setLimitMktCapPct(pct)
              setLimitMktCap(String(mCap < 0 ? 0 : mCap))
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default LimitMCapForm

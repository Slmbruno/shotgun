import React, { useMemo } from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Image } from "~/components/ui"

import { TrenchData } from "@shotgun/types/trenches"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

type StatsProps = {
  data: Omit<TrenchData, "global_fees"> & Pick<Partial<TrenchData>, "global_fees">
  volumeFormatted: string
}

const Stats = ({ data, volumeFormatted }: StatsProps) => {
  const { formatCurrency } = useCurrencyFormatter()
  const { buysPercent, sellsPercent } = useMemo(() => {
    const total = data.buys + data.sells
    const buys = total === 0 ? 1 : data.buys / total
    const sells = total === 0 ? 0 : data.sells / total
    return { buysPercent: buys, sellsPercent: sells }
  }, [data.buys, data.sells])

  return (
    <div className="flex flex-col items-end gap-1 text-xs">
      <div className="flex flex-col items-end gap-1 2xl:flex-row 2xl:items-center 2xl:gap-3">
        <p className="text-foreground-tertiary 2xl:order-2">
          MC
          <span
            className={cn("font-semibold", {
              "text-[#76D1FC]": data.market_cap < 30_000,
              "text-positive": data.market_cap >= 30_000,
              "bg-gradient-to-br from-[#E2AC4B] via-[#E1BA86] to-[#B27520] bg-clip-text text-transparent":
                data.market_cap >= 150_000,
            })}
          >
            {" "}
            {formatCurrency(data.market_cap, { abbreviate: true })}
          </span>
        </p>
        <p className="text-foreground-tertiary">
          V<span className="text-foreground font-semibold"> {volumeFormatted}</span>
        </p>
      </div>

      <div className="flex flex-col items-end gap-1 2xl:flex-row 2xl:items-center 2xl:gap-3">
        <div className="text-foreground-tertiary flex items-center gap-1">
          F
          <Image alt="" width={12} height={12} src="/Solana.svg" />
          <span className="text-foreground">
            {" "}
            {formatAmount(data.global_fees && data.global_fees.t + data.global_fees.p)}
          </span>
        </div>

        <p className="text-foreground-tertiary">
          TXNs
          <span className="text-foreground"> {formatAmount(data.txns)}</span>
        </p>

        <div className="flex h-0.5 w-6 overflow-hidden rounded-full">
          <div className="bg-positive h-full" style={{ width: `${buysPercent * 100}%` }} />
          <div className="bg-destructive h-full" style={{ width: `${sellsPercent * 100}%` }} />
        </div>
      </div>
    </div>
  )
}

export default Stats

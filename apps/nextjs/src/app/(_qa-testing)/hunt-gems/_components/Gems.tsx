"use client"

import React from "react"
import { Filter, Globe, Pill, Telescope, Twitter, Zap } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { calculateTimeElapsed } from "~/app/trending/_components/TokensTable/columns"
import { Button, Image } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

import { formatAmount } from "@shotgun/utils/format"

import { Gem } from "../types"

type Props = {
  title: string
  data: Gem[]
  buyAmount: number
}

const Gems = ({ title, data, buyAmount }: Props) => {
  return (
    <div className="border-border w-full rounded-md border p-1">
      <div className="flex items-center justify-between p-2">
        <h1>{title}</h1>
        <Button variant="outline" size="icon">
          <Filter className="size-3" />
        </Button>
      </div>

      <div className="flex flex-col gap-1 p-1">
        {data.map((gem, index) => (
          <GemCard key={index} data={gem} buyAmount={buyAmount} />
        ))}
      </div>
    </div>
  )
}

function GemCard({ data, buyAmount }: { data: Gem; buyAmount: number }) {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="border-border flex items-center justify-between gap-8 rounded-lg border bg-white/[0.02] p-2">
      <div className="flex items-center gap-3">
        <Image className="size-12 rounded-full" alt="" src={data.baseAsset.icon} />
        <div className="truncate">
          <div className="flex items-center gap-1">
            <p className="truncate">
              {data.baseAsset.symbol}{" "}
              <span className="text-muted-foreground truncate">{data.baseAsset.name}</span>
            </p>
            <CopyButton text={data.baseAsset.id} size={12} />
          </div>
          <p className="text-muted-foreground">
            T10: <span></span>
          </p>

          <div className="flex items-center gap-1">
            <p className="text-muted-foreground">{calculateTimeElapsed(Number(data.createdAt))}</p>
            <a
              target="_blank"
              rel="noopener,noreferer"
              href={`https://pump.fun/coin/${data.baseAsset.id}`}
            >
              <Pill className="stroke-muted-foreground size-3" />
            </a>
            {data.baseAsset.twitter && (
              <a target="_blank" rel="noopener,noreferer" href={data.baseAsset.twitter}>
                <Twitter className="stroke-muted-foreground size-3" />
              </a>
            )}
            {data.baseAsset.telegram && (
              <a target="_blank" rel="noopener,noreferer" href={data.baseAsset.telegram}>
                <Telescope className="stroke-muted-foreground size-3" />
              </a>
            )}
            {data.baseAsset.website && (
              <a target="_blank" rel="noopener,noreferer" href={data.baseAsset.website}>
                <Globe className="stroke-muted-foreground size-3" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2">
        <Button className="gap-2" size="sm">
          <Zap className="size-4" />
          {buyAmount}
        </Button>

        <div className="flex gap-2">
          <p className="text-muted-foreground">
            Txs
            <span className="text-foreground">
              {" "}
              {formatAmount(data.stats1h.numBuys + data.stats1h.numSells, { decimals: 0 })}
            </span>
          </p>
          <p className="text-muted-foreground">
            Vol
            <span className="text-foreground">
              {" "}
              {formatCurrency(data.stats1h.buyVolume, { abbreviate: true, decimals: 0 })}
            </span>
          </p>
          <p className="text-muted-foreground">
            MC
            <span className="text-foreground">
              {" "}
              {formatCurrency(data.baseAsset.mcap, { abbreviate: true })}
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Gems

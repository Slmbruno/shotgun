"use client"

import React from "react"
import {
  ChefHat,
  Crown,
  Globe,
  Pill,
  Settings2,
  Telescope,
  Twitter,
  User2,
  UserRoundCheck,
} from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import BuyCell from "~/app/trending/_components/TokensTable/BuyCell"
import { calculateTimeElapsed } from "~/app/trending/_components/TokensTable/columns"
import TradeBar from "~/app/trending/_components/TradeBar"
import { Button, Image, Input } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import CopyButton from "~/components/ui/CopyButton"

import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { Gem } from "../types"

type Props = {
  title: string
  data: Gem[]
  pageKey: TPageKey
}

const Gems = ({ title, data, pageKey }: Props) => {
  return (
    <div className="border-border relative w-full overflow-hidden rounded-md border">
      <div className="bg-card border-border flex items-center justify-between border-b px-4 py-3">
        <h1 className="text-base font-medium">{title}</h1>
        <div className="flex items-center gap-2">
          <Input placeholder="Search by time" className="w-32" />

          <TradeBar pageKey={pageKey} />

          <Button variant="ghost" size="icon">
            <Settings2 className="size-4" />
          </Button>
        </div>
      </div>

      <div className="custom-scrollbar flex h-full flex-col gap-1 overflow-y-scroll p-1">
        {data.map((gem, index) => (
          <GemCard key={index} data={gem} />
        ))}
      </div>
    </div>
  )
}

function GemCard({ data }: { data: Gem }) {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="border-border flex items-center justify-between border-b px-4 py-3">
      <div className="flex items-center gap-4">
        <div className="flex flex-col items-center gap-2.5">
          <Image
            alt=""
            src={data.baseAsset.icon}
            className="border-border size-16 shrink-0 rounded-full border"
          />
          <div className="bg-input h-0.5 w-full rounded-full">
            <span className="bg-muted-foreground flex h-full w-1/2" />
          </div>
        </div>

        <div className="truncate">
          <div className="flex items-center gap-1">
            <p className="truncate text-base">
              {data.baseAsset.symbol}{" "}
              <span className="text-muted-foreground truncate">{data.baseAsset.name}</span>
            </p>
            <CopyButton text={data.baseAsset.id} size={12} />
          </div>

          <div className="flex items-center gap-3">
            <p className="text-positive-foreground">
              {calculateTimeElapsed(Number(data.createdAt))}
            </p>
            <div className="flex items-center gap-2">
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

          <div className="flex items-center gap-1.5">
            <Badge variant="outline">
              <UserRoundCheck className="size-3" />
              {formatPercentage()}
            </Badge>
            <Badge variant="outline">
              <ChefHat className="size-3" />
              {formatPercentage()}
            </Badge>
            <Badge variant="outline">
              <Crown className="size-3" />0
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2">
        <BuyCell address={data.baseAsset.id} className="w-fit" />

        <div className="flex gap-2">
          <p className="text-muted-foreground">
            V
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

        <div className="flex gap-2">
          <p className="text-muted-foreground flex items-center gap-1">
            <User2 className="stroke-muted-foreground size-3" />
            <span className="text-foreground">
              {" "}
              {formatAmount(data.stats1h.numBuys + data.stats1h.numSells, { decimals: 0 })}
            </span>
          </p>
          <p className="text-muted-foreground">
            TXs
            <span className="text-foreground">
              {" "}
              {formatAmount(data.stats1h.numBuys + data.stats1h.numSells, { decimals: 0 })}
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Gems

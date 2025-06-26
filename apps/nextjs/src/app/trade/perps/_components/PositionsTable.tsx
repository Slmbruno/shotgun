import React, { useState } from "react"
import * as hl from "@nktkas/hyperliquid"
import { toast } from "sonner"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useExchangeClient } from "~/app/trade/perps/_hooks"

import { Badge } from "~/components/ui/Badge"
import Button from "~/components/ui/Button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import Input from "~/components/ui/Input"
import Slider from "~/components/ui/Slider"

import { cn } from "@shotgun/utils"

import {
  formatHyperliquidPrice,
  formatHyperliquidSize,
  getAssetLogoHyperliquid,
} from "~/app/trade/perps/utils"
import { ComputedPosition } from "../page.client"

const MarketCloseDialog = ({
  position,
  webData2,
  midPrice,
}: {
  position: hl.AssetPosition["position"]
  webData2?: hl.WsWebData2
  midPrice: string
}) => {
  const maxSizeInputDecimals = 2
  const maxSize = Number(position.positionValue)

  const [amount, setAmount] = useState(maxSize.toFixed(2))

  const exchangeClientQuery = useExchangeClient()

  const isValid = Number(amount) > 0

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="link" className="text-primary px-0">
          Market
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Market Close</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <p className="mb-5">This will attempt to immediately close the position.</p>
          <div>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              suffix="USD"
              placeholder="Size"
            />

            <div className="mt-6 w-full">
              <Slider
                max={maxSize}
                step={maxSize / 50}
                onValueChange={(v) => {
                  if (v[0] === undefined) return

                  setAmount(String(v[0] > 0 ? v[0].toFixed(maxSizeInputDecimals) : 0))
                }}
                value={[Number(amount)]}
              />
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              disabled={!isValid}
              onClick={async () => {
                if (!exchangeClientQuery.data || !webData2) {
                  return
                }

                const assetIndex = webData2.meta.universe.findIndex((a) => a.name === position.coin)
                const asset = webData2.meta.universe.find((a) => a.name === position.coin)

                if (!asset) return

                const dir = Number(position.szi) > 0 ? "long" : "short"
                // direction of the cancelation order
                const oppositeDir = dir === "short" ? "long" : "short"

                const size = Number(amount) / Number(midPrice)
                const formattedSize = formatHyperliquidSize(size, asset.szDecimals)

                try {
                  await exchangeClientQuery.data.order({
                    grouping: "na",
                    orders: [
                      {
                        a: assetIndex,
                        // closing should make the opposite direction
                        b: oppositeDir === "long",
                        p:
                          oppositeDir === "long"
                            ? formatHyperliquidPrice(Number(midPrice) * 1.1, asset.szDecimals)
                            : formatHyperliquidPrice(Number(midPrice) * 0.9, asset.szDecimals),
                        r: true, // hyperliquid sets this to true when "cancelling"
                        s: formattedSize,
                        t: {
                          limit: {
                            tif: "FrontendMarket",
                          },
                        },
                      },
                    ],
                  })
                } catch (e) {
                  if (e instanceof Error) {
                    toast.error(e.message)
                  } else {
                    toast.error("There was an error closing the order")
                  }
                }
              }}
            >
              Confirm
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const LimitCloseDialog = ({
  position,
  webData2,
  midPrice,
}: {
  position: hl.AssetPosition["position"]
  webData2?: hl.WsWebData2
  midPrice: string
}) => {
  const maxSizeInputDecimals = 2
  const maxSize = Number(position.positionValue)

  const [price, setPrice] = useState("")
  const [amount, setAmount] = useState(maxSize.toFixed(2))

  const exchangeClientQuery = useExchangeClient()

  const isValid = Number(amount) > 0 && Number(price) > 0

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="link" className="text-primary px-0">
          Limit
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Limit Close</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <p className="mb-5">This will attempt to immediately close the position.</p>
          <div>
            <div className="mb-2 flex gap-2">
              <Input
                className="flex-1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Price (USD)"
              />
              <Button
                variant="outline"
                onClick={() => {
                  setPrice(midPrice)
                }}
              >
                Mid
              </Button>
            </div>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              suffix="USD"
              placeholder="Size"
            />

            <div className="mt-6 w-full">
              <Slider
                max={maxSize}
                step={maxSize / 50}
                onValueChange={(v) => {
                  if (v[0] === undefined) return

                  setAmount(String(v[0] > 0 ? v[0].toFixed(maxSizeInputDecimals) : 0))
                }}
                value={[Number(amount)]}
              />
            </div>
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              disabled={!isValid}
              onClick={async () => {
                if (!exchangeClientQuery.data || !webData2) {
                  return
                }

                const assetIndex = webData2.meta.universe.findIndex((a) => a.name === position.coin)
                const asset = webData2.meta.universe.find((a) => a.name === position.coin)

                if (!asset) return

                const dir = Number(position.szi) > 0 ? "long" : "short"
                // direction of the cancelation order
                const oppositeDir = dir === "short" ? "long" : "short"

                const size = Number(amount) / Number(midPrice)
                const formattedSize = formatHyperliquidSize(size, asset.szDecimals)

                try {
                  await exchangeClientQuery.data.order({
                    grouping: "na",
                    orders: [
                      {
                        a: assetIndex,
                        // closing should make the opposite direction
                        b: oppositeDir === "long",
                        p: formatHyperliquidPrice(Number(price), asset.szDecimals),
                        r: true, // hyperliquid sets this to true when "cancelling"
                        s: formattedSize,
                        t: {
                          limit: {
                            tif: "Gtc",
                          },
                        },
                      },
                    ],
                  })
                } catch (e) {
                  if (e instanceof Error) {
                    toast.error(e.message)
                  } else {
                    toast.error("There was an error closing the order")
                  }
                }
              }}
            >
              Confirm
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function PositionsTable({
  data,
  allMids,
}: {
  data: ComputedPosition[]
  allMids?: hl.AllMids
}) {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <table className="w-full">
      <thead>
        <tr>
          <th className="p-2 text-left">Asset</th>
          <th className="p-2 text-left">Type</th>
          <th className="p-2 text-left">Size</th>
          <th className="p-2 text-left">Position Value</th>
          <th className="p-2 text-left">Entry Price</th>
          <th className="p-2 text-left">Mark Price</th>
          <th className="p-2 text-left">PNL</th>
          <th className="p-2 text-left">Margin</th>
          <th className="p-2 text-left">Liq. Price</th>
          <th className="p-2 text-left">Close</th>
          <th className="p-2 text-left">TP/SL</th>
        </tr>
      </thead>
      <tbody>
        {data.map((entry) => {
          const size = Number(entry.position.szi)
          const dir = size > 0 ? "long" : "short"

          return (
            <tr key={entry.position.coin}>
              <td className="p-2">
                <div className="flex items-center gap-x-2">
                  <img src={getAssetLogoHyperliquid(entry.position.coin)} className="h-5 w-5" />
                  <div>
                    <div className="font-medium">{entry.position.coin}</div>
                    <div className="text-muted-foreground medium text-xs">
                      {entry.position.leverage.value}x
                    </div>
                  </div>
                </div>
              </td>
              <td className="p-2">
                <Badge
                  className="inline-flex font-semibold uppercase"
                  variant={dir === "short" ? "destructive" : "positive"}
                >
                  {dir === "short" ? "Short" : "Long"}
                </Badge>
              </td>
              <td className="p-2 text-[var(--side-color)]">
                {Math.abs(size)} {entry.position.coin}
              </td>
              <td className="p-2">{formatCurrency(entry.position.positionValue)}</td>
              <td className="p-2">{formatCurrency(entry.position.entryPx)}</td>
              <td className="p-2">{formatCurrency(entry.markPrice)}</td>
              <td
                className={cn("p-2", {
                  "text-destructive": Number(entry.position.unrealizedPnl) < 0,
                  "text-primary": Number(entry.position.unrealizedPnl) > 0,
                })}
              >
                {formatCurrency(entry.position.unrealizedPnl)}
              </td>
              <td className="p-2">{formatCurrency(entry.position.marginUsed)}</td>
              <td className="p-2">
                {entry.position.liquidationPx
                  ? formatCurrency(entry.position.liquidationPx)
                  : "N/A"}
              </td>
              <td className="p-2">
                <div className="flex flex-nowrap items-center gap-x-2">
                  <LimitCloseDialog
                    position={entry.position}
                    midPrice={allMids?.[entry.position.coin] ?? "0"}
                  />
                  <MarketCloseDialog
                    position={entry.position}
                    midPrice={allMids?.[entry.position.coin] ?? "0"}
                  />
                </div>
              </td>
              <td className="p-2">
                {entry.takeProfit?.triggerPx ?? "--"} / {entry.stopLoss?.triggerPx ?? "--"}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

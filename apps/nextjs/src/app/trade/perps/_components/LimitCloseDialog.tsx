import { useState } from "react"
import * as hl from "@nktkas/hyperliquid"
import { toast } from "sonner"

import { useExchangeClient } from "../_hooks"

import { Button, Input, Slider } from "~/components/ui"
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

import { cn } from "@shotgun/utils"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"
import { BUILDER_FEES, formatHyperliquidPrice, formatHyperliquidSize } from "../utils"

const LimitCloseDialog = ({
  position,
  midPrice,
}: {
  position: hl.AssetPosition["position"]
  midPrice: string
}) => {
  const maxSizeInputDecimals = 2

  const [price, setPrice] = useState("")

  // calculate this
  const maxSize = price
    ? Number(Math.abs(Number(position.szi)) * Number(price))
    : Number(position.positionValue)

  const [amount, setAmount] = useState(maxSize.toFixed(2))

  const exchangeClientQuery = useExchangeClient()

  const webData2 = useHyperliquidStore((state) => state.webData2)

  const isValid = Number(amount) > 0 && Number(price) > 0 && Number(amount) <= maxSize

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
                onChange={(e) => {
                  setPrice(e.target.value)
                }}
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

            <div className="relative z-10 mt-6 mb-5 w-full">
              <Slider
                className="pb-8"
                max={maxSize}
                step={maxSize / 50}
                onValueChange={(v) => {
                  if (v[0] === undefined) return

                  setAmount(String(v[0] > 0 ? v[0].toFixed(maxSizeInputDecimals) : 0))
                }}
                value={[Number(amount)]}
              />

              {/* TODO: this could be dynamic later on */}
              <div className="absolute inset-0 -z-10 mt-4">
                <div
                  className={cn(
                    "text-foreground-tertiary absolute left-0 text-xs transition-all",
                    Number(amount) > 0 && "text-foreground"
                  )}
                >
                  0%
                </div>
                <div
                  className={cn(
                    "text-foreground-tertiary absolute left-[25%] -translate-x-[25%] text-xs transition-all",
                    Number(amount) >= 0.25 * maxSize && "text-foreground"
                  )}
                >
                  25%
                </div>
                <div
                  className={cn(
                    "text-foreground-tertiary absolute left-[50%] -translate-x-[50%] text-xs transition-all",
                    Number(amount) >= 0.5 * maxSize && "text-foreground"
                  )}
                >
                  50%
                </div>
                <div
                  className={cn(
                    "text-foreground-tertiary absolute left-[75%] -translate-x-[75%] text-xs transition-all",
                    Number(amount) >= 0.75 * maxSize && "text-foreground"
                  )}
                >
                  75%
                </div>
                <div
                  className={cn(
                    "text-foreground-tertiary absolute right-0 text-xs transition-all",
                    Number(amount) === Number(maxSize.toFixed(maxSizeInputDecimals)) &&
                      "text-foreground"
                  )}
                >
                  100%
                </div>
              </div>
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
              onClick={() => {
                if (!exchangeClientQuery.data || !webData2) {
                  return
                }

                const assetIndex = webData2.meta.universe.findIndex((a) => a.name === position.coin)
                const asset = webData2.meta.universe.find((a) => a.name === position.coin)

                if (!asset) return

                const dir = Number(position.szi) > 0 ? "long" : "short"
                // direction of the cancelation order
                const oppositeDir = dir === "short" ? "long" : "short"

                const size = Number(amount) / Number(price)
                const formattedSize = formatHyperliquidSize(size, asset.szDecimals)

                const orderResponse = exchangeClientQuery.data.order({
                  grouping: "na",
                  builder: BUILDER_FEES,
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

                toast.promise(orderResponse, {
                  loading: "Placing order...",
                  success: "Order placed",
                  error: (e) => {
                    if (e instanceof Error) {
                      if (e.message.includes("Order must have minimum value of $10")) {
                        return "Order must have minimum value of $10"
                      } else {
                        return e.message
                      }
                    } else {
                      return "There was an error placing the order"
                    }
                  },
                })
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

export default LimitCloseDialog

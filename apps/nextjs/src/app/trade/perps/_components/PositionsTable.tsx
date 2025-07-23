import React, { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import * as hl from "@nktkas/hyperliquid"
import { useMutation } from "@tanstack/react-query"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { Edit2Icon } from "lucide-react"
import { toast } from "sonner"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useExchangeClient } from "~/app/trade/perps/_hooks"

import { ComputedPosition } from "~/app/trade/perps/_components/account-table"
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
import { Label } from "~/components/ui/Label"
import Slider from "~/components/ui/Slider"
import {
  HeaderTableRow,
  Table,
  TableBody,
  TableCell,
  TableFallback,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table-v2"

import { cn } from "@shotgun/utils"

import {
  formatHyperliquidPrice,
  formatHyperliquidSize,
  getAssetLogoHyperliquid,
} from "~/app/trade/perps/utils"
import { env } from "~/env"
import { useHyperliquidStore } from "../hyperliquid-store"

type TPSLDialogProps = {
  position: hl.AssetPosition["position"]
  markPrice: string
  takeProfit?: hl.FrontendOrder | null
  stopLoss?: hl.FrontendOrder | null
}

const TPSLDialog = ({ position, markPrice, takeProfit, stopLoss }: TPSLDialogProps) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Edit2Icon className="size-3" />
        </Button>
      </DialogTrigger>
      <TPSLDialogContent
        key={String(isOpen)}
        position={position}
        markPrice={markPrice}
        takeProfit={takeProfit}
        stopLoss={stopLoss}
        onClose={() => setIsOpen(false)}
      />
    </Dialog>
  )
}

type TakeProfitStopLossState = {
  mode: "numerical" | "percentage"
  value: string
}

const TPSLDialogContent = ({
  position,
  markPrice,
  takeProfit,
  stopLoss,
  onClose,
}: TPSLDialogProps & {
  onClose: () => void
}) => {
  const [takeProfitState, setTakeProfitState] = useState<TakeProfitStopLossState>({
    mode: "numerical",
    value: "",
  })

  const [stopLossState, setStopLossState] = useState<TakeProfitStopLossState>({
    mode: "numerical",
    value: "",
  })

  const webData2 = useHyperliquidStore((state) => state.webData2)
  const activeAssetData = useHyperliquidStore((state) => state.activeAssetData)

  const exchangeClientQuery = useExchangeClient()

  // cancel take profits and stop losses
  const cancelOrderMutation = useMutation({
    mutationFn: async (args: hl.CancelParameters) => {
      if (!exchangeClientQuery.data) {
        return
      }

      const cancelOrderResponse = exchangeClientQuery.data.cancel(args)

      toast.promise(cancelOrderResponse, {
        loading: "Cancelling order...",
        success: "Order cancelled",
        error: "There was an error cancelling the order",
      })

      return cancelOrderResponse
    },
  })

  // cancel take profits and stop losses
  const createTpslOrderMutation = useMutation({
    mutationFn: async (args: hl.OrderParameters) => {
      if (!exchangeClientQuery.data) {
        return
      }

      await exchangeClientQuery.data.order(args)
    },
    onSuccess: () => {
      onClose()
      toast.success("Order placed")
    },
    onError: () => {
      toast.error("There was an error placing the order")
    },
  })

  // TODO: this is really inneficient
  const assetIndex = webData2?.meta.universe.findIndex((a) => a.name === position.coin)
  const asset = webData2?.meta.universe.find((a) => a.name === position.coin)

  const szDecimals = asset?.szDecimals ?? 2
  const leverage = activeAssetData?.leverage.value ?? 1
  const originalOrderSide = Number(position.szi) > 0 ? "long" : "short"

  const { formatCurrency } = useCurrencyFormatter()

  const { tpPrice, tpPercentage, expectedProfit } = useMemo(() => {
    let newPrice = ""

    // this is necessary to handle when user deletes every character from the input
    if (takeProfitState.value !== "") {
      newPrice =
        takeProfitState.mode === "numerical"
          ? takeProfitState.value
          : formatHyperliquidPrice(
              originalOrderSide === "long"
                ? Number(position.entryPx) * (1 + Number(takeProfitState.value) / leverage / 100)
                : Number(position.entryPx) * (1 - Number(takeProfitState.value) / leverage / 100),
              szDecimals
            )
    }

    return {
      tpPrice: newPrice,
      tpPercentage:
        takeProfitState.mode === "percentage"
          ? takeProfitState.value
          : // TODO: calculate percentage based on price
            "",
      expectedProfit:
        Number(newPrice) > 0
          ? Math.abs(Number(position.entryPx) - Number(newPrice)) * Number(position.szi)
          : 0,
    }
  }, [takeProfitState, originalOrderSide, leverage, position.entryPx, position.szi, szDecimals])

  const { slPrice, slPercentage, expectedLoss } = useMemo(() => {
    let newPrice = ""

    // this is necessary to handle when user deletes every character from the input
    if (stopLossState.value !== "") {
      newPrice =
        stopLossState.mode === "numerical"
          ? stopLossState.value
          : formatHyperliquidPrice(
              originalOrderSide === "long"
                ? Number(position.entryPx) * (1 - Number(stopLossState.value) / leverage / 100)
                : Number(position.entryPx) * (1 + Number(stopLossState.value) / leverage / 100),
              szDecimals
            )
    }

    return {
      slPrice: newPrice,
      slPercentage:
        stopLossState.mode === "percentage"
          ? stopLossState.value
          : // TODO: calculate percentage based on price
            "",
      expectedLoss:
        Number(newPrice) > 0
          ? Math.abs(Number(position.entryPx) - Number(newPrice)) * Number(position.szi)
          : 0,
    }
  }, [stopLossState, originalOrderSide, leverage, position.entryPx, position.szi, szDecimals])

  const isValid = Number(tpPrice) > 0 || Number(slPrice) > 0
  const pendingActions = cancelOrderMutation.isPending

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>TP/SL for Position</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <div className="flex flex-col gap-y-2">
          <div className="flex justify-between">
            <div className="text-muted-foreground">Coin</div>
            <div>{position.coin}</div>
          </div>
          <div className="flex justify-between">
            <div className="text-muted-foreground">Position</div>
            <div
              className={cn({
                "text-destructive": Number(position.szi) < 0,
                "text-primary": Number(position.szi) > 0,
              })}
            >
              {position.szi} {position.coin}
            </div>
          </div>
          <div className="flex justify-between">
            <div className="text-muted-foreground">Entry Price</div>
            <div>{position.entryPx}</div>
          </div>
          <div className="flex justify-between">
            <div className="text-muted-foreground">Mark Price</div>
            <div>{markPrice}</div>
          </div>
          {takeProfit ? (
            <div className="flex justify-between">
              <div className="text-muted-foreground">Take Profit</div>
              <div>
                {takeProfit.triggerCondition}{" "}
                <Button
                  variant="link"
                  size="sm"
                  className="text-primary ml-2 px-0"
                  onClick={() => {
                    if (assetIndex === undefined) {
                      return
                    }

                    void cancelOrderMutation.mutate({
                      cancels: [
                        {
                          a: assetIndex,
                          o: takeProfit.oid,
                        },
                      ],
                    })
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2">
                <div>
                  <Label className="text-muted-foreground mb-2 inline-block" htmlFor="tpPrice">
                    TP Price{" "}
                  </Label>
                  <Input
                    type="number"
                    id="tpPrice"
                    placeholder="TP Price"
                    suffix="$"
                    value={tpPrice}
                    onChange={(v) => {
                      setTakeProfitState({
                        mode: "numerical",
                        value: v.target.value,
                      })
                    }}
                  />
                </div>
                <div>
                  <Label className="text-muted-foreground mb-2 inline-block" htmlFor="tpPercentage">
                    Gain
                  </Label>
                  <Input
                    type="number"
                    id="tpPercentage"
                    placeholder="Gain"
                    suffix="%"
                    value={tpPercentage}
                    onChange={(v) => {
                      setTakeProfitState({
                        mode: "percentage",
                        value: v.target.value,
                      })
                    }}
                  />
                </div>
              </div>
              {expectedProfit > 0 && (
                <p className="text-muted-foreground mt-1 text-right text-xs">
                  Expected profit: {formatCurrency(expectedProfit)}
                </p>
              )}
            </div>
          )}
          {stopLoss ? (
            <div className="flex justify-between">
              <div className="text-muted-foreground">Stop Loss</div>
              <div>
                {stopLoss.triggerCondition}{" "}
                <Button
                  variant="link"
                  size="sm"
                  className="text-primary ml-2 px-0"
                  onClick={() => {
                    if (assetIndex === undefined) {
                      return
                    }

                    void cancelOrderMutation.mutate({
                      cancels: [
                        {
                          a: assetIndex,
                          o: stopLoss.oid,
                        },
                      ],
                    })
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2">
                <div>
                  <Label className="text-muted-foreground mb-2 inline-block" htmlFor="slPrice">
                    SL Price
                  </Label>
                  <Input
                    type="number"
                    id="slPrice"
                    placeholder="SL Price"
                    suffix="$"
                    value={slPrice}
                    onChange={(v) => {
                      setStopLossState({
                        mode: "numerical",
                        value: v.target.value,
                      })
                    }}
                  />
                </div>
                <div>
                  <Label className="text-muted-foreground mb-2 inline-block" htmlFor="slPercentage">
                    SL %
                  </Label>
                  <Input
                    type="number"
                    id="slPercentage"
                    placeholder="Loss"
                    suffix="%"
                    value={slPercentage}
                    onChange={(v) => {
                      setStopLossState({
                        mode: "percentage",
                        value: v.target.value,
                      })
                    }}
                  />
                </div>
              </div>
              {expectedLoss > 0 && (
                <p className="text-muted-foreground mt-1 text-right text-xs">
                  Expected loss: {formatCurrency(expectedLoss)}
                </p>
              )}
            </div>
          )}
        </div>
      </DialogBody>
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <DialogClose asChild>
          <Button
            disabled={!isValid || pendingActions}
            onClick={() => {
              if (!exchangeClientQuery.data || !webData2 || assetIndex === undefined || !asset) {
                return
              }

              const isLong = originalOrderSide === "long"

              createTpslOrderMutation.mutate({
                grouping: "positionTpsl",
                orders: [
                  tpPrice
                    ? {
                        a: assetIndex,
                        // take profit and stop loss are the opposite of initial position
                        b: !isLong,
                        p: isLong
                          ? formatHyperliquidPrice(Number(tpPrice) * 0.9, szDecimals)
                          : formatHyperliquidPrice(Number(tpPrice) * 1.1, szDecimals),
                        r: true,
                        s: "0",
                        t: {
                          trigger: { isMarket: true, tpsl: "tp", triggerPx: tpPrice },
                        } as const,
                      }
                    : null,
                  slPrice
                    ? {
                        a: assetIndex,
                        b: !isLong,
                        p: isLong
                          ? formatHyperliquidPrice(Number(slPrice) * 0.9, szDecimals)
                          : formatHyperliquidPrice(Number(slPrice) * 1.1, szDecimals),
                        r: true,
                        s: "0",
                        t: {
                          trigger: { isMarket: true, tpsl: "sl", triggerPx: slPrice },
                        } as const,
                      }
                    : null,
                ].filter((entry) => entry !== null),
              })
            }}
          >
            Confirm
          </Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  )
}

const MarketCloseDialog = ({
  position,
  midPrice,
}: {
  position: hl.AssetPosition["position"]
  midPrice: string
}) => {
  const maxSizeInputDecimals = 2
  const maxSize = Number(position.positionValue)

  const [amount, setAmount] = useState(maxSize.toFixed(2))

  const exchangeClientQuery = useExchangeClient()
  const { formatCurrency } = useCurrencyFormatter()

  const webData2 = useHyperliquidStore((state) => state.webData2)

  const asset = webData2?.meta.universe.find((a) => a.name === position.coin)
  const size = Number(amount) / Number(midPrice)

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

          <div className="mb-5 flex flex-col gap-y-2">
            <div className="flex justify-between">
              <div className="text-muted-foreground">Size</div>
              <div
                className={cn({
                  "text-destructive": Number(position.szi) > 0,
                  "text-primary": Number(position.szi) < 0,
                })}
              >
                {formatHyperliquidSize(size, asset?.szDecimals ?? 2)} {position.coin}
              </div>
            </div>
            <div className="flex justify-between">
              <div className="text-muted-foreground">Market Price</div>
              <div>{formatCurrency(midPrice)}</div>
            </div>
          </div>

          <div>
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
                    "text-muted-foreground absolute left-0 text-xs transition-all",
                    Number(amount) > 0 && "text-foreground"
                  )}
                >
                  0%
                </div>
                <div
                  className={cn(
                    "text-muted-foreground absolute left-[25%] -translate-x-[25%] text-xs transition-all",
                    Number(amount) >= 0.25 * maxSize && "text-foreground"
                  )}
                >
                  25%
                </div>
                <div
                  className={cn(
                    "text-muted-foreground absolute left-[50%] -translate-x-[50%] text-xs transition-all",
                    Number(amount) >= 0.5 * maxSize && "text-foreground"
                  )}
                >
                  50%
                </div>
                <div
                  className={cn(
                    "text-muted-foreground absolute left-[75%] -translate-x-[75%] text-xs transition-all",
                    Number(amount) >= 0.75 * maxSize && "text-foreground"
                  )}
                >
                  75%
                </div>
                <div
                  className={cn(
                    "text-muted-foreground absolute right-0 text-xs transition-all",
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
                // TODO: move this to use mutation
                // improve feedback messages
                // also applies to limit close and probably tp/sl
                if (!exchangeClientQuery.data || !webData2) {
                  return
                }

                const assetIndex = webData2.meta.universe.findIndex((a) => a.name === position.coin)

                if (!asset) return

                const dir = Number(position.szi) > 0 ? "long" : "short"
                // direction of the cancelation order
                const oppositeDir = dir === "short" ? "long" : "short"

                const formattedSize = formatHyperliquidSize(size, asset.szDecimals)

                const orderResponse = exchangeClientQuery.data.order({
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
                    "text-muted-foreground absolute left-0 text-xs transition-all",
                    Number(amount) > 0 && "text-foreground"
                  )}
                >
                  0%
                </div>
                <div
                  className={cn(
                    "text-muted-foreground absolute left-[25%] -translate-x-[25%] text-xs transition-all",
                    Number(amount) >= 0.25 * maxSize && "text-foreground"
                  )}
                >
                  25%
                </div>
                <div
                  className={cn(
                    "text-muted-foreground absolute left-[50%] -translate-x-[50%] text-xs transition-all",
                    Number(amount) >= 0.5 * maxSize && "text-foreground"
                  )}
                >
                  50%
                </div>
                <div
                  className={cn(
                    "text-muted-foreground absolute left-[75%] -translate-x-[75%] text-xs transition-all",
                    Number(amount) >= 0.75 * maxSize && "text-foreground"
                  )}
                >
                  75%
                </div>
                <div
                  className={cn(
                    "text-muted-foreground absolute right-0 text-xs transition-all",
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

const PositionActionsContainer = ({ position }: { position: hl.AssetPosition["position"] }) => {
  const allMids = useHyperliquidStore((state) => state.allMids)

  return (
    <div className="flex flex-nowrap items-center gap-x-2">
      <LimitCloseDialog position={position} midPrice={allMids?.[position.coin] ?? "0"} />
      <MarketCloseDialog position={position} midPrice={allMids?.[position.coin] ?? "0"} />
    </div>
  )
}

const columnHelper = createColumnHelper<ComputedPosition>()

export default function PositionsTable({
  data,
  onAssetClick,
}: {
  data: ComputedPosition[]
  onAssetClick?: (asset: string) => void
}) {
  const router = useRouter()
  const { formatCurrency } = useCurrencyFormatter()

  const columns = useMemo(() => {
    return [
      columnHelper.accessor("position.coin", {
        header: "Asset",
        cell: ({ row }) => (
          <div className="flex items-center gap-x-2">
            <img src={getAssetLogoHyperliquid(row.original.position.coin)} className="h-5 w-5" />
            <div>
              {onAssetClick ? (
                <button
                  className="hover:text-foreground/90 cursor-pointer font-medium hover:underline"
                  onClick={() => onAssetClick(row.original.position.coin)}
                >
                  {row.original.position.coin}
                </button>
              ) : (
                <div className="font-medium group-hover:underline">
                  {row.original.position.coin}
                </div>
              )}
              <div className="text-muted-foreground medium text-xs">
                {row.original.position.leverage.value}x
              </div>
            </div>
          </div>
        ),
      }),
      columnHelper.display({
        header: "Type",
        cell: ({ row }) => {
          const dir = Number(row.original.position.szi) > 0 ? "long" : "short"

          return (
            <Badge
              className="inline-flex font-semibold uppercase"
              variant={dir === "short" ? "destructive" : "positive"}
            >
              {dir === "short" ? "Short" : "Long"}
            </Badge>
          )
        },
      }),
      columnHelper.accessor("position.szi", {
        header: "Size",
        cell: ({ row }) => {
          return (
            <div>
              {Math.abs(Number(row.original.position.szi))} {row.original.position.coin}
            </div>
          )
        },
      }),
      columnHelper.accessor("position.positionValue", {
        header: "Position Value",
        cell: ({ row }) => {
          return <div>{formatCurrency(row.original.position.positionValue)}</div>
        },
      }),
      columnHelper.accessor("position.unrealizedPnl", {
        header: "PnL",
        cell: ({ row }) => {
          return (
            <div
              className={cn("p-2", {
                "text-destructive": Number(row.original.position.unrealizedPnl) < 0,
                "text-primary": Number(row.original.position.unrealizedPnl) > 0,
              })}
            >
              {formatCurrency(row.original.position.unrealizedPnl)}
            </div>
          )
        },
      }),
      columnHelper.accessor("position.marginUsed", {
        header: "Margin",
        cell: ({ row }) => {
          return <div>{formatCurrency(row.original.position.marginUsed)}</div>
        },
      }),
      columnHelper.accessor("position.entryPx", {
        header: "Entry Price",
        cell: ({ row }) => {
          return <div>{formatCurrency(row.original.position.entryPx)}</div>
        },
      }),
      columnHelper.accessor("markPrice", {
        header: "Mark Price",
        cell: ({ row }) => {
          return <div>{formatCurrency(row.original.markPrice)}</div>
        },
      }),
      columnHelper.accessor("position.liquidationPx", {
        header: "Liq. Price",
        cell: ({ row }) => {
          return (
            <div>
              {row.original.position.liquidationPx
                ? formatCurrency(row.original.position.liquidationPx)
                : "N/A"}
            </div>
          )
        },
      }),
      columnHelper.display({
        header: "TP/SL",
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-1">
              {row.original.takeProfit?.triggerPx ?? "--"} /{" "}
              {row.original.stopLoss?.triggerPx ?? "--"}
              <TPSLDialog
                position={row.original.position}
                markPrice={row.original.markPrice}
                takeProfit={row.original.takeProfit}
                stopLoss={row.original.stopLoss}
              />
            </div>
          )
        },
      }),
      columnHelper.display({
        header: "Close",
        cell: ({ row }) => {
          return <PositionActionsContainer position={row.original.position} />
        },
      }),
    ]
  }, [formatCurrency, onAssetClick])

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: {
      sorting: [{ id: "position_positionValue", desc: true }],
    },
    debugTable: env.NODE_ENV === "development",
  })

  const onMouseUp = (event: React.MouseEvent, coin: string) => {
    if (event.button === 1) {
      window.open(`/trade/perps?asset=${coin}`, "_blank")
    }
  }

  const handleClick = (event: React.MouseEvent, coin: string) => {
    if (event.ctrlKey || event.metaKey) {
      window.open(`/trade/perps?asset=${coin}`, "_blank")
    } else {
      router.push(`/trade/perps?asset=${coin}`)
    }
  }

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <HeaderTableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead
                key={header.id}
                header={header}
                onSortClick={header.column.getToggleSortingHandler()}
              />
            ))}
          </HeaderTableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.length ? (
          table.getRowModel().rows.map((row) => (
            <TableRow
              key={row.id}
              className="group cursor-pointer"
              onClick={(e) => handleClick(e, row.original.position.coin)}
              onMouseUp={(e) => onMouseUp(e, row.original.position.coin)}
            >
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : (
          <TableFallback colSpan={columns.length} />
        )}
      </TableBody>
    </Table>
  )
}

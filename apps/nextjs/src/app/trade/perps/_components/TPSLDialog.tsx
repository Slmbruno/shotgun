import { useMemo, useState } from "react"
import * as hl from "@nktkas/hyperliquid"
import { useMutation } from "@tanstack/react-query"
import { Edit2Icon } from "lucide-react"
import { toast } from "sonner"

import { useExchangeClient } from "../_hooks"
import { useCurrencyFormatter } from "@shotgun/hooks"

import { Button, Input } from "~/components/ui"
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
import { Label } from "~/components/ui/Label"

import { cn } from "@shotgun/utils"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"
import { BUILDER_FEES, formatHyperliquidPrice } from "../utils"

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
            <div className="text-foreground-tertiary">Coin</div>
            <div>{position.coin}</div>
          </div>
          <div className="flex justify-between">
            <div className="text-foreground-tertiary">Position</div>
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
            <div className="text-foreground-tertiary">Entry Price</div>
            <div>{position.entryPx}</div>
          </div>
          <div className="flex justify-between">
            <div className="text-foreground-tertiary">Current Price</div>
            <div>{markPrice}</div>
          </div>
          {takeProfit ? (
            <div className="flex justify-between">
              <div className="text-foreground-tertiary">Take Profit</div>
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
                  <Label className="text-foreground-tertiary mb-2 inline-block" htmlFor="tpPrice">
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
                  <Label
                    className="text-foreground-tertiary mb-2 inline-block"
                    htmlFor="tpPercentage"
                  >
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
                <p className="text-foreground-tertiary mt-1 text-right text-xs">
                  Expected profit: {formatCurrency(expectedProfit)}
                </p>
              )}
            </div>
          )}
          {stopLoss ? (
            <div className="flex justify-between">
              <div className="text-foreground-tertiary">Stop Loss</div>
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
                  <Label className="text-foreground-tertiary mb-2 inline-block" htmlFor="slPrice">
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
                  <Label
                    className="text-foreground-tertiary mb-2 inline-block"
                    htmlFor="slPercentage"
                  >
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
                <p className="text-foreground-tertiary mt-1 text-right text-xs">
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
                builder: BUILDER_FEES,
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

export default TPSLDialog

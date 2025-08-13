import React, { useEffect, useMemo, useState } from "react"
import * as hl from "@nktkas/hyperliquid"
import useLocalStorageState from "use-local-storage-state"

import { TimeAgo } from "../../spot/_components/AllTradesTable/columns"
import MainTab from "~/components/MainTab"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import { useHyperliquidStore } from "../hyperliquid-store"
import { subscriptionClient } from "../utils"

const orderbookTabs = [
  {
    key: "orderbook",
    label: "Order Book",
  },
  {
    key: "trades",
    label: "Trades",
  },
] as const

const PRICE_TICK_CONFIGS = [
  {
    nSigFigs: 5 as const,
  },
  {
    nSigFigs: 5 as const,
    mantissa: 2 as const,
  },
  {
    nSigFigs: 5 as const,
    mantissa: 5 as const,
  },
  {
    nSigFigs: 4 as const,
  },
  {
    nSigFigs: 3 as const,
  },
  {
    nSigFigs: 2 as const,
  },
]

// more than 20 is useless as hyperliquid will only return the top 20 bids and asks
const MAX_ORDERBOOK_ENTRIES = 15

const OrderbookListing = ({ coin }: { coin: string }) => {
  const [activeTab, setActiveTab] = useState<(typeof orderbookTabs)[number]["key"]>(
    orderbookTabs[0].key
  )
  const [coinTrades, setCoinTrades] = useState<hl.WsTrade[]>([])
  const [l2BookData, setL2BookData] = useState<hl.Book>()

  const [displayAsset, setDisplayAsset] = useState<"base" | "usd">("base")
  const [selectedTickOption, setSelectedTickOption] = useLocalStorageState<Record<string, string>>(
    "tick-options",
    {
      defaultValue: {},
    }
  )

  const allMids = useHyperliquidStore((s) => s.allMids)
  const midPrice = allMids?.[coin] ?? "0"

  // order of magnitude was separated from the whole formula to avoid re-running the effect whenever the midPrice changes
  // isOneOffCase is a boolean to determine if we need to unshift an additional value at the beginning of the tick options
  const [priceOrderOfMagnitude, isOneOffCase] = useMemo(() => {
    return [Math.floor(Math.log10(Number(midPrice))), Number(midPrice) > 100_000]
  }, [midPrice])

  const priceTicks = useMemo(() => {
    const localTicks: { nSigFigs?: 2 | 3 | 4 | 5 | null; mantissa?: 2 | 5; label: number }[] =
      PRICE_TICK_CONFIGS.map((entry) => {
        const exponent = priceOrderOfMagnitude - entry.nSigFigs + 1

        return {
          nSigFigs: entry.nSigFigs,
          mantissa: entry.mantissa,
          label: (entry.mantissa ?? 1) * 10 ** exponent,
        }
      })

    if (isOneOffCase) {
      localTicks.unshift({
        nSigFigs: null,
        label: 1,
      })
    }

    return localTicks
  }, [priceOrderOfMagnitude, isOneOffCase])

  const tickOptionsParams =
    priceTicks.find((entry) => entry.label === Number(selectedTickOption[coin])) ?? priceTicks[0]

  useEffect(() => {
    const sub = subscriptionClient.trades({ coin }, (data) => {
      setCoinTrades((current) => [...data, ...current])
    })

    return () => {
      setCoinTrades([])
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [coin])

  useEffect(() => {
    const sub = subscriptionClient.l2Book(
      {
        coin,
        nSigFigs: tickOptionsParams?.nSigFigs,
        mantissa: tickOptionsParams?.mantissa,
      },
      (data) => {
        setL2BookData(data)
      }
    )

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [coin, tickOptionsParams])

  const { bids, asks } = useMemo(() => {
    if (!l2BookData) {
      return {
        bids: [],
        asks: [],
      }
    }

    const bidsFiltered = l2BookData.levels[0].filter((_, index) => index < MAX_ORDERBOOK_ENTRIES)
    const asksFiltered = l2BookData.levels[1].filter((_, index) => index < MAX_ORDERBOOK_ENTRIES)

    let bidsSizeAcc = 0
    let bidsNumberAcc = 0

    const bidsResult = bidsFiltered.map((entry) => ({
      ...entry,
      total: (bidsSizeAcc += Number(entry.sz)),
      nAcc: (bidsNumberAcc += entry.n),
    }))

    let asksSizeAcc = 0
    let asksNumberAcc = 0

    const asksResult: ((typeof l2BookData.levels)[number][number] & {
      total: number
      nAcc: number
    })[] = []

    asksFiltered.forEach((entry) => {
      asksResult.unshift({
        ...entry,
        total: (asksSizeAcc += Number(entry.sz)),
        nAcc: (asksNumberAcc += entry.n),
      })
    })

    return {
      bids: bidsResult,
      asks: asksResult,
    }
  }, [l2BookData])

  // this returns the max number of orders on bid side, and max on ask side
  const { totalBidOrdersNumber, totalAskOrdersNumber } = useMemo(() => {
    return {
      totalBidOrdersNumber: bids.reduce((acc, entry) => acc + entry.n, 0),
      totalAskOrdersNumber: asks.reduce((acc, entry) => acc + entry.n, 0),
    }
  }, [bids, asks])

  // highest number between total bids and asks
  // used for bar size calculation
  const highestOrderCount = Math.max(totalBidOrdersNumber, totalAskOrdersNumber)
  const lowestAsk = Number(asks.at(-1)?.px)
  const highestBid = Number(bids.at(0)?.px)

  const spread = lowestAsk - highestBid
  const spreadPercentage = (lowestAsk / highestBid - 1) * 100

  return (
    <div className="flex h-full flex-col">
      <MainTab
        className="border-b"
        role="orderbook-trades"
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={orderbookTabs.map((tab) => ({ value: tab.key, label: tab.label }))}
      />

      {activeTab === "orderbook" && (
        <div className="flex flex-col overflow-hidden">
          <div className="flex justify-between px-2 py-1">
            <div className="text-xs">
              <Select
                defaultValue={String(priceTicks[0]?.label)}
                onValueChange={(val) => {
                  setSelectedTickOption({
                    ...selectedTickOption,
                    [coin]: val,
                  })
                }}
              >
                <SelectTrigger size="sm" className="border-none">
                  <SelectValue>{tickOptionsParams?.label}</SelectValue>
                </SelectTrigger>
                <SelectContent align="start">
                  {priceTicks.map((entry, index) => (
                    <SelectItem key={index} value={String(entry.label)}>
                      {entry.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="text-xs">
              <Select
                defaultValue={displayAsset}
                onValueChange={(val) => {
                  setDisplayAsset(val as "base" | "usd")
                }}
              >
                <SelectTrigger size="sm" className="border-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  {["base", "usd"].map((entry) => (
                    <SelectItem key={entry} value={entry}>
                      {entry === "base" ? coin : "USD"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 border-y p-2 text-xs">
            <div className="text-foreground-tertiary">Price</div>
            <div className="text-foreground-tertiary text-right">
              Size ({displayAsset === "base" ? coin : "USD"})
            </div>
            <div className="text-foreground-tertiary text-right">
              Total ({displayAsset === "base" ? coin : "USD"})
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-px overflow-y-auto py-px">
            {asks.map((entry, index) => (
              <div
                key={index}
                className="transparent relative z-10 grid flex-1 grid-cols-3 gap-2 px-3 py-1 text-xs"
              >
                <div
                  className="from-destructive/[0.01] to-destructive/10 absolute -z-10 h-full bg-gradient-to-r"
                  style={{
                    width: `${(entry.nAcc / highestOrderCount) * 100}%`,
                  }}
                />
                <div className="text-destructive truncate">{formatAmount(entry.px)}</div>
                <div className="text-foreground-secondary truncate text-right">
                  {formatAmount(
                    displayAsset === "base"
                      ? entry.sz
                      : (Number(entry.sz) * Number(midPrice)).toFixed(2)
                  )}
                </div>
                <div className="text-foreground-secondary truncate text-right">
                  {displayAsset === "base"
                    ? new Intl.NumberFormat().format(entry.total)
                    : (entry.total * Number(midPrice)).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          {spread > 0 && (
            <p className="text-foreground-tertiary w-full border-y py-1.5 text-center text-xs">
              Spread:{" "}
              {new Intl.NumberFormat("en-US", {
                maximumFractionDigits: 3,
              }).format(spreadPercentage)}
              %
            </p>
          )}

          <div className="flex flex-1 flex-col gap-px overflow-y-auto py-px">
            {bids.map((entry, index) => (
              <div
                key={index}
                className="transparent relative z-10 grid flex-1 grid-cols-3 gap-2 px-3 py-1 text-xs"
              >
                <div
                  className="from-positive/[0.01] to-positive/10 absolute -z-10 h-full bg-gradient-to-r"
                  style={{
                    width: `${(entry.nAcc / highestOrderCount) * 100}%`,
                  }}
                />
                <div className="text-positive truncate">{formatAmount(entry.px)}</div>
                <div className="text-foreground-secondary truncate text-right">
                  {formatAmount(
                    displayAsset === "base"
                      ? entry.sz
                      : (Number(entry.sz) * Number(midPrice)).toFixed(2)
                  )}
                </div>
                <div className="text-foreground-secondary truncate text-right">
                  {formatAmount(
                    displayAsset === "base"
                      ? entry.total
                      : (entry.total * Number(midPrice)).toFixed(2)
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === "trades" && (
        <div className="flex flex-col overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b-border border-b">
                <th className="text-foreground-tertiary px-3 py-2 text-left text-xs font-normal">
                  Price
                </th>
                <th className="text-foreground-tertiary px-3 py-2 text-left text-xs font-normal">
                  Size ({coin})
                </th>
                <th className="text-foreground-tertiary px-3 py-2 text-right text-xs font-normal">
                  Time
                </th>
              </tr>
            </thead>
            <tbody>
              {coinTrades
                // filtering for 30 trades to avoid performance issues due to rendering long lists
                // if we need to display more in the future with scroll we need virtualization
                .filter((_, index) => index < 30)
                .map((entry) => {
                  return (
                    <tr key={entry.tid} className="text-xs">
                      <td
                        className={cn("px-3 py-1", {
                          "text-destructive": entry.side === "A",
                          "text-positive": entry.side === "B",
                        })}
                      >
                        {formatAmount(entry.px, { decimals: 0 })}
                      </td>
                      <td className="text-foreground-secondary px-3 py-1">{entry.sz}</td>
                      <td className="flex justify-end px-3 py-1">
                        <TimeAgo
                          timestamp={entry.time / 1000}
                          className="text-foreground-tertiary text-end"
                        />
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default OrderbookListing

import React from "react"
import * as hl from "@nktkas/hyperliquid"
import { formatDistanceToNow } from "date-fns"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Badge } from "~/components/ui/Badge"

import { getAssetLogoHyperliquid } from "../utils"

export default function TradeHistoryTable({ data }: { data?: hl.WsUserFills }) {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <table className="w-full">
      <thead>
        <tr>
          <th className="p-2 text-left">Date</th>
          <th className="p-2 text-left">Asset</th>
          <th className="p-2 text-left">Type</th>
          <th className="p-2 text-left">Size</th>
          <th className="p-2 text-left">Price</th>
        </tr>
      </thead>
      <tbody>
        {data?.fills
          .sort((a, b) => b.time - a.time)
          .map((entry, index) => {
            return (
              <tr key={`${entry.oid}_${index}`}>
                <td className="p-2">{formatDistanceToNow(entry.time)} ago</td>
                <td className="p-2">
                  <div className="flex items-center gap-x-2">
                    <img src={getAssetLogoHyperliquid(entry.coin)} className="h-5 w-5" />
                    <div>
                      <div className="font-medium">{entry.coin}</div>
                      {/* <div className="text-muted-foreground medium text-xs">
                              {entry.position.leverage.value}x
                            </div> */}
                    </div>
                  </div>
                </td>
                <td className="p-2">
                  <Badge
                    className="inline-flex font-semibold uppercase"
                    variant={entry.side === "A" ? "destructive" : "positive"}
                  >
                    {entry.side === "A" ? "Buy" : "Sell"}
                  </Badge>
                </td>
                <td className="p-2 text-[var(--side-color)]">
                  {entry.sz} {entry.coin}
                </td>

                <td className="p-2">{formatCurrency(entry.px)}</td>
              </tr>
            )
          })}
      </tbody>
    </table>
  )
}

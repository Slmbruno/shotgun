"use client"

import { useEffect, useMemo, useState } from "react"
import * as Ably from "ably"
import { useAbly } from "ably/react"

import { useKolsDataQuery } from "@shotgun/hooks"

import { TimeAgo } from "~/app/trade/spot/_components/AllTradesTable/columns"

import { Kol } from "@shotgun/types/spot"
import { formatSmartNumber } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"

// import { WalletTrade } from "@shotgun/types/spot"
// Temporary, this will be a WalletTrade
type KolTrade = {
  amount: number
  pools: string[]
  price_sol: number
  price_usd: number
  program: string
  time: number
  token: string
  tx: string
  type: "buy" | "sell"
  volume_sol: number
  volume_usd: number
  wallet: string
}

export default function KolsPage() {
  const { kols } = useKolsDataQuery(apiBaseUrl)
  const client = useAbly()
  const [kolTrades, setKolTrades] = useState<KolTrade[]>([])
  const [flashingKols, setFlashingKols] = useState<Map<string, "buy" | "sell">>(new Map())

  const walletToKol = useMemo(() => {
    const map = new Map<string, Kol>()
    Object.values(kols).forEach((kol) => {
      kol.wallets.forEach((wallet) => {
        map.set(wallet, kol)
      })
    })
    return map
  }, [kols])

  const kolStats = useMemo(() => {
    const stats = new Map<string, { buys: number; sells: number; totalVolume: number }>()
    Object.keys(kols).forEach((kolId) => {
      stats.set(kolId, { buys: 0, sells: 0, totalVolume: 0 })
    })
    kolTrades.forEach((trade) => {
      const kol = walletToKol.get(trade.wallet)
      if (kol) {
        const kolId = Object.keys(kols).find((id) => kols[id] === kol)
        if (kolId) {
          const stat = stats.get(kolId)!
          if (trade.type === "buy") stat.buys++
          else stat.sells++
          stat.totalVolume += trade.volume_usd
        }
      }
    })
    return stats
  }, [kols, kolTrades, walletToKol])

  const sortedKols = useMemo(() => {
    return Object.entries(kols).sort((a, b) => {
      const statA = kolStats.get(a[0]) || { buys: 0, sells: 0 }
      const statB = kolStats.get(b[0]) || { buys: 0, sells: 0 }
      return statB.buys + statB.sells - (statA.buys + statA.sells)
    })
  }, [kols, kolStats])

  useEffect(() => {
    const channel = client.channels.get("kol-trades")

    const messageHandler = (ablyMessage: Ably.Message) => {
      const data = ablyMessage.data as KolTrade[]
      console.log("Kol trade data:", data)
      setKolTrades((prev) => [...prev, ...data])

      data.forEach((trade) => {
        const kol = walletToKol.get(trade.wallet)
        if (kol) {
          const kolId = Object.keys(kols).find((id) => kols[id] === kol)
          if (kolId) {
            setFlashingKols((prev) => new Map(prev).set(kolId, trade.type))
            setTimeout(() => {
              setFlashingKols((prev) => {
                const newMap = new Map(prev)
                newMap.delete(kolId)
                return newMap
              })
            }, 500)
          }
        }
      })
    }

    void channel.subscribe(messageHandler)

    return () => {
      channel.unsubscribe(messageHandler)
    }
  }, [client, kols, walletToKol])

  return (
    <div className="container mx-auto flex gap-6 p-6">
      <div className="flex-1">
        <h1 className="mb-6 text-3xl font-bold">KOLs Data</h1>
        <div className="grid gap-6 md:grid-cols-2">
          {sortedKols.map(([id, kol]) => (
            <div
              key={id}
              className={`rounded-lg border p-4 shadow-md transition-colors duration-500 ${flashingKols.has(id) ? (flashingKols.get(id) === "buy" ? "bg-green-200" : "bg-red-200") : ""}`}
            >
              <div className="mb-4 flex items-center gap-4">
                <img
                  src={kol.avatar}
                  alt={kol.name}
                  className="h-16 w-16 rounded-full object-cover"
                />
                <div>
                  <h2 className="text-xl font-semibold">{kol.name}</h2>
                  <p className="text-sm text-gray-600">@{kol.twitter}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <span className="font-medium">Main Wallet:</span>
                  <p className="font-mono text-sm break-all">{kol.mainWallet}</p>
                </div>

                <div>
                  <span
                    className="cursor-help font-medium underline"
                    title={kol.wallets.join("\n")}
                  >
                    Wallets ({kol.wallets.length})
                  </span>
                </div>

                {kol.telegram && (
                  <div>
                    <span className="font-medium">Telegram:</span>
                    <p className="text-sm">@{kol.telegram}</p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex gap-4">
                <div className="rounded-lg bg-green-100 px-3 py-2 text-sm font-semibold text-green-800">
                  Buys: {kolStats.get(id)?.buys || 0}
                </div>
                <div className="rounded-lg bg-red-100 px-3 py-2 text-sm font-semibold text-red-800">
                  Sells: {kolStats.get(id)?.sells || 0}
                </div>
                <div className="rounded-lg bg-blue-100 px-3 py-2 text-sm font-semibold text-blue-800">
                  Vol: ${formatSmartNumber(kolStats.get(id)?.totalVolume || 0)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="w-80">
        <h2 className="mb-4 text-xl font-bold">KOL Trades</h2>
        <div className="overflow-hidden rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 py-2 text-left text-gray-900">USD</th>
                <th className="px-2 py-2 text-left text-gray-900">Price</th>
                <th className="px-2 py-2 text-left text-gray-900">Trader</th>
                <th className="px-2 py-2 text-left text-gray-900">Age</th>
              </tr>
            </thead>
            <tbody>
              {kolTrades
                .slice(-100)
                .reverse()
                .map((trade, index) => (
                  <tr key={index} className="border-t">
                    <td className="px-2 py-1">${formatSmartNumber(trade.volume_usd)}</td>
                    <td className="px-2 py-1">${formatSmartNumber(trade.price_usd)}</td>
                    <td className="px-2 py-1">
                      {(() => {
                        const kol = walletToKol.get(trade.wallet)
                        const name =
                          kol?.name || `${trade.wallet.slice(0, 6)}...${trade.wallet.slice(-4)}`
                        const avatar = kol?.avatar
                        return (
                          <div className="flex items-center gap-2">
                            {avatar && (
                              <img src={avatar} alt={name} className="h-6 w-6 rounded-full" />
                            )}
                            <span>{name}</span>
                          </div>
                        )
                      })()}
                    </td>
                    <td className="px-2 py-1">
                      <TimeAgo timestamp={trade.time} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

import React from "react"
import { useRouter } from "next/navigation"
import { useAutoAnimate } from "@formkit/auto-animate/react"
import { StarIcon } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Badge } from "~/components/ui/Badge"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { useFavoriteAssets, useHyperliquidMetaQuery } from "../../../perps/page.client"

//TODO: duplicated
const getAssetLogoHyperliquid = (name: string) => {
  return `https://app.hyperliquid.xyz/coins/${name}.svg`
}

type Props = {
  data: ReturnType<typeof useHyperliquidMetaQuery>["data"]
  onSelect?: (coin: string) => void
  onClose: () => void
}

const PerpsSearchTable = ({ data, onSelect, onClose }: Props) => {
  const [animateParent] = useAutoAnimate()
  const { formatCurrency } = useCurrencyFormatter()

  const router = useRouter()

  const [favoriteAssets, setFavoriteAssets] = useFavoriteAssets()

  return (
    <div className="max-h-[400px] overflow-auto">
      <table>
        <thead>
          <tr className="border-b-border border-b">
            <th className="text-muted-foreground px-4 py-2.5 text-left text-xs font-normal">
              Symbol
            </th>
            <th className="text-muted-foreground px-4 py-2.5 text-left text-xs font-normal">
              Last Price
            </th>
            <th className="text-muted-foreground px-4 py-2.5 text-left text-xs font-normal">
              24h Change
            </th>
            <th className="text-muted-foreground px-4 py-2.5 text-left text-xs font-normal">
              8h Funding
            </th>
            <th className="text-muted-foreground px-4 py-2.5 text-left text-xs font-normal">
              Volume
            </th>
            <th className="text-muted-foreground px-4 py-2.5 text-left text-xs font-normal">
              Open Interest
            </th>
          </tr>
        </thead>
        <tbody ref={animateParent}>
          {data?.map((entry) => {
            const priceChange =
              (Number(entry.oraclePx) - Number(entry.prevDayPx)) / Number(entry.oraclePx)

            return (
              <tr
                key={entry.name}
                className="hover:bg-background/50 border-b-border cursor-pointer border-b text-xs"
                onClick={() => {
                  onSelect?.(entry.name)
                  router.push(`/trade/perps?asset=${entry.name}`)
                  onClose()
                }}
              >
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-x-3">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()

                        const isFavorite = favoriteAssets.includes(entry.name)

                        if (isFavorite) {
                          setFavoriteAssets(favoriteAssets.filter((asset) => asset !== entry.name))
                        } else {
                          setFavoriteAssets([...favoriteAssets, entry.name])
                        }
                      }}
                    >
                      <StarIcon
                        className={cn(
                          "size-3",
                          favoriteAssets.includes(entry.name)
                            ? "stroke-primary"
                            : "stroke-text-muted hover:stroke-text-secondary"
                        )}
                      />
                    </button>
                    <div className="flex items-center gap-x-2">
                      <img src={getAssetLogoHyperliquid(entry.name)} className="h-5 w-5" />
                      <div className="font-medium underline">{entry.name}</div>
                      <Badge size="sm">{entry.maxLeverage}x</Badge>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-2.5">{formatCurrency(entry.oraclePx)}</td>
                <td
                  className={cn("px-4 py-2.5", {
                    "text-destructive": Number(priceChange) < 0,
                    "text-primary": Number(priceChange) > 0,
                  })}
                >
                  {formatPercentage(priceChange)}
                </td>
                <td className="px-4 py-2.5">{(Number(entry.funding) * 100).toFixed(4)}%</td>
                <td className="px-4 py-2.5">{formatCurrency(entry.dayNtlVlm)}</td>
                <td className="px-4 py-2.5">{formatCurrency(entry.openInterest)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default PerpsSearchTable

import React from "react"
import { StarIcon } from "lucide-react"

import { useFavoriteAssets } from "~/app/trade/spot/hooks"

import { TrendingToken } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"

const WatchlistButton = ({ data }: { data: TrendingToken }) => {
  const [favoriteAssets, setFavoriteAssets] = useFavoriteAssets()

  const isFavorite = favoriteAssets.some((asset) => asset.address === data.address)

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()

    if (isFavorite) {
      setFavoriteAssets((prev) => prev.filter((asset) => asset.address !== data.address))
    } else {
      setFavoriteAssets((prev) => [
        ...prev,
        { address: data.address, denom: data.metadata.symbol, poolAddress: data.pool.id },
      ])
    }
  }

  return (
    <button onClick={handleClick}>
      <StarIcon
        className={cn(
          "size-3",
          isFavorite ? "stroke-primary" : "stroke-muted-foreground hover:stroke-foreground"
        )}
      />
    </button>
  )
}

export default WatchlistButton

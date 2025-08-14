import React from "react"
import { StarIcon } from "lucide-react"

import { useFavoriteAssets } from "~/app/trade/spot/hooks"

import { TokenInfo } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"

const WatchlistButton = ({ data }: { data: TokenInfo }) => {
  const [favoriteAssets, setFavoriteAssets] = useFavoriteAssets()

  const isFavorite = favoriteAssets.some((asset) => asset.address === data.metadata.address)

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()

    if (isFavorite) {
      setFavoriteAssets((prev) => prev.filter((asset) => asset.address !== data.metadata.address))
    } else {
      setFavoriteAssets((prev) => [
        ...prev,
        {
          address: data.metadata.address,
          denom: data.metadata.symbol ?? "",
          poolAddress: data.pool.address,
        },
      ])
    }
  }

  return (
    <button onClick={handleClick} onMouseUp={(e) => e.stopPropagation()}>
      <StarIcon
        className={cn(
          "size-3",
          isFavorite
            ? "stroke-primary-yellow fill-primary-yellow hover:fill-primary-yellow/20"
            : "fill-border-secondary stroke-border-secondary hover:stroke-primary-yellow"
        )}
      />
    </button>
  )
}

export default WatchlistButton

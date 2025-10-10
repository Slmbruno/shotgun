import React, { useMemo } from "react"
import { StarIcon } from "lucide-react"

import { TokenInfo } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { useWatchlistStore } from "@shotgun/zustand"

import { solanaApiBaseUrl } from "~/constants"

type Props = {
  data: TokenInfo
}

const WatchlistButton = ({ data }: Props) => {
  const tokens = useWatchlistStore((s) => s.tokens)
  const { addToken, removeToken } = useWatchlistStore((s) => s.actions)

  const isWatchlisted = useMemo(
    () => tokens.some((token) => token.address === data.metadata.address),
    [tokens, data.metadata.address]
  )

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()

    if (isWatchlisted) {
      removeToken(data.metadata.address)
      return
    }

    await addToken(
      {
        address: data.metadata.address,
        denom: data.metadata.symbol ?? "",
        poolAddress: data.pool.address,
      },
      solanaApiBaseUrl
    )
  }

  return (
    <button onClick={handleClick} onMouseUp={(e) => e.stopPropagation()}>
      <StarIcon
        className={cn(
          "size-3",
          isWatchlisted
            ? "stroke-primary-yellow fill-primary-yellow hover:fill-primary-yellow/20"
            : "fill-border-secondary stroke-border-secondary hover:stroke-primary-yellow"
        )}
      />
    </button>
  )
}

export default WatchlistButton

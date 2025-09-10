import React, { useMemo } from "react"

import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"

import { TraderType } from "@shotgun/types"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/Tooltip"

type Props = {
  address: string
  cap?: number
}

const TraderName = ({ address, cap }: Props) => {
  const favoritesQuery = useGetAllFavoritesQuery(apiBaseUrl, {
    type: TraderType.SPOT,
  })

  const favoriteUser = useMemo(() => {
    return favoritesQuery.data?.find((t) => t.wallet === address)
  }, [address, favoritesQuery.data])

  if (favoriteUser)
    return (
      <>
        {favoriteUser.name ? (
          <p className="text-primary-yellow truncate">{favoriteUser.name}</p>
        ) : (
          <Tooltip>
            <TooltipTrigger>
              <p className="text-primary-yellow truncate">{formatAddress(address, cap ?? 3)}</p>
            </TooltipTrigger>
            <TooltipContent>Rename wallet</TooltipContent>
          </Tooltip>
        )}
      </>
    )

  return <p className="text-foreground-tertiary truncate">{formatAddress(address, cap ?? 3)}</p>
}

export default TraderName

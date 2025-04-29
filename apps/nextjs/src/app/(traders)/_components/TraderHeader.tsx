"use client"

import React from "react"
import { UseQueryResult } from "@tanstack/react-query"

import { useUpdateFavoriteMutation } from "@shotgun/hooks/favorites"

import UserAvatar from "~/app/(traders)/perps/_components/UserAvatar"
import { Skeleton } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import InlineEditableText from "~/components/ui/InlineEditableText"

import { TraderStats } from "@shotgun/types"
import { Favorite } from "@shotgun/types/favorites"
import { Spot } from "@shotgun/types/spot"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"

interface TraderHeaderProps<T extends TraderStats | Spot> {
  address: string
  favoriteUser?: Favorite
  statsQuery: UseQueryResult<T>
  favoritesQuery: UseQueryResult<Favorite[]>
  volumeField?: keyof T
  hasOpenTrade?: boolean
}

const TraderHeader = <T extends TraderStats | Spot>({
  address,
  favoriteUser,
  statsQuery,
  favoritesQuery,
  volumeField = "avg_volume" as keyof T, //TODO: check
  hasOpenTrade = false,
}: TraderHeaderProps<T>) => {
  const { mutate: updateFavorite } = useUpdateFavoriteMutation(apiBaseUrl)

  const volume = React.useMemo(() => {
    if (!statsQuery.data || !volumeField) return 0

    const value = statsQuery.data[volumeField]

    return typeof value === "number" ? value : 0
  }, [statsQuery.data, volumeField])

  return (
    <div className="flex items-center gap-2">
      {statsQuery.isLoading ? (
        <Skeleton className="flex size-8 rounded-full" />
      ) : (
        <UserAvatar size={32} address={address} volume={volume} hasOpenTrade={hasOpenTrade} />
      )}

      <div className="flex flex-col truncate">
        <div className="flex items-center gap-1">
          {favoritesQuery.isLoading ? (
            <Skeleton className="h-5 w-24" />
          ) : favoriteUser ? (
            <InlineEditableText
              text={favoriteUser.name ?? formatAddress(address)}
              onUpdate={(name) => updateFavorite({ id: favoriteUser._id, name })}
            />
          ) : (
            <p className="truncate">{formatAddress(address)}</p>
          )}
        </div>

        <div className="flex items-center gap-1">
          <p className="text-muted-foreground text-xs">{formatAddress(address)}</p>
          <CopyButton text={address} size={12} />
        </div>
      </div>
    </div>
  )
}

export default TraderHeader

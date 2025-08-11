"use client"

import React from "react"
import { UseQueryResult } from "@tanstack/react-query"

import { useUpdateFavoriteMutation } from "@shotgun/hooks/favorites"

import UserAvatar from "../perps/_components/UserAvatar"
import { Skeleton } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import InlineEditableText from "~/components/ui/InlineEditableText"

import { Favorite } from "@shotgun/types/favorites"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"

interface TraderHeaderProps {
  address: string
  favoriteUser?: Favorite
  favoritesQuery: UseQueryResult<Favorite[]>
  volume: number
  hasOpenTrade?: boolean
}

const TraderHeader = ({
  address,
  favoriteUser,
  favoritesQuery,
  volume,
  hasOpenTrade = false,
}: TraderHeaderProps) => {
  const { mutate: updateFavorite } = useUpdateFavoriteMutation(apiBaseUrl)

  return (
    <div className="flex items-center gap-2">
      <UserAvatar size={32} address={address} volume={volume} hasOpenTrade={hasOpenTrade} />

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
          <p className="text-foreground-tertiary text-xs">{formatAddress(address)}</p>
          <CopyButton text={address} size={12} />
        </div>
      </div>
    </div>
  )
}

export default TraderHeader

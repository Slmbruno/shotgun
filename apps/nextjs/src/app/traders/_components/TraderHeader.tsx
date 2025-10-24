"use client"

import React, { useMemo, useState } from "react"
import { toast } from "sonner"

import { useKolsDataQuery } from "@shotgun/hooks"
import {
  useCreateFavoriteMutation,
  useGetAllFavoritesQuery,
  useUpdateFavoriteMutation,
} from "@shotgun/hooks/favorites"

import UserAvatar from "../perps/_components/UserAvatar"
import EmojiPickerDialog from "~/components/EmojiPickerDialog"
import { Skeleton } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import EditableInput from "~/components/ui/EditableInput"

import { TraderType } from "@shotgun/types"
import { PerpsProtocolKeys, SpotProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"

type TraderHeaderProps = {
  address: string
  volume: number
  hasOpenTrade?: boolean
} & (
  | { type: TraderType.SPOT; protocol: SpotProtocolKeys }
  | { type: TraderType.PERPS; protocol: PerpsProtocolKeys }
)

const TraderHeader = ({
  address,
  volume,
  hasOpenTrade = false,
  type,
  protocol,
}: TraderHeaderProps) => {
  const [open, setOpen] = useState(false)

  const { kols } = useKolsDataQuery(apiBaseUrl)

  const favoritesQuery = useGetAllFavoritesQuery(apiBaseUrl, { type })

  const favoriteUser = useMemo(
    () => favoritesQuery.data?.find((t) => t.wallet === address),
    [address, favoritesQuery.data]
  )

  const { mutate: updateFavorite } = useUpdateFavoriteMutation(apiBaseUrl, { type })
  const { mutate: createFavorite } = useCreateFavoriteMutation(
    apiBaseUrl,
    type === TraderType.SPOT ? { type, protocol } : { type, protocol }
  )

  const handleEditFavorite = (name: string) => {
    if (
      name === kols[address]?.name ||
      name === "Rename wallet" ||
      name === "Rename to track" ||
      name === favoriteUser?.name
    ) {
      return
    }

    if (!favoriteUser) {
      createFavorite({ address, name, protocol })
      return
    }

    const id = favoriteUser._id

    updateFavorite(
      { id, name, extra: favoriteUser.extra },
      {
        onSuccess: () => {
          toast.success("Name successfully updated")
        },
        onError: () => {
          toast.error("Failed to update name")
        },
      }
    )
  }

  const handleClick = () => {
    if (favoriteUser) {
      setOpen(true)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <UserAvatar
        size={32}
        address={address}
        handleClick={handleClick}
        volume={volume}
        hasOpenTrade={hasOpenTrade}
        emoji={favoriteUser?.extra.emoji}
        isEditable={favoriteUser ? true : false}
        type={type}
      />

      <EmojiPickerDialog
        onSubmit={(emoji) => {
          if (favoriteUser) {
            updateFavorite(
              {
                id: favoriteUser._id,
                name: favoriteUser.name || "",
                extra: { ...favoriteUser.extra, emoji },
              },
              {
                onSuccess: () => {
                  toast.success("Emoji successfully updated")
                },
                onError: () => {
                  toast.error("Failed to update emoji")
                },
              }
            )
          }
          setOpen(false)
        }}
        open={open}
        setOpen={setOpen}
      />

      <div className="flex flex-col truncate">
        <div className="flex items-center gap-1">
          {favoritesQuery.isLoading ? (
            <Skeleton className="h-5 w-24" />
          ) : (
            <EditableInput
              value={
                favoriteUser?.name ??
                kols[address]?.name ??
                (favoriteUser ? "Rename wallet" : "Rename to track")
              }
              onUpdate={handleEditFavorite}
              placeholder={favoriteUser ? "Rename wallet" : "Rename to track"}
              emptyErrorMessage="Wallet name cannot be empty"
              className={cn(
                "max-w-[100px] min-w-4 truncate bg-transparent text-base outline-none focus:border-b lg:text-xs",
                favoriteUser ? "text-primary-yellow" : ""
              )}
            />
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

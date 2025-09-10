"use client"

import React, { useMemo, useState } from "react"
import dynamic from "next/dynamic"
import { Theme } from "emoji-picker-react"

import {
  useCreateFavoriteMutation,
  useDeleteFavoriteMutation,
  useGetAllFavoritesQuery,
  useUpdateFavoriteMutation,
} from "@shotgun/hooks/favorites"

import UserAvatar from "../perps/_components/UserAvatar"
import { Skeleton } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "~/components/ui/Dialog"
import InlineEditableText from "~/components/ui/InlineEditableText"

import { TraderType } from "@shotgun/types"
import { PerpsProtocolKeys, SpotProtocolKeys } from "@shotgun/types/protocols"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"

type EmojiExtra = {
  emoji: string
}

export const getEmojiFromExtra = (extra?: Record<string, unknown>): string | null => {
  if (!extra) return null

  try {
    if (typeof extra === "string") {
      const parsed = JSON.parse(extra) as EmojiExtra
      return parsed.emoji || null
    }

    const emojiData = extra as EmojiExtra

    return emojiData.emoji || null
  } catch {
    return null
  }
}

const EmojiPicker = dynamic(
  () => {
    return import("emoji-picker-react")
  },
  { ssr: false }
)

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

  const favoritesQuery = useGetAllFavoritesQuery(apiBaseUrl, { type })

  const favoriteUser = useMemo(
    () => favoritesQuery.data?.find((t) => t.wallet === address),
    [address, favoritesQuery.data]
  )

  const { mutate: updateFavorite } = useUpdateFavoriteMutation(apiBaseUrl)
  const { mutate: createFavorite } = useCreateFavoriteMutation(
    apiBaseUrl,
    type === TraderType.SPOT ? { type, protocol } : { type, protocol }
  )
  const { mutate: deleteFavorite } = useDeleteFavoriteMutation(apiBaseUrl, {
    type,
  })

  const emoji = useMemo(() => getEmojiFromExtra(favoriteUser?.extra), [favoriteUser?.extra])

  const handleEditFavorite = (name: string) => {
    if (!favoriteUser) {
      createFavorite({ address, name, protocol })
      return
    }

    const id = favoriteUser._id

    if (name.trim() === "") {
      deleteFavorite({ id })
      return
    }

    updateFavorite({ id, name, extra: { emoji } })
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
        emoji={emoji}
        isEditable={favoriteUser ? true : false}
      />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogHeader className="hidden">
          <DialogTitle>Emoji</DialogTitle>
        </DialogHeader>
        <DialogContent className="w-auto! border-none! p-0!" closeButton={false}>
          <EmojiPicker
            open={open}
            onEmojiClick={(emojiData) => {
              if (favoriteUser) {
                updateFavorite({
                  id: favoriteUser._id,
                  name: favoriteUser.name || "",
                  extra: { emoji: emojiData.emoji },
                })
              }
              setOpen(false)
            }}
            theme={Theme.DARK}
          />
        </DialogContent>
      </Dialog>

      <div className="flex flex-col truncate">
        <div className="flex items-center gap-1">
          {favoritesQuery.isLoading ? (
            <Skeleton className="h-5 w-24" />
          ) : (
            <InlineEditableText
              text={favoriteUser ? favoriteUser.name || "Rename wallet" : "Rename to track"}
              onUpdate={handleEditFavorite}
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

import React, { useMemo } from "react"
import NextImage from "next/image"
import { Edit, User } from "lucide-react"

import { useKolsDataQuery } from "@shotgun/hooks"
import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"

import { Image } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"

function getPerpsTag(vol: number) {
  if (vol > 500_000) {
    return "/trader-tag/Whale.png"
  } else if (vol > 100_000) {
    return "/trader-tag/Shark.png"
  }

  return "/trader-tag/Fish.png"
}

type Props = {
  address: string
  hasOpenTrade: boolean
  volume: number
  size?: number
  handleClick?: () => void
  emoji?: string | null
  isEditable?: boolean
}

const UserAvatar = ({
  address,
  hasOpenTrade,
  volume,
  size = 18,
  handleClick,
  isEditable = false,
}: Props) => {
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const isMyWallet = activeWallets.includes(address)

  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type: TraderType.SPOT })

  const favoriteUser = useMemo(() => {
    return favorites?.find((t) => t.wallet === address)
  }, [address, favorites])

  const { kols } = useKolsDataQuery(apiBaseUrl)

  console.log(kols)
  if (kols[address])
    return (
      <Image
        src={kols[address].avatar}
        alt={kols[address].name}
        width={size}
        height={size}
        className="rounded-full"
      />
    )

  const avatarContent = (
    <div
      onClick={handleClick}
      style={{ width: size, height: size }}
      className={cn(
        "bg-foreground/[0.02] group relative grid shrink-0 place-content-center rounded-full border",
        { "cursor-pointer": isEditable }
      )}
    >
      {isMyWallet ? (
        <User size={size / 2} className="stroke-background" />
      ) : favoriteUser ? (
        <span className="text-base">{favoriteUser.extra.emoji}</span>
      ) : (
        <NextImage
          alt=""
          width={size / 2}
          height={size / 2}
          src={getPerpsTag(volume)}
          className="drop-shadow-[0px_0px_6px_#76D1FC80]" //TODO: add different color for different tiers
        />
      )}

      {isEditable && (
        <div className="absolute inset-0 grid place-content-center rounded-full bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
          <Edit size={size / 3} className="text-white" />
        </div>
      )}

      {hasOpenTrade && (
        <div
          style={{ width: size / 3, height: size / 3 }}
          className="bg-positive absolute top-0 right-0 shrink-0 rounded-full"
        />
      )}
    </div>
  )

  if (isEditable) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{avatarContent}</TooltipTrigger>
        <TooltipContent>
          <p>Edit emoji</p>
        </TooltipContent>
      </Tooltip>
    )
  }

  return avatarContent
}

export default UserAvatar

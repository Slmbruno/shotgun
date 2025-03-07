import React from "react"

import { useGetSeenWalletsQuery } from "@shotgun/hooks/account"

import UserAvatar from "~/app/(traders)/perps/_components/UserAvatar"
import CopyButton from "~/components/ui/CopyButton"

import { Spot } from "@shotgun/types/spot"
import { cn, getSpotTag } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { shotgunApiBaseUrl } from "~/constants"

type Props = {
  data: Spot
}

const SpotCell = ({ data }: Props) => {
  const seenTraders = useGetSeenWalletsQuery(shotgunApiBaseUrl)

  return (
    <div className="relative flex items-center gap-3">
      <UserAvatar address={data.wallet_address} hasOpenTrade={false} />

      <div className="flex items-center gap-1 lg:gap-2">
        <p
          className={cn({
            "text-muted-foreground": seenTraders.data?.wallets.includes(data.wallet_address),
          })}
        >
          {formatAddress(data.wallet_address, 3)}
        </p>
        <p>{getSpotTag(data.avg_order)}</p>
        <CopyButton text={data.wallet_address} size={12} />
      </div>
    </div>
  )
}

export default SpotCell

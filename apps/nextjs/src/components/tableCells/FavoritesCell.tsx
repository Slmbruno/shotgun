import React from "react"
import { Check } from "lucide-react"

import { FavoritesButton } from "~/app/traders/favorites/_components"

import { TraderStats, TraderType } from "@shotgun/types"
import { SpotProtocolKeys } from "@shotgun/types/protocols"
import { Spot } from "@shotgun/types/spot"
import { useAccountStore } from "@shotgun/zustand"

type Props = {
  data: TraderStats | Spot
  size?: number
}

const FavoritesCell = ({ data, size = 16 }: Props) => {
  const activeWallets = useAccountStore((s) => s.activeWallets)

  if (activeWallets.includes(data.wallet_address))
    return (
      <div className="grid size-9 place-content-center p-1">
        <div className="bg-primary grid size-4 place-content-center rounded-full">
          <Check className="stroke-background size-4" />
        </div>
      </div>
    )

  const isSpot = "number_buys" in data

  const favoriteArgs = isSpot
    ? {
        type: TraderType.SPOT as const,
        protocol: SpotProtocolKeys.SOLANA,
      }
    : {
        type: TraderType.PERPS as const,
        protocol: data.protocols[0]!,
      }

  return (
    <FavoritesButton
      size={size}
      traderAddress={data.wallet_address}
      tableType={isSpot ? "spot" : "perps"}
      {...favoriteArgs}
    />
  )
}

export default React.memo(FavoritesCell)

import React from "react"
import { Check } from "lucide-react"

import FavoritesButton from "~/app/traders/components/FavoritesMenu/FavoritesButton"

import { useSettingsStore } from "../../stores"
import { TraderStats } from "../../types"

type Props = {
  data: TraderStats
}

const FavoritesCell = ({ data }: Props) => {
  const wallet = useSettingsStore((s) => s.wallet)

  if (wallet?.address === data.wallet_address)
    return (
      <div className="grid size-9 place-content-center">
        <div className="grid size-3 place-content-center rounded-full bg-primary">
          <Check className="size-4 stroke-background" />
        </div>
      </div>
    )

  return <FavoritesButton traderAddress={data.wallet_address} size={16} />
}

export default FavoritesCell

import { Check } from "lucide-react"

import { FavoritesButton } from "~/app/(traders)/favorites/_components"

import { TraderStats, TraderType } from "@shotgun/types"
import { Spot } from "@shotgun/types/spot"
import { useAccountStore } from "@shotgun/zustand"

type Props = {
  data: TraderStats | Spot
}

const FavoritesCell = ({ data }: Props) => {
  const wallet = useAccountStore((s) => s.wallet)

  // const tableContainerRef = useTableContainer()

  if (wallet?.address === data.wallet_address)
    return (
      <div className="grid size-9 place-content-center p-1">
        <div className="grid size-4 place-content-center rounded-full bg-primary">
          <Check className="size-4 stroke-background" />
        </div>
      </div>
    )

  return (
    <FavoritesButton
      type={"number_buys" in data ? TraderType.SPOT : TraderType.PERPS}
      size={16}
      traderAddress={data.wallet_address}
      // tableContainerRef={tableContainerRef}
    />
  )
}

export default FavoritesCell

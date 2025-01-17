import { Check } from "lucide-react"

import FavoritesButton from "~/app/(traders)/favorites/_components/FavoritesButton"
import { useTableContainer } from "~/app/(traders)/perps/_components/TradersTable/context"

import { Spot } from "~/app/(traders)/spots/types"
import { useAccountStore } from "../../stores"
import { TraderStats } from "../../types"

type Props = {
  data: TraderStats | Spot
}

const FavoritesCell = ({ data }: Props) => {
  const wallet = useAccountStore((s) => s.wallet)

  const tableContainerRef = useTableContainer()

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
      size={16}
      traderAddress={data.wallet_address}
      tableContainerRef={tableContainerRef}
    />
  )
}

export default FavoritesCell

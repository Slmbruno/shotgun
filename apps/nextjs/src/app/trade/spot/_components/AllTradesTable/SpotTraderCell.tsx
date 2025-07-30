import { ChefHat, Droplets } from "lucide-react"

import { FavoritesButton } from "~/app/traders/favorites/_components"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { SpotProtocolKeys } from "@shotgun/types/protocols"
import { TopTrader } from "@shotgun/types/trending"
import { formatAddress } from "@shotgun/utils/format"

import { SpotTradingTradeWithMaxValue } from "."
import useSpotTradingStore from "../../useSpotTradingStore"

const SpotTraderCell = ({ data }: { data: SpotTradingTradeWithMaxValue | TopTrader }) => {
  const devAdddress = useSpotTradingStore((s) => s.tokenInfo?.metadata.dev_address)

  const address = "wallet" in data ? data.wallet : data.address

  return (
    <div className="flex items-center gap-1.5">
      {"tag" in data && data.tag ? (
        <>
          <Droplets className="size-3 stroke-blue-400" />
          <p className="text-muted-foreground">{data.tag}</p>
        </>
      ) : (
        <>
          <FavoritesButton
            size={16}
            traderAddress={address}
            tableType="spot"
            type={TraderType.SPOT}
            protocol={SpotProtocolKeys.SOLANA}
          />
          <p>{formatAddress(address, 3)}</p>
        </>
      )}

      {devAdddress === address && (
        <Tooltip>
          <TooltipTrigger>
            <ChefHat className="stroke-destructive size-4" />
          </TooltipTrigger>
          <TooltipContent>Dev Trader</TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}

export default SpotTraderCell

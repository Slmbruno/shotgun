import { useMemo } from "react"
import { Droplets, Ghost, PiggyBank, Trophy } from "lucide-react"

import { SpotTradingTradeWithMaxValue } from "../../_hooks/useTradesData"

import { FavoritesButton } from "~/app/traders/favorites/_components"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { SpotProtocolKeys } from "@shotgun/types/protocols"
import { TopTrader } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"

interface SpotTraderCellProps {
  data: SpotTradingTradeWithMaxValue | TopTrader
  className?: string
  kind?: string
}

const SpotTraderCell = ({ data, className, kind }: SpotTraderCellProps) => {
  const address = "wallet" in data ? data.wallet : data.address

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const userWallets = useAccountStore((s) => s.activeWallets)
  const topTraders = useSpotTradingStore((s) =>
    s.topTraders ? s.topTraders.map((t) => t.address) : undefined
  )
  const topHolders = useSpotTradingStore((s) =>
    s.topHolders ? s.topHolders.map((h) => h.address) : undefined
  )

  const isDev = tokenInfo?.metadata.dev_address === address
  const isUserWallet = userWallets.includes(address)
  const isTopTrader = topTraders?.includes(address)
  const isTopHolder = topHolders?.includes(address)

  const isInsider = useMemo(() => {
    if ("remaining" in data) {
      return data.remaining + data.sold > data.bought
    }

    return false
  }, [data])

  if (isDev) {
    return (
      <div className={cn("flex items-center gap-1.5")}>
        <FavoritesButton
          size={12}
          traderAddress={address}
          tableType="spot"
          type={TraderType.SPOT}
          protocol={SpotProtocolKeys.SOLANA}
        />
        <span
          className={cn(
            kind === "buy"
              ? "bg-positive rounded px-2 text-white"
              : kind === "sell"
                ? "bg-destructive rounded px-2 text-white"
                : "bg-positive rounded px-2 text-white",
            className
          )}
        >
          DEV
        </span>
      </div>
    )
  }

  if (isUserWallet) {
    return <span className={cn("font-bold", className)}>YOU</span>
  }

  return (
    <div className={cn("flex items-center gap-1.5")}>
      {"tag" in data && data.tag ? (
        <>
          <Droplets className="size-3 stroke-blue-400" />
          <p className={cn("text-foreground-tertiary", className)}>{data.tag}</p>
          <CopyButton text={address} size={12} />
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
          <p className={cn("text-foreground-secondary", className)}>{formatAddress(address, 3)}</p>
          <CopyButton text={address} size={12} />

          {isInsider && (
            <Tooltip>
              <TooltipTrigger>
                <Ghost className="stroke-chartprimary-2 size-3" />
              </TooltipTrigger>
              <TooltipContent>Insider</TooltipContent>
            </Tooltip>
          )}

          {isTopTrader && (
            <Tooltip>
              <TooltipTrigger>
                <Trophy className="stroke-chartprimary-4 size-3" />
              </TooltipTrigger>
              <TooltipContent>Top Trader</TooltipContent>
            </Tooltip>
          )}
          {isTopHolder && (
            <Tooltip>
              <TooltipTrigger>
                <PiggyBank className="stroke-chartprimary-3 size-3" />
              </TooltipTrigger>
              <TooltipContent>Top Holder</TooltipContent>
            </Tooltip>
          )}
        </>
      )}
    </div>
  )
}

export default SpotTraderCell

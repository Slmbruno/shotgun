import { useMemo } from "react"
import { Droplets, Ghost, PiggyBank, Trophy, UserCircle } from "lucide-react"

import { SpotTradingTradeWithMaxValue } from "../../_hooks/useTradesData"
import { useKolsDataQuery } from "@shotgun/hooks"
import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"

import { FavoritesButton } from "~/app/traders/favorites/_components"
import TraderName from "~/components/TraderName"
import { Image } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { SpotProtocolKeys } from "@shotgun/types/protocols"
import { TopTrader } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"

import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"
import { apiBaseUrl } from "~/constants"
import useWalletDataClient from "../useWalletData"

interface SpotTraderCellProps {
  data: SpotTradingTradeWithMaxValue | TopTrader
  className?: string
  kind?: string
}

const SpotTraderCell = ({ data, className, kind }: SpotTraderCellProps) => {
  const address = "wallet" in data ? data.wallet : data.address

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)

  const { spotWallets } = useWalletDataClient()
  const topTraders = useSpotTradingStore((s) =>
    s.topTraders ? s.topTraders.map((t) => t.address) : undefined
  )
  const topHolders = useSpotTradingStore((s) =>
    s.topHolders ? s.topHolders.map((h) => h.address) : undefined
  )

  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, {
    type: TraderType.SPOT,
  })

  const { kols } = useKolsDataQuery(apiBaseUrl)

  const favoriteUser = useMemo(() => {
    return favorites?.find((t) => t.wallet === address)
  }, [address, favorites])

  const isDev = tokenInfo?.metadata.dev_address === address
  const isUserWallet = spotWallets.some((w) => w.address === address)
  const isTopTrader = topTraders?.includes(address)
  const isTopHolder = topHolders?.includes(address)

  const isInsider = useMemo(() => {
    if ("remaining" in data) return data.remaining + data.sold > data.bought

    return false
  }, [data])

  if (isDev) {
    return (
      <div className="flex items-center gap-1.5">
        <FavoritesButton
          size={16}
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
    return (
      <span
        className={cn("text-primary-yellow flex items-center gap-1 truncate font-bold", className)}
      >
        <UserCircle className="size-3" /> YOU
      </span>
    )
  }

  return (
    <div className="flex items-center gap-1.5 truncate">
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

          {kols[address] ? (
            <Image
              src={kols[address].avatar}
              alt={kols[address].name}
              width={16}
              height={16}
              className="rounded-full"
            />
          ) : favoriteUser?.extra.emoji ? (
            <span className="text-foreground-tertiary text-sm">{favoriteUser.extra.emoji}</span>
          ) : (
            <></>
          )}

          <TraderName address={address} type={TraderType.SPOT} />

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

import Link from "next/link"
import { User2, X } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TokenInfo } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import { SearchHistory } from ".."
import { Image } from "../../ui"
import { Badge } from "../../ui/Badge"
import CopyButton from "../../ui/CopyButton"

type Props = {
  tokenData: TokenInfo
  showHistory?: boolean
  setHistory: React.Dispatch<React.SetStateAction<SearchHistory>>
  onClose: () => void
  className?: string
}

function TokenRow({ showHistory = false, tokenData, setHistory, onClose, className }: Props) {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <Link
      onClick={() => {
        setHistory((prev) =>
          prev.some(
            (e) => e.type === "token" && e.data.metadata.address === tokenData.metadata.address
          )
            ? prev
            : [...prev, { type: "token", data: tokenData, updatedAt: Date.now() }]
        )
        onClose()
      }}
      href={`/trade/spot?token=${tokenData.metadata.address}`}
      className={cn(
        "group flex cursor-pointer items-center rounded-md hover:bg-white/[0.03]",
        className
      )}
    >
      <div className="flex flex-[1.5] items-start gap-3 truncate p-4">
        <Image
          src={tokenData.metadata.image ?? undefined}
          alt={tokenData.metadata.symbol ?? ""}
          width={56}
          height={56}
          className="size-14 shrink-0 rounded-full border"
        />

        <div className="space-y-1 truncate">
          <div className="flex items-center gap-2 text-base whitespace-nowrap">
            <p>{tokenData.metadata.symbol}</p>
            <p className="text-foreground-tertiary truncate">{tokenData.metadata.name}</p>
            <CopyButton text={tokenData.metadata.address} />
          </div>

          <Badge variant="alert" className="w-fit" size="sm">
            SPOT
          </Badge>
        </div>
      </div>

      <div className="sm_gap-2 flex flex-1 flex-col items-end sm:flex-[2] sm:flex-row sm:items-center">
        <Tooltip>
          <TooltipTrigger>
            <div className="flex w-full items-center gap-1 sm:p-4">
              <p className="text-foreground-tertiary text-xs">
                <User2 className="size-3 sm:hidden" />
              </p>
              <span className="font-semibold">{formatAmount(tokenData.holders.count)}</span>
            </div>
          </TooltipTrigger>
          <TooltipContent>Holders</TooltipContent>
        </Tooltip>

        <div className="flex w-full items-center justify-end gap-1 sm:justify-start sm:p-4">
          <p className="text-foreground-tertiary text-xs">MC</p>
          <span className="font-semibold">
            {formatCurrency(tokenData.pool.market_cap, { abbreviate: true })}
          </span>
        </div>

        <div className="flex w-full items-center justify-end gap-1 sm:justify-start sm:p-4">
          <p className="text-foreground-tertiary text-xs">Liq</p>
          <span className="font-semibold">
            {formatCurrency(tokenData.pool.liquidity, { abbreviate: true })}
          </span>
        </div>
      </div>

      {showHistory && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            setHistory((prev) => [
              ...prev.filter(
                (e) => e.type === "token" && e.data.metadata.address !== tokenData.metadata.address
              ),
            ])
          }}
          className="group hidden rounded-md p-1 group-hover:block"
        >
          <X size={16} className="stroke-text-muted hover:stroke-destructive shrink-0" />
        </button>
      )}
    </Link>
  )
}
export default TokenRow

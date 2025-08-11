import Link from "next/link"
import { User2, X } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TokenInfo } from "@shotgun/types/trending"
import { formatAmount } from "@shotgun/utils/format"

import { SearchHistory } from ".."
import { Image } from "../../ui"
import { Badge } from "../../ui/Badge"
import CopyButton from "../../ui/CopyButton"

type Props = {
  tokenData: TokenInfo & { holders: number }
  showHistory?: boolean
  setHistory: React.Dispatch<React.SetStateAction<SearchHistory>>
  onClose: () => void
}

function TokenRow({ showHistory = false, tokenData, setHistory, onClose }: Props) {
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
      className="group flex cursor-pointer items-center rounded-md hover:bg-white/[0.03]"
    >
      <div className="flex flex-[1.5] items-start gap-3 truncate p-4">
        <Image
          src={tokenData.metadata.image ?? undefined}
          alt={tokenData.metadata.symbol ?? ""}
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

      <div className="flex flex-[2] items-center gap-2">
        <Tooltip>
          <TooltipTrigger>
            <div className="flex w-full items-center gap-1 p-4">
              <p className="text-foreground-tertiary text-xs">
                <User2 className="size-3" />
              </p>
              <span className="font-semibold">
                {formatAmount(tokenData.holders, { precision: 2, abbreviate: true })}
              </span>
            </div>
          </TooltipTrigger>
          <TooltipContent>Holders</TooltipContent>
        </Tooltip>
        <div className="flex w-full items-center gap-1 p-4">
          <p className="text-foreground-tertiary text-xs">MC</p>
          <span className="font-semibold">
            {formatCurrency(tokenData.pool.market_cap, { abbreviate: true })}
          </span>
        </div>

        <div className="flex w-full items-center gap-1 p-4">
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

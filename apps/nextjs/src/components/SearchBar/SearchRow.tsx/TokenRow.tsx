import { X } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { SearchTokenData } from "node_modules/@shotgun/hooks/src/useSearchQuery"

import { SearchHistory } from ".."
import { Image } from "../../ui"
import { Badge } from "../../ui/Badge"
import CopyButton from "../../ui/CopyButton"

type Props = {
  tokenData: SearchTokenData
  showHistory?: boolean
  setHistory: React.Dispatch<React.SetStateAction<SearchHistory>>
}

function TokenRow({ showHistory = false, tokenData, setHistory }: Props) {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <li className="group flex cursor-pointer items-center rounded-md hover:bg-white/[0.03]">
      <div className="flex flex-[1.5] items-start gap-3 truncate p-4">
        <Image
          src={tokenData.image_url !== "" ? tokenData.image_url : undefined}
          alt={tokenData.symbol}
          className="border-border size-14 shrink-0 rounded-full border"
        />

        <div className="space-y-1 truncate">
          <div className="flex items-center gap-2 text-base whitespace-nowrap">
            <p>{tokenData.symbol}</p>
            <p className="text-muted-foreground truncate">{tokenData.name}</p>
            <CopyButton text={tokenData.token_address} />
          </div>

          <Badge variant="alert" className="w-fit" size="sm">
            SPOT
          </Badge>
        </div>
      </div>

      <div className="flex flex-[2] items-center gap-2">
        <div className="flex w-full items-center gap-1 p-4">
          <p className="text-muted-foreground text-xs">Vol</p>
          <span className="font-semibold">
            {formatCurrency(tokenData.volume, { abbreviate: true })}
          </span>
        </div>

        <div className="flex w-full items-center gap-1 p-4">
          <p className="text-muted-foreground text-xs">MC</p>
          <span className="font-semibold">
            {formatCurrency(tokenData.market_cap, { abbreviate: true })}
          </span>
        </div>

        <div className="flex w-full items-center gap-1 p-4">
          <p className="text-muted-foreground text-xs">Liq</p>
          <span className="font-semibold">
            {formatCurrency(tokenData.liquidity, { abbreviate: true })}
          </span>
        </div>
      </div>

      {showHistory && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            setHistory((prev) => [
              ...prev.filter(
                (e) => e.type === "token" && e.data.token_address !== tokenData.token_address
              ),
            ])
          }}
          className="group hidden rounded-md p-1 group-hover:block"
        >
          <X size={16} className="stroke-text-muted hover:stroke-destructive shrink-0" />
        </button>
      )}
    </li>
  )
}
export default TokenRow

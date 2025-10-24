import { useRouter } from "next/navigation"
import { X } from "lucide-react"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { TraderType } from "@shotgun/types"
import { SpotProtocolKeys } from "@shotgun/types/protocols"
import { SearchWalletData } from "@shotgun/types/search"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { SearchHistory } from ".."
import { Image } from "../../ui"
import { Badge } from "../../ui/Badge"

type Props = {
  data: SearchWalletData
  showHistory?: boolean
  onClose?: () => void
  setHistory: React.Dispatch<React.SetStateAction<SearchHistory>>
  className?: string
}

export function TraderRow({ data, showHistory = false, onClose, setHistory, className }: Props) {
  const router = useRouter()

  const traderType = data.protocol === SpotProtocolKeys.SOLANA ? TraderType.SPOT : TraderType.PERPS

  return (
    <li
      onClick={() => {
        router.push(
          data.protocol === SpotProtocolKeys.SOLANA
            ? `/traders/spot/${data.wallet}`
            : `/traders/perps/${data.wallet}/${data.protocol}`
        )
        setHistory((prev) =>
          prev.some((e) => e.type === "wallet" && e.data.wallet === data.wallet)
            ? prev
            : [...prev, { type: "wallet", data, updatedAt: Date.now() }]
        )
        onClose?.()
      }}
      className={cn(
        "group flex cursor-pointer items-center justify-between rounded-md p-2 hover:bg-white/[0.03]",
        className
      )}
    >
      <div className="flex items-start gap-[10px]">
        <div className={cn("bg-foreground/10 relative size-10 rounded-full")}>
          <div className="absolute right-0 bottom-0 flex items-center justify-center">
            <Image
              src={
                data.protocol === SpotProtocolKeys.SOLANA
                  ? "/Solana.svg"
                  : PERPS_PROTOCOLS[data.protocol].image
              }
              alt={data.protocol}
              className="size-3 shrink-0 rounded-full border"
            />
          </div>
        </div>

        <div>
          <p>{formatAddress(data.wallet)}</p>
          <p className="text-foreground-tertiary">{formatAddress(data.wallet)}</p>
        </div>

        <Badge
          className={cn(
            "bg-foreground/[0.04]!",
            traderType === TraderType.PERPS ? "text-chart-2" : "text-chart-3!"
          )}
        >
          {traderType}
        </Badge>
      </div>

      {showHistory && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            setHistory((prev) => [
              ...prev.filter((e) => e.type === "wallet" && e.data.wallet !== data.wallet),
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

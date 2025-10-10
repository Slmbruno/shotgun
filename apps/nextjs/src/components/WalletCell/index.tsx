import { Wallet } from "lucide-react"

import Identicon, { useGenerateColorFromText } from "~/components/Identicon"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { formatAddress } from "@shotgun/utils/format"

type WalletCellProps = {
  walletAddress: string | string[]
  size?: number
  simple?: boolean
}

const WalletCell = ({ walletAddress, size = 12, simple = false }: WalletCellProps) => {
  const walletAddresses = Array.isArray(walletAddress) ? walletAddress : [walletAddress]

  if (walletAddresses.length === 1) {
    return <Identicon string={walletAddresses[0] ?? ""} size={size} simple={simple} />
  }

  return (
    <Tooltip>
      <TooltipTrigger>
        <div className="flex shrink-0 items-center gap-1">
          <Wallet size={16} className="stroke-foreground-tertiary" />
          <p className="text-foreground-tertiary">{walletAddresses.length}</p>
        </div>
      </TooltipTrigger>
      <TooltipContent className="px-3! py-1.5!">
        <div className="flex flex-col gap-2">
          {walletAddresses.map((address) => (
            <WalletItem key={address} address={address} />
          ))}
        </div>
      </TooltipContent>
    </Tooltip>
  )
}

const WalletItem = ({ address }: { address: string }) => {
  const color = useGenerateColorFromText(address)
  return (
    <div className="flex items-center gap-2">
      <Wallet size={12} style={{ stroke: color }} />
      <p className="text-xs">{formatAddress(address, 3)}</p>
    </div>
  )
}

export default WalletCell

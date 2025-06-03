import React from "react"
import { Star } from "lucide-react"

import { usePulsarApi, useSolTokenBalances } from "@shotgun/hooks/pulsar"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"
import Identicon from "./Identicon"
import { Checkbox } from "./ui"
import CopyButton from "./ui/CopyButton"

type Props = {
  wallet: Wallet
}

const WalletDropdownRow = ({ wallet }: Props) => {
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const { setActiveWallet } = useAccountStore((s) => s.actions)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  const { data } = usePulsarApi(
    env.NEXT_PUBLIC_PULSAR_API_PATH,
    wallet.address,
    [ChainKeys.SOLANA],
    env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN
  )

  const { totalSolAmount } = useSolTokenBalances(data.tokens.stats)

  return (
    <div
      className={cn("flex w-full items-center justify-between px-4 py-3", {
        "from-primary/10 to-background/0 bg-gradient-to-r": activeWallets.includes(wallet.address),
      })}
    >
      <div className="flex items-center gap-2">
        <Checkbox
          checked={activeWallets.includes(wallet.address)}
          onCheckedChange={() => setActiveWallet(wallet.address)}
        />

        <Identicon size={32} string={wallet.address} />

        <div>
          <div className="flex items-center gap-1">
            <p className="font-medium">
              {wallet.wallet_name !== "" ? wallet.wallet_name : formatAddress(wallet.address)}
            </p>
            {primaryWallet === wallet.address && <Star size={12} className="stroke-primary" />}
          </div>

          <div className="flex items-center gap-1">
            <p className="text-muted-foreground text-xs">{formatAddress(wallet.address)}</p>
            <CopyButton text={wallet.address} size={12} />
          </div>
        </div>
      </div>

      <p className="text-muted-foreground text-xs">{totalSolAmount} SOL</p>
    </div>
  )
}

export default WalletDropdownRow

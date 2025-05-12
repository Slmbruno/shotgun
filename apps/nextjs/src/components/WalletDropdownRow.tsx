import React from "react"

import { usePulsarApi, useSolTokenBalances } from "@shotgun/hooks/pulsar"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"
import Identicon from "./Identicon"
import { RadioGroupItem } from "./ui/RadioGroup"

type Props = {
  wallet: Wallet
  index: number
}

const WalletDropdownRow = ({ wallet, index }: Props) => {
  const activeWallet = useAccountStore((s) => s.activeWallet)
  const { setActiveWallet } = useAccountStore((s) => s.actions)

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
        "from-primary/10 to-background/0 bg-gradient-to-r":
          activeWallet?.address === wallet.address,
      })}
    >
      <div className="flex items-center gap-2">
        <RadioGroupItem
          onClick={() => setActiveWallet(wallet)}
          value={String(index)}
          id={String(index)}
        />

        <Identicon size={32} string={wallet.address} />

        <div>
          <p className="font-medium">
            {wallet.wallet_name !== "" ? wallet.wallet_name : formatAddress(wallet.address)}
          </p>
          <p className="text-muted-foreground text-xs">{formatAddress(wallet.address)}</p>
        </div>
      </div>

      <p className="text-muted-foreground text-xs">{totalSolAmount} SOL</p>
    </div>
  )
}

export default WalletDropdownRow

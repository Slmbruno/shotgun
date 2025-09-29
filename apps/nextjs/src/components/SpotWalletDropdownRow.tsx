import React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Star } from "lucide-react"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"

import { Wallet } from "@shotgun/types/account"
import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import Identicon from "./Identicon"
import { Checkbox } from "./ui"
import CopyButton from "./ui/CopyButton"

type Props = {
  wallet: Wallet
  trading?: boolean
}

const SpotWalletDropdownRow = ({ wallet, trading }: Props) => {
  const router = useRouter()

  const activeWallets = useAccountStore((s) => s.activeWallets)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  const setActiveWallet = useAccountStore((s) => s.actions.setActiveWallet)

  const { balancesByWallet } = useWalletDataClient()

  return (
    <div
      className={cn("flex w-full items-center justify-between gap-5 px-4 py-3", {
        // "from-primary/10 to-background/0 bg-gradient-to-r": activeWallets.includes(wallet.address),
      })}
    >
      <div className="flex min-w-0 flex-1 items-center">
        <Checkbox
          checked={activeWallets.includes(wallet.address)}
          onCheckedChange={() => setActiveWallet(wallet.address)}
        />

        <Identicon size={32} string={wallet.address} className="mr-2.5 ml-4" />

        <div
          className={cn("group min-w-0 flex-1", { "cursor-pointer": !trading })}
          onClick={() => !trading && router.push(`/portfolio?wallet=${wallet.address}`)}
        >
          <div className="flex items-center gap-1">
            <p
              className={cn("truncate font-medium", {
                "group-hover:underline": !trading,
              })}
            >
              {wallet.wallet_name !== "" ? wallet.wallet_name : formatAddress(wallet.address)}
            </p>
            {primaryWallet === wallet.address && (
              <Star
                size={12}
                className="stroke-foreground-tertiary fill-foreground-tertiary flex-shrink-0"
              />
            )}
          </div>

          <div className="flex items-center gap-1">
            <p className="text-foreground-tertiary truncate text-xs">
              {formatAddress(wallet.address)}
            </p>
            <CopyButton text={wallet.address} size={12} />
          </div>
        </div>
      </div>

      <div className="flex flex-col items-end">
        <div className="flex items-center gap-1">
          <Image src="/Solana.svg" alt="SOL" width={12} height={12} />
          <p className="text-foreground-secondary">
            {formatAmount(balancesByWallet[wallet.address]?.solAmount ?? 0, { precision: 2 })}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Image src="/usdc-solana.svg" alt="usdc-solana" width={16} height={16} />
          <p className="text-foreground-secondary">
            {formatAmount(balancesByWallet[wallet.address]?.usdcAmount ?? 0, { precision: 2 })}
          </p>
        </div>
      </div>
    </div>
  )
}

export default SpotWalletDropdownRow

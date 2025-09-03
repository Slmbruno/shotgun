import React from "react"
import { useRouter } from "next/navigation"

import Identicon from "~/components/Identicon"
import CopyButton from "~/components/ui/CopyButton"
import InlineEditableText from "~/components/ui/InlineEditableText"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

type Props = {
  wallet: Wallet
}

const WalletCell = ({ wallet }: Props) => {
  const router = useRouter()

  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const { updateWallet } = useAccountStore((s) => s.actions)

  const isHyperliquidWallet = wallet.chain === ChainKeys.HYPERLIQUID

  return (
    <div className="flex flex-1 items-center gap-3" onClick={() => router.push(`/portfolio`)}>
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <Identicon string={wallet.address} size={32} className="flex-shrink-0" />

        <div onClick={(e) => e.stopPropagation()} className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            {isHyperliquidWallet ? (
              <p className="text-base font-medium group-hover:underline">{wallet.wallet_name}</p>
            ) : (
              <InlineEditableText
                text={
                  wallet.wallet_name && wallet.wallet_name !== ""
                    ? wallet.wallet_name
                    : formatAddress(wallet.address)
                }
                className={cn(
                  "!pointer-events-none max-w-32 truncate text-base font-medium group-hover:underline",
                  {
                    "text-primary": primaryWallet === wallet.address,
                  }
                )}
                onUpdate={(name) => updateWallet({ ...wallet, wallet_name: name })}
              />
            )}
          </div>

          <div className="flex items-center gap-1">
            <p className="text-foreground-tertiary text-xs">{formatAddress(wallet.address)}</p>
            <CopyButton text={wallet.address} size={12} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default WalletCell

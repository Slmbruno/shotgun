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

  const isHyperliquidWallet = wallet.chain === ChainKeys.HYPERLIQUID

  return (
    <div className="flex flex-1 items-center gap-3">
      <div onClick={() => router.push(`/my-wallet/${wallet.address}`)}>
        <div className="flex items-center gap-2.5">
          <Identicon string={wallet.address} size={32} />

          <div onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2">
              {isHyperliquidWallet ? (
                <p className="text-base font-medium">{wallet.wallet_name}</p>
              ) : (
                <InlineEditableText
                  text={
                    wallet.wallet_name && wallet.wallet_name !== ""
                      ? wallet.wallet_name
                      : formatAddress(wallet.address)
                  }
                  disabled={true}
                  className={cn("!pointer-events-none text-base font-medium", {
                    "text-primary": primaryWallet === wallet.address,
                  })}
                  onUpdate={() => {
                    // onUpdateWallet({ ...wallet, wallet_name: name })
                  }}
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
    </div>
  )
}

export default WalletCell

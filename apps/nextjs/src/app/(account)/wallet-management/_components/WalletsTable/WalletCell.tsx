import React from "react"
import { useRouter } from "next/navigation"

import Identicon from "~/components/Identicon"
import CopyButton from "~/components/ui/CopyButton"
import EditableInput from "~/components/ui/EditableInput"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

type Props = {
  wallet: Wallet
}

const WalletCell = ({ wallet }: Props) => {
  const router = useRouter()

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
              <EditableInput
                value={
                  wallet.wallet_name && wallet.wallet_name !== ""
                    ? wallet.wallet_name
                    : formatAddress(wallet.address)
                }
                onUpdate={(name) => updateWallet({ ...wallet, wallet_name: name })}
                placeholder="Rename Wallet"
                emptyErrorMessage="Wallet name cannot be empty"
                className="group-hover:underline"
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

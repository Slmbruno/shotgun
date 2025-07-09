import React from "react"

import { Checkbox } from "~/components/ui"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { useAccountStore } from "@shotgun/zustand"

type Props = {
  wallet: Wallet
}

const CheckboxCell = ({ wallet }: Props) => {
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const { setActiveWallet } = useAccountStore((s) => s.actions)

  const isHyperliquidWallet = wallet.chain === ChainKeys.HYPERLIQUID

  if (isHyperliquidWallet) {
    return <Checkbox className="size-5" checked={true} disabled />
  }

  return (
    <Checkbox
      className="size-5"
      checked={activeWallets.includes(wallet.address)}
      onCheckedChange={() => setActiveWallet(wallet.address)}
    />
  )
}

export default CheckboxCell

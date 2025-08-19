import React from "react"
import Image from "next/image"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useWalletBalances } from "~/hooks"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"

type Props = {
  wallet: Wallet
}

const SolBalanceCell = ({ wallet }: Props) => {
  const isHyperliquidWallet = wallet.chain === ChainKeys.HYPERLIQUID

  const { formatCurrency } = useCurrencyFormatter()
  const { totalSolAmount, totalSolValue } = useWalletBalances(
    isHyperliquidWallet ? "" : wallet.address
  )

  if (isHyperliquidWallet) return null

  return (
    <div className="space-y-0.5 text-left">
      <div className="flex items-center gap-1.5">
        <Image src="/Solana.svg" alt="solana" width={12} height={12} className="mx-0.5" />
        <p className="text-base font-medium">{totalSolAmount}</p>
      </div>

      <p className="text-foreground-tertiary text-xs">{formatCurrency(totalSolValue)}</p>
    </div>
  )
}

export default SolBalanceCell

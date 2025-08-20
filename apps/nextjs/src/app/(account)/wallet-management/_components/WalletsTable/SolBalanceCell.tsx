import React from "react"
import Image from "next/image"

import { useCurrencyFormatter } from "@shotgun/hooks"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"

type Props = {
  wallet: Wallet
}

const SolBalanceCell = ({ wallet }: Props) => {
  const isHyperliquidWallet = wallet.chain === ChainKeys.HYPERLIQUID

  const { formatCurrency } = useCurrencyFormatter()
  const { balancesByWallet } = useWalletDataClient()

  const solBalance = balancesByWallet[wallet.address]?.solAmount ?? 0
  const solValue = balancesByWallet[wallet.address]?.solValue ?? 0

  if (isHyperliquidWallet) return null

  return (
    <div className="space-y-0.5 text-left">
      <div className="flex items-center gap-1.5">
        <Image src="/Solana.svg" alt="solana" width={12} height={12} className="mx-0.5" />
        <p className="text-base font-medium">{solBalance}</p>
      </div>

      <p className="text-foreground-tertiary text-xs">{formatCurrency(solValue)}</p>
    </div>
  )
}

export default SolBalanceCell

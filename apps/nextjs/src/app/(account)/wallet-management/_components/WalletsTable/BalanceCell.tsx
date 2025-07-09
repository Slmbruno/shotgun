import React from "react"
import Image from "next/image"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useWalletBalances } from "~/hooks"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { formatAmount } from "@shotgun/utils/format"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"

type Props = {
  wallet: Wallet
}

const BalanceCell = ({ wallet }: Props) => {
  const isHyperliquidWallet = wallet.chain === ChainKeys.HYPERLIQUID

  const { formatCurrency } = useCurrencyFormatter()
  const { totalSolAmount, totalSolValue } = useWalletBalances(
    isHyperliquidWallet ? "" : wallet.address
  )

  const webData2 = useHyperliquidStore((state) => state.webData2)

  if (isHyperliquidWallet) {
    return (
      <div className="space-y-0.5 text-left">
        <div className="flex items-center gap-1.5">
          <Image src="/USD.png" alt="solana" width={12} height={12} className="mx-0.5" />
          <p className="text-base font-medium">
            {formatAmount(webData2?.clearinghouseState.marginSummary.accountValue ?? 0)}
          </p>
        </div>

        <p className="text-muted-foreground text-xs">
          {formatAmount(webData2?.clearinghouseState.marginSummary.accountValue ?? 0)}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-0.5 text-left">
      <div className="flex items-center gap-1.5">
        <Image src="/Solana.svg" alt="solana" width={12} height={12} className="mx-0.5" />
        <p className="text-base font-medium">{totalSolAmount}</p>
      </div>

      <p className="text-muted-foreground text-xs">{formatCurrency(totalSolValue)}</p>
    </div>
  )
}

export default BalanceCell

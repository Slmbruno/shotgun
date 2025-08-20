import React from "react"
import Image from "next/image"

import { useCurrencyFormatter } from "@shotgun/hooks"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { formatAmount } from "@shotgun/utils/format"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"

type Props = {
  wallet: Wallet
}

const USDCBalanceCell = ({ wallet }: Props) => {
  const isHyperliquidWallet = wallet.chain === ChainKeys.HYPERLIQUID

  const { formatCurrency } = useCurrencyFormatter()
  const { balancesByWallet } = useWalletDataClient()

  const usdcBalance = balancesByWallet[wallet.address]?.usdcAmount ?? 0
  const usdcValue = balancesByWallet[wallet.address]?.usdcValue ?? 0

  const webData2 = useHyperliquidStore((state) => state.webData2)

  if (isHyperliquidWallet) {
    return (
      <div className="space-y-0.5 text-left">
        <div className="flex items-center gap-1.5">
          <Image
            src="/usdc-hyperliquid.svg"
            alt="usdc-hyperliquid"
            width={16}
            height={16}
            className="mx-0.5"
          />
          <p className="text-base font-medium">
            {formatAmount(webData2?.clearinghouseState.withdrawable ?? 0)}
          </p>
        </div>

        <p className="text-foreground-tertiary text-xs">
          {formatAmount(webData2?.clearinghouseState.withdrawable ?? 0)}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-0.5 text-left">
      <div className="flex items-center gap-1.5">
        <Image src="/usdc-solana.svg" alt="usdc-solana" width={16} height={16} className="mx-0.5" />
        <p className="text-base font-medium">{usdcBalance}</p>
      </div>

      <p className="text-foreground-tertiary text-xs">{formatCurrency(usdcValue)}</p>
    </div>
  )
}

export default USDCBalanceCell

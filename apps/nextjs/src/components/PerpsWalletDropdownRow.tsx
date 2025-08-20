import React from "react"
import Image from "next/image"

import { useCurrencyFormatter } from "@shotgun/hooks"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { formatAddress } from "@shotgun/utils/format"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"
import Identicon from "./Identicon"
import { Checkbox } from "./ui"
import CopyButton from "./ui/CopyButton"

type Props = {
  wallet: Wallet
}

const PerpsWalletDropdownRow = ({ wallet }: Props) => {
  const webData2 = useHyperliquidStore((s) => s.webData2)

  const { perpsWallet } = useWalletDataClient()
  const { formatCurrency } = useCurrencyFormatter()

  if (wallet.chain !== ChainKeys.SOLANA)
    return (
      <div className="flex w-full items-center justify-between gap-5 px-4 py-3">
        <div className="flex items-center">
          <Checkbox checked={true} disabled />

          <Identicon
            size={32}
            hyperliquid
            string={perpsWallet?.address ?? ""}
            className="mr-2.5 ml-4"
          />
          <div>
            <p className="font-medium">Perps Wallet</p>

            <div className="flex items-center gap-1">
              <p className="text-foreground-secondary text-xs">
                {formatAddress(perpsWallet?.address ?? "")}
              </p>
              <CopyButton text={perpsWallet?.address ?? ""} size={12} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Image src="/usdc-hyperliquid.svg" alt="usdc-hyperliquid" width={16} height={16} />
          <p className="text-foreground-secondary">
            {formatCurrency(webData2?.clearinghouseState.withdrawable, {
              precision: 2,
            })}{" "}
            sadfa
          </p>
        </div>
      </div>
    )
}

export default PerpsWalletDropdownRow

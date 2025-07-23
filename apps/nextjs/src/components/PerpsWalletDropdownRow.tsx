import React from "react"
import Image from "next/image"

import { useGetUserAccountQuery } from "@shotgun/hooks/account"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"
import { apiBaseUrl } from "~/constants"
import Identicon from "./Identicon"
import { Checkbox } from "./ui"
import CopyButton from "./ui/CopyButton"

type Props = {
  wallet: Wallet
}

const PerpsWalletDropdownRow = ({ wallet }: Props) => {
  const userAccountQuery = useGetUserAccountQuery(apiBaseUrl)
  const webData2 = useHyperliquidStore((state) => state.webData2)

  if (wallet.chain !== ChainKeys.SOLANA)
    return (
      <div className="flex w-full items-center justify-between px-4 py-3">
        <div className="flex items-center">
          <Checkbox checked={true} disabled />

          <Identicon
            size={32}
            hyperliquid
            string={userAccountQuery.data?.wallet.address ?? ""}
            className="mr-2.5 ml-4"
          />
          <div>
            <p className="font-medium">Perps Wallet</p>

            <div className="flex items-center gap-1">
              <p className="text-muted-foreground text-xs">
                {formatAddress(userAccountQuery.data?.wallet.address ?? "")}
              </p>
              <CopyButton text={userAccountQuery.data?.wallet.address ?? ""} size={12} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Image src="/USD.png" alt="USD" width={12} height={12} className="rounded-full border" />
          <p className="text-muted-foreground text-xs">
            {formatAmount(webData2?.clearinghouseState.marginSummary.accountValue, {
              precision: 2,
            })}{" "}
            USDC
          </p>
        </div>
      </div>
    )
}

export default PerpsWalletDropdownRow

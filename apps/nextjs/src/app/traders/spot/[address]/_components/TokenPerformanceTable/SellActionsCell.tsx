import { useState } from "react"

import BurnTokenDialog from "../../../_components/BurnTokenDialog/BurnTokenDialog"
import SharePnLDialog from "../../../_components/SharePnLDialog"
import { PortfolioHoldings } from "~/app/trade/spot/_components/YourHoldingsTable"
import SellCell from "~/app/trade/spot/_components/YourHoldingsTable/SellCell"

import { MAX_BURN_USD_AMOUNT } from "@shotgun/types/solana"

type Props = {
  row: PortfolioHoldings
}

const SellActionsCell = ({ row }: Props) => {
  const [isBurnDialogOpen, setIsBurnDialogOpen] = useState<boolean>(false)

  const hasBallance = row.balanceValue > 0

  const walletAddresses = Array.isArray(row.wallet_address)
    ? row.wallet_address
    : [row.wallet_address]

  return (
    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
      {hasBallance && row.balanceValue < MAX_BURN_USD_AMOUNT && (
        <BurnTokenDialog
          tokenAddress={row.token_address}
          walletAddresses={walletAddresses}
          isOpen={isBurnDialogOpen}
          setIsOpen={setIsBurnDialogOpen}
        />
      )}

      {"realized" in row && "roi" in row && "avgBuy" in row && "avgSell" in row && (
        <SharePnLDialog
          data={{
            pnl: row.realized,
            roi: row.roi,
            bought: row.avgBuy,
            sold: row.avgSell,
            leverage: null,
            token: {
              image: row.token?.image ?? "",
              symbol: row.token?.symbol ?? "",
            },
          }}
        />
      )}

      {hasBallance && (
        <div onClick={(e) => e.stopPropagation()}>
          <SellCell
            token={{
              address: row.token_address,
              symbol: row.token?.symbol ?? "",
              decimals: row.decimals,
              image: row.token?.image ?? "",
              price: row.price ?? 0,
            }}
            walletAddresses={walletAddresses}
          />
        </div>
      )}
    </div>
  )
}

export default SellActionsCell

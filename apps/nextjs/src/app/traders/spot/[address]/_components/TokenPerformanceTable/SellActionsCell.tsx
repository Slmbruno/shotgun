import React from "react"

import SharePnLDialog from "../../../_components/SharePnLDialog"
import { PortfolioHoldings } from "~/app/trade/spot/_components/YourHoldingsTable"
import SellCell from "~/app/trade/spot/_components/YourHoldingsTable/SellCell"

type Props = {
  row: PortfolioHoldings
}

const SellActionsCell = ({ row }: Props) => {
  // const { spotWallets } = useWalletDataClient()

  const isSellable = row.balanceValue > 0

  return (
    <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-2">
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

      {isSellable && (
        <SellCell
          token={{
            address: row.token_address,
            symbol: row.token?.symbol ?? "",
            decimals: row.decimals,
            image: row.token?.image ?? "",
          }}
          walletAddress={row.wallet_address}
        />
      )}
    </div>
  )
}

export default SellActionsCell

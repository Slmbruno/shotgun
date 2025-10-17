import { Cell } from "~/components/tableCells"

import { formatAmount } from "@shotgun/utils/format"

import { PortfolioHoldings } from "."
import { useWalletBalancesStore } from "../useWalletBalancesStore"
import useWalletDataClient from "../useWalletData"

const HoldingsCell = ({ row }: { row: PortfolioHoldings }) => {
  const wsTokenPrice = useWalletBalancesStore((s) => s.wsPrices[row.token_address]) ?? 0

  const { spotWallets } = useWalletDataClient()

  let balanceValue = row.balanceValue

  if (spotWallets.some((w) => w.address === row.wallet_address)) {
    balanceValue = row.balance * wsTokenPrice
  }

  return (
    <div className="text-xs">
      <Cell colorCoded={false} value={balanceValue} precision={3} />
      <p className="text-foreground-tertiary text-xs">
        {formatAmount(row.balance)} {row.token?.symbol}
      </p>
    </div>
  )
}

export default HoldingsCell

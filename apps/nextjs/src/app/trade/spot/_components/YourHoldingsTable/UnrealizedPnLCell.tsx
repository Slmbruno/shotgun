import { Cell } from "~/components/tableCells"
import { Badge } from "~/components/ui/Badge"

import { PortfolioHoldings } from "."
import { useWalletBalancesStore } from "../useWalletBalancesStore"
import useWalletDataClient from "../useWalletData"

const UnrealizedPnLCell = ({ row }: { row: PortfolioHoldings }) => {
  const tokenPrice = useWalletBalancesStore((s) => s.wsPrices[row.token_address]) ?? row.price ?? 0

  const { spotWallets } = useWalletDataClient()

  if (!("unrealized" in row)) return null

  if (row.balance === 0 && row.sold > 0) return <Badge variant="secondary">SOLD ALL</Badge>

  let currentBalanceValue = row.balanceValue
  let currentUnrealized = row.unrealized
  let currentUnrealizedRoi = row.unrealized_roi

  if (spotWallets.some((w) => w.address === row.wallet_address)) {
    currentBalanceValue = row.balance * tokenPrice

    const costBasisHeld = row.balance * row.cost_basis
    currentUnrealized = currentBalanceValue - costBasisHeld

    currentUnrealizedRoi = costBasisHeld > 0 ? (currentUnrealized / costBasisHeld) * 100 : 0
  }

  return (
    <div className="flex flex-col text-xs">
      <Cell value={currentUnrealized} precision={2} signed />
      <Cell value={currentUnrealizedRoi} precision={2} percentage signed />
    </div>
  )
}

export default UnrealizedPnLCell

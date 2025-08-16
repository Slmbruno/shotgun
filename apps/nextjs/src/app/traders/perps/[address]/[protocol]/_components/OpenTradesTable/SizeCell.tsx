import { usePathname } from "next/navigation"
import { Row } from "@tanstack/react-table"
import { LineChart } from "lucide-react"
import { parseAsString, useQueryStates } from "nuqs"

import { useCurrencyFormatter } from "@shotgun/hooks"

import PerpsTradeDetailsSheet from "~/app/traders/perps/_components/PerpsTradeDetailsSheet"
import { Button } from "~/components/ui"

import { Trade } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { formatAmount } from "@shotgun/utils/format"

type Props = {
  row: Row<Trade>
}

export const SizeCell = ({ row }: Props) => {
  const isHyperLiquid = row.original.protocol === PerpsProtocolKeys.HYPERLIQUID

  const sizeAmount = isHyperLiquid
    ? row.original.uiSize
    : row.original.size / row.original.entry_price

  return (
    <p>
      {formatAmount(sizeAmount, {
        precision: 2,
      })}{" "}
      {row.original.index_token.denom}
    </p>
  )
}

export const PositionValueCell = ({ row }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const isHyperLiquid = row.original.protocol === PerpsProtocolKeys.HYPERLIQUID

  const sizeValue = isHyperLiquid
    ? row.original.uiSize * (row.original.index_token.price ?? 0)
    : row.original.size

  return <p>{formatCurrency(sizeValue)}</p>
}

export const PerpsTradeDetailsSheetCell = ({ trade }: { trade: Trade }) => {
  const [{ openTradeId }, setParams] = useQueryStates({ openTradeId: parseAsString })

  const pathname = usePathname()

  const handleDialogClose = async () => {
    await setParams({ openTradeId: null })
  }

  if (!pathname.includes("traders")) return

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={async () => {
          await setParams({ openTradeId: trade.id })
        }}
      >
        <LineChart className="size-4" />
      </Button>

      {openTradeId === trade.id && (
        <PerpsTradeDetailsSheet
          key={trade.id}
          trade={trade}
          isOpen={openTradeId === trade.id}
          onClose={handleDialogClose}
        />
      )}
    </>
  )
}

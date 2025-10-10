import { createColumnHelper, Row, Table } from "@tanstack/react-table"

import { PortfolioHoldings } from "~/app/trade/spot/_components/YourHoldingsTable"
import MinMaxPopver from "~/components/MinMaxPopver"
import { Cell } from "~/components/tableCells"
import { Checkbox, Image } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import WalletCell from "~/components/WalletCell"

import { formatAddress, formatAmount } from "@shotgun/utils/format"

const columnHelper = createColumnHelper<PortfolioHoldings>()

export const columns = [
  {
    id: "select",
    enableSorting: false,
    enableHiding: false,
    size: 36,
    header: ({ table }: { table: Table<PortfolioHoldings> }) => {
      const all = table.getIsAllPageRowsSelected()

      return (
        <div className="flex items-center gap-2 whitespace-nowrap" aria-label="Selection controls">
          <Checkbox
            aria-label="Select all"
            checked={all}
            onCheckedChange={(val) => table.toggleAllPageRowsSelected(!!val)}
          />
          <span className="font-semibold tracking-wide text-green-400">All</span>
        </div>
      )
    },
    cell: ({ row }: { row: Row<PortfolioHoldings> }) => (
      <Checkbox
        aria-label={`Select ${row.original.token?.symbol ?? row.original.token_address}`}
        checked={row.getIsSelected()}
        onCheckedChange={(val) => row.toggleSelected(!!val)}
        onClick={(e) => e.stopPropagation()}
      />
    ),
  },
  columnHelper.display({
    id: "Icon",
    enableSorting: false,
    cell: ({ row }) => <WalletCell walletAddress={row.original.wallet_address} size={24} />,
  }),
  columnHelper.display({
    id: "Token",
    enableSorting: false,
    header: "Token",
    cell: ({ row }) => (
      <div className="flex items-center gap-2.5">
        <Image
          alt=""
          src={decodeURIComponent(row.original.token?.image || "") || undefined}
          className="size-10 rounded-full"
        />

        <div>
          <p className="text-base font-medium">{row.original.token?.symbol}</p>

          <div className="text-foreground-tertiary flex items-center gap-1 text-xs">
            <p>{formatAddress(row.original.token_address, 3)}</p>
            <CopyButton size={12} text={row.original.token_address} />
          </div>
        </div>
      </div>
    ),
  }),

  columnHelper.display({
    id: "Holdings",
    header: () => <MinMaxPopver title="Holdings" />,
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <Cell colorCoded={false} value={row.original.balanceValue} decimals={2} />
        <p className="text-foreground-tertiary text-xs">
          {formatAmount(row.original.balance, { abbreviate: true, decimals: 2 })}{" "}
          {row.original.token?.symbol}
        </p>
      </div>
    ),
  }),
]

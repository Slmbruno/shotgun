import { createColumnHelper } from '@tanstack/react-table'

import { TraderStats } from '../../../types'
import { Cell } from '../../../components/tableCells'
import { formatAddress } from '../../../utils/format'
import { ImagesStack } from '../../../components/ui'
import { PROTOCOLS } from '../../../constants/protocols'

const columnHelper = createColumnHelper<TraderStats>()

export const columns = [
  columnHelper.display({
    header: '#',
    cell: ({ row }) => <p className="text-text-muted">{row.index + 1}</p>,
  }),
  columnHelper.display({
    header: 'Trader',
    cell: ({ row }) => (
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <p className="text-[#5689D6] underline">
            {formatAddress(row.original.wallet_address, 2)}
          </p>
          {row.original.has_open_trade && (
            <div className="size-2 rounded-full border border-border bg-profit-light" />
          )}
        </div>

        <ImagesStack images={row.original.protocols.map((protocol) => PROTOCOLS[protocol].image)} />
      </div>
    ),
  }),
  columnHelper.display({
    header: 'Followers',
    cell: ({ row }) => <p>{row.original.number_followers}</p>,
  }),
  columnHelper.display({
    header: 'PnL',
    cell: ({ row }) => <Cell value={row.original.pnl} />,
  }),
  columnHelper.display({
    header: 'ROI',
    cell: ({ row }) => <Cell value={row.original.roi} percentage />,
  }),
  columnHelper.display({
    header: 'Win Rate',
    cell: ({ row }) => <Cell value={row.original.win_rate} percentage colorCoded={false} />,
  }),
]

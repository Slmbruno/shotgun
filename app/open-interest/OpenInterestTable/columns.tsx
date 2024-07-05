import { Star } from 'react-feather'
import { createColumnHelper } from '@tanstack/react-table'

import OICell from './OICell'
import { Image } from '../../../components/ui'

import { TableData } from './data'
import { MARKETS } from '../../../constants/markets'

const columnHelper = createColumnHelper<TableData>()

export const columns = [
  columnHelper.display({
    header: 'Token',
    cell: ({ row }) => (
      <div className="flex items-center gap-2 px-4 py-3">
        <Star className="mr-1 stroke-text-muted" size={16} />
        <Image
          alt=""
          src={row.original.image}
          className="size-4 rounded-full border border-border"
        />
        <p>{row.original.denom}</p>
      </div>
    ),
  }),
  ...Object.values(MARKETS).map((market) =>
    columnHelper.display({
      id: market.name,
      header: () => (
        <div className="flex w-full items-center gap-2">
          <Image alt="" src={market.image} className="size-4 rounded-full border border-border" />
          <p>{market.name}</p>
        </div>
      ),
      cell: ({ row }) => <OICell data={row.original} market={market.key} />,
    })
  ),
]

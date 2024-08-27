import { Star } from 'react-feather'
import { createColumnHelper } from '@tanstack/react-table'

import FRCell from './FRCell'
import { Image } from '../../../components/ui'

import { FREntry } from '../useFRQuery'
import { envEnabledProtocols, MARKETS } from '../../../constants/markets'

const columnHelper = createColumnHelper<FREntry>()

export const columns = [
  columnHelper.display({
    header: 'Token',
    cell: ({ row }) => (
      <div className="flex items-center gap-2 px-4 py-3">
        <Star className="mr-1 stroke-text-muted" size={16} />
        <Image
          alt=""
          src={row.original.token.image || ''}
          className="size-4 rounded-full border border-border"
        />
        <p>{row.original.token.denom}</p>
      </div>
    ),
  }),
  ...envEnabledProtocols.map((key) =>
    columnHelper.display({
      id: MARKETS[key].name,
      header: () => (
        <div className="flex w-full items-center gap-2">
          <Image
            alt=""
            src={MARKETS[key].image}
            className="size-4 rounded-full border border-border"
          />
          <p>{MARKETS[key].name}</p>
        </div>
      ),
      cell: ({ row }) => <FRCell data={row.original} market={MARKETS[key].key} />,
    })
  ),
]

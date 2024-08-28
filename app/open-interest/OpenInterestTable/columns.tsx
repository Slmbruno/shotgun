import { Star } from 'react-feather'
import { createColumnHelper } from '@tanstack/react-table'

import OICell from './OICell'
import { Image } from '../../../components/ui'

import { envEnabledProtocols, MARKETS } from '../../../constants/markets'
import { OIEntry } from '../useOIQuery'

const columnHelper = createColumnHelper<OIEntry>()

export const columns = [
  columnHelper.display({
    header: 'Token',
    cell: ({ row }) => (
      <div className="flex items-center gap-2 px-4 py-3">
        <Star className="mr-1 stroke-loss-focus" size={16} />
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
      cell: ({ row }) => <OICell data={row.original} market={MARKETS[key].key} />,
    })
  ),
]

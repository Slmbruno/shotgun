import React from 'react'

import { useCurrencyFormat } from '../../hooks'

import { Skeleton } from '../../components/ui'

import { formatAddress } from '../../utils/format'
import { cn, getTimeDifference } from '../../utils'
import { ActivityFeed as ActivityFeedI } from '../overview/hooks/useGlobalActivityFeedQuery'

type Props = {
  data?: ActivityFeedI[]
  isLoading: boolean
}

const ActivityFeed = ({ data, isLoading }: Props) => {
  const { formatCurrency } = useCurrencyFormat()

  if (isLoading)
    return (
      <div className="custom-scrollbar flex h-full min-h-0 flex-1 flex-col overflow-y-scroll text-loss-focus">
        {Array(10)
          .fill({})
          .map((_, index) => (
            <div
              key={index}
              className={cn('flex items-center gap-4 truncate p-2', {
                'bg-background-surface': index % 2 !== 0,
              })}
            >
              <Skeleton className="h-5 w-8" />
              <Skeleton className="h-5 w-full" />
            </div>
          ))}
      </div>
    )

  if (data?.length === 0) {
    return (
      <div className="grid size-full place-content-center">
        <p className="text-base text-text-muted">No Activity Found</p>
      </div>
    )
  }

  return (
    <div className="custom-scrollbar flex h-full min-h-0 flex-1 flex-col overflow-y-scroll text-loss-focus">
      {data?.map((entry, index) => (
        <div
          key={index}
          className={cn('flex items-center gap-4 truncate p-2', {
            'bg-background-surface': index % 2 !== 0,
          })}
        >
          <p className="w-8 text-text-muted">{getTimeDifference(entry.block_time)}</p>
          <p className="text-wrap text-text-secondary">
            {formatAddress(entry.wallet_address)} {entry.type.toLowerCase()}{' '}
            {formatCurrency(entry.size_delta, { shortenLongNumbers: true })}{' '}
            {entry.index_token.denom} {entry.is_long ? 'LONG' : 'SHORT'} on {entry.protocol}
          </p>
        </div>
      ))}
    </div>
  )
}

export default ActivityFeed

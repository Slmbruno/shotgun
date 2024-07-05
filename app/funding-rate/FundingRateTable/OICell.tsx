import React from 'react'

import { TableData } from './data'

import { cn } from '../../../utils'
import { MarketKeys } from '../../../constants/markets'
import { formatPercentage } from '../../../utils/format'

const OICell = ({ data, market }: { data: TableData; market: MarketKeys }) => {
  const { percentage } = data.stats[market]

  return (
    <div
      className={cn('w-full px-4 py-3', {
        'text-text-muted': !percentage,
        'bg-[#336D4A] bg-opacity-25': Number(percentage) > 0,
        'bg-[#58DB88] bg-opacity-30': Number(percentage) > 10,
        'bg-[#56FC93] bg-opacity-35': Number(percentage) > 20,
        'bg-[#7B2A2A] bg-opacity-25': Number(percentage) < 0,
        'bg-[#AB3434] bg-opacity-30': Number(percentage) < -10,
        'bg-[#F44747] bg-opacity-35': Number(percentage) < -20,
      })}
    >
      <p>{formatPercentage(percentage)}</p>
    </div>
  )
}

export default OICell

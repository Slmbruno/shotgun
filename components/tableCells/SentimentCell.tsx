'use client'

import React from 'react'

import { useIsDesktop } from '../../hooks'

import { cn } from '../../utils'
import { MarketGlobalStats } from '../../types'
import { formatPercentage } from '../../utils/format'

interface Props {
  data: MarketGlobalStats
}

const SentimentCell = ({ data }: Props) => {
  const isDesktop = useIsDesktop()

  const totalVolume = data.long_total_volume + data.short_total_volume

  const longPercentage = (data.long_total_volume * 100) / totalVolume

  if (isDesktop)
    return (
      <div className="flex w-full flex-col gap-2">
        {longPercentage > 50 ? (
          <p className="text-text-secondary">
            Long <span className="text-text">{formatPercentage(longPercentage)}</span>
          </p>
        ) : (
          <p className="text-text-secondary">
            Short <span className="text-text">{formatPercentage(100 - longPercentage)}</span>
          </p>
        )}
        <div className="flex h-1 w-full gap-1 rounded-3xl bg-[#C46363]">
          <div
            className={cn('h-full rounded-3xl bg-[#539A67]')}
            style={{ width: `${longPercentage}%` }}
          />
        </div>
      </div>
    )

  return (
    <div className="flex w-full flex-col gap-2 text-end">
      <div className="flex items-center justify-between">
        <p>{formatPercentage(longPercentage, { decimals: 0 })}</p>
        <p>{formatPercentage(100 - longPercentage, { decimals: 0 })}</p>
      </div>
      <div className="flex h-0.5 w-full gap-1 rounded-3xl bg-[#C46363]">
        <div
          className={cn('h-full rounded-3xl bg-[#539A67]')}
          style={{ width: `${longPercentage}%` }}
        />
      </div>

      <p className="text-text-secondary">{longPercentage > 50 ? 'Long' : 'Short'}</p>
    </div>
  )
}

export default SentimentCell

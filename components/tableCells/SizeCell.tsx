'use client'

import React from 'react'
import { Skull } from 'lucide-react'

import { useCurrencyFormat, useIsDesktop } from '../../hooks'

import LiquidationBar from '../LiquidationBar'

import { cn } from '../../utils'
import { Trade, TradeStatus } from '../../types'

interface Props {
  data: Trade
}

const SizeCell = ({ data }: Props) => {
  const isDesktop = useIsDesktop()

  const { formatCurrency } = useCurrencyFormat()

  if (isDesktop)
    return (
      <div className="flex w-full flex-col items-start gap-0.5">
        <div className="flex items-center gap-x-1 divide-x divide-border">
          <p>{formatCurrency(data.size, { abbreviate: true })}</p>
          <p className="pl-1">{data.leverage.toFixed(1)}x</p>

          <div className={cn('h-px w-full bg-background-surface2', data.liquidation_price)} />
        </div>
        <LiquidationBar data={data} />
      </div>
    )

  return (
    <div className="flex w-full flex-col items-end gap-0.5">
      <div className="flex items-center gap-1">
        {data.status === TradeStatus.LIQUIDATED && <Skull size={8} className="stroke-[#E57070]" />}
        <p>{formatCurrency(data.size, { abbreviate: true })}</p>
      </div>

      {data.status === TradeStatus.LIQUIDATED ? (
        <div className="flex h-0.5 w-full gap-0.5 rounded-full bg-[#21263D] lg:h-1">
          <div style={{ width: `${20}%` }} className={cn('h-full rounded-full', 'bg-[#E57070]')} />
          <div style={{ width: `${20}%` }} className={cn('h-full rounded-full', 'bg-[#E57070]')} />
          <div style={{ width: `${20}%` }} className={cn('h-full rounded-full', 'bg-[#E57070]')} />
          <div style={{ width: `${20}%` }} className={cn('h-full rounded-full', 'bg-[#E57070]')} />
          <div style={{ width: `${20}%` }} className={cn('h-full rounded-full', 'bg-[#E57070]')} />
        </div>
      ) : (
        <LiquidationBar data={data} />
      )}

      <p className="pl-1">{data.leverage.toFixed(1)}x</p>
    </div>
  )
}

export default SizeCell

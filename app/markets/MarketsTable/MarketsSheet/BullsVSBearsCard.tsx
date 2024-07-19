import React from 'react'
import { formatAmount, formatPercentage } from '../../../../utils/format'
import { useCurrencyFormat } from '../../../../hooks'

type Props = {
  long: number
  short: number
  token?: number
}
const BullsVSBearsCard = ({ long, short }: Props) => {
  const { formatCurrency } = useCurrencyFormat()

  return (
    <div className="border-y border-border-secondary px-6 py-4 text-loss-dark">
      <div className="flex w-full items-center justify-between">
        <p className="whitespace-nowrap">
          Bulls <span className="text-text">{formatPercentage(long)}</span>
        </p>
        <p className="whitespace-nowrap">
          <span className="text-text">{formatPercentage(short)}</span> Bears
        </p>
      </div>

      <div className="mb-2 mt-1 flex h-2 w-full gap-1 rounded-3xl bg-[#C46363]">
        <div className="h-full rounded-3xl bg-[#539A67]" style={{ width: `${long}%` }} />
      </div>

      <div className="mb-1 flex w-full items-center justify-between">
        <p className="whitespace-nowrap">
          {formatCurrency(42312)} <span className="text-text">{formatAmount(10)} Orders</span>
        </p>
        <p className="whitespace-nowrap">
          <span className="text-text">{formatAmount(30)} Orders</span> {formatCurrency(42312)}
        </p>
      </div>
    </div>
  )
}

export default BullsVSBearsCard

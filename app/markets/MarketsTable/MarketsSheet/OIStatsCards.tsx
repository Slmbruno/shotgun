import React from 'react'

import { useCurrencyFormatter } from '../../../../hooks'

import { Image } from '../../../../components/ui'

import { cn } from '../../../../utils'
import { PROTOCOLS } from '../../../../constants/protocols'
import { formatAmount, formatPercentage } from '../../../../utils/format'
import { OIByTokensAndProtocols } from '../../hooks/useOpenInterestByTokensAndProtocols'

type Props = {
  data: OIByTokensAndProtocols
  className?: string
}

const OIStatsCards = ({ data, className }: Props) => {
  const { long_volume, long_orders, short_orders, short_volume, aggregate_by } = data

  const { formatCurrency } = useCurrencyFormatter()

  const longPercentage = (long_volume * 100) / (long_volume + short_volume)

  return (
    <div className={cn(className, 'px-6 py-3')}>
      <div className="flex w-full items-center justify-between text-xs lg:text-sm">
        <p className="whitespace-nowrap">
          <span className="text-text-secondary">BULLS </span>
          {formatPercentage(longPercentage)}
        </p>

        <div className="flex items-center gap-1.5">
          {aggregate_by === 'PROTOCOL' ? (
            <>
              <Image
                alt=""
                src={PROTOCOLS[data.protocol].image}
                className="size-4 rounded-full border border-border"
              />
              <p>{PROTOCOLS[data.protocol].name}</p>
              {/* <p className="text-text-secondary"> • {PROTOCOLS[data.protocol].chainName}</p> */}
            </>
          ) : (
            <>
              <Image
                src={data.token.image}
                alt=""
                className="size-4 rounded-full border border-border"
              />
              <p>{data.token.denom}</p>
            </>
          )}
        </div>

        <p className="whitespace-nowrap">
          {formatPercentage(100 - longPercentage)}{' '}
          <span className="text-text-secondary"> BEARS</span>
        </p>
      </div>

      <div className="mb-2 mt-1 flex h-1 w-full gap-1 rounded-3xl bg-[#C46363]">
        <div className="h-full rounded-3xl bg-[#539A67]" style={{ width: `${longPercentage}%` }} />
      </div>

      <div className="mb-1 flex w-full items-center justify-between text-xxs lg:text-sm">
        <div className="whitespace-nowrap">
          <p>{formatCurrency(long_volume, { decimalPlaces: 0 })}</p>
          <p className="text-xxs text-text-muted">
            ({formatAmount(long_orders, { decimals: 0 })} Orders)
          </p>
        </div>

        <p>{formatCurrency(long_volume + short_volume, { decimalPlaces: 0 })} </p>

        <div className="whitespace-nowrap text-end">
          <p>{formatCurrency(short_volume, { decimalPlaces: 0 })}</p>
          <p className="text-text-muted">({formatAmount(short_orders, { decimals: 0 })} Orders)</p>
        </div>
      </div>
    </div>
  )
}

export default OIStatsCards

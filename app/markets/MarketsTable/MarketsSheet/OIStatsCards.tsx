import React from 'react'

import { useCurrencyFormat } from '../../../../hooks'

import { Image } from '../../../../components/ui'

import { PROTOCOLS } from '../../../../constants/protocols'
import { formatAmount, formatPercentage } from '../../../../utils/format'
import { OIByTokensAndProtocols } from '../../hooks/useOpenInterestByTokensAndProtocols'

type Props = {
  data: OIByTokensAndProtocols
}

const OIStatsCards = ({ data }: Props) => {
  const { long_volume, long_orders, short_orders, short_volume, aggregate_by } = data

  const { formatCurrency } = useCurrencyFormat()

  const longPercentage = (long_volume * 100) / (long_volume + short_volume)

  return (
    <div className="px-6 py-3">
      <div className="flex w-full items-center justify-between">
        <p className="whitespace-nowrap">
          <span className="text-text-secondary">BULLS </span>
          {formatPercentage(longPercentage)}
        </p>

        <div className="flex items-center gap-1.5">
          {aggregate_by === 'PROTOCOL' ? (
            <>
              <Image
                src={PROTOCOLS[data.protocol].image}
                alt=""
                className="size-4 rounded-full border border-border"
              />
              <p>{PROTOCOLS[data.protocol].name}</p>
              <p className="text-text-secondary"> • {PROTOCOLS[data.protocol].chainName}</p>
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

      <div className="mb-1 flex w-full items-center justify-between">
        <p className="whitespace-nowrap">
          {formatCurrency(long_volume, { decimalPlaces: 0 })}{' '}
          <span className="text-text-muted">
            {formatAmount(long_orders, { decimals: 0 })} Orders
          </span>
        </p>

        <p>{formatCurrency(long_volume + short_volume, { decimalPlaces: 0 })} </p>

        <p className="whitespace-nowrap">
          <span className="text-text-muted">
            {formatAmount(short_orders, { decimals: 0 })} Orders{' '}
          </span>
          {formatCurrency(short_volume, { decimalPlaces: 0 })}
        </p>
      </div>
    </div>
  )
}

export default OIStatsCards

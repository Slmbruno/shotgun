import React from 'react'

import { useCurrencyFormat } from '../../../../hooks'

import { Image } from '../../../../components/ui'

import { PROTOCOLS } from '../../../../constants/markets'
import { formatAmount, formatPercentage } from '../../../../utils/format'
import { OIByTokenAndProtocols } from '../../hooks/useOpenInterestByTokenAndProtocols'

type Props = {
  data: OIByTokenAndProtocols
}

const OIStatsCards = ({ data }: Props) => {
  const { long_volume, long_orders, protocol, short_orders, short_volume } = data

  const { formatCurrency } = useCurrencyFormat()

  const protocolInfo = PROTOCOLS[protocol]
  const longPercentage = (long_volume * 100) / (long_volume + short_volume)

  return (
    <div className="px-6 py-3">
      <div className="flex w-full items-center justify-between">
        <p className="whitespace-nowrap">
          <span className="text-text-secondary">BULLS </span>
          {formatPercentage(longPercentage)}
        </p>

        <div className="flex items-center gap-1.5">
          <Image
            src={protocolInfo.image}
            alt=""
            className="size-4 rounded-full border border-border"
          />
          <p>{protocolInfo.name}</p>
          <p className="text-text-secondary"> • {protocolInfo.chainName}</p>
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

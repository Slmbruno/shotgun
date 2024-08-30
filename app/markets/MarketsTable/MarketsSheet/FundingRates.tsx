'use client'

import React, { useState } from 'react'

import { useCurrencyFormat } from '../../../../hooks'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../../components/ui/Select'
import FundingRateChart from '../../../funding-rate/FundingRateChart'
import { Image } from '../../../../components/ui'

import { Tier, tierLabelMap } from '../../../../types'

const FundingRates = () => {
  const [tier, setTier] = useState(Tier.TWO_MONTHS)

  const { formatCurrency } = useCurrencyFormat()

  return (
    <div className="p-4 text-loss-focus">
      <div className="mb-3 flex items-center justify-between p-2">
        <p className="text-text-secondary">Current Rates History (1h):</p>

        <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            {Object.values(Tier).map((entry) => (
              <SelectItem key={entry} value={entry}>
                {tierLabelMap[entry]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex w-56 flex-col gap-2 p-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src=""
              alt=""
              className="size-4 shrink-0 rounded-full border border-border-secondary"
            />
            <p>BTC</p>
          </div>

          <p>{formatCurrency(0.123)}</p>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src=""
              alt=""
              className="size-4 shrink-0 rounded-full border border-border-secondary"
            />
            <p>ETH</p>
          </div>

          <p>{formatCurrency(0.123)}</p>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image
              src=""
              alt=""
              className="size-4 shrink-0 rounded-full border border-border-secondary"
            />
            <p>UNI</p>
          </div>

          <p>{formatCurrency(0.123)}</p>
        </div>
      </div>

      <div className="mb-3 flex items-center justify-between p-2">
        <p className="text-text-secondary">Funding Rates History (USD):</p>

        <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            {Object.values(Tier).map((entry) => (
              <SelectItem key={entry} value={entry}>
                {tierLabelMap[entry]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {/* <FundingRateChart /> */}
    </div>
  )
}

export default FundingRates

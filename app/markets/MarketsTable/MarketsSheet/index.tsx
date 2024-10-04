'use client'

import React, { useMemo, useState } from 'react'

import { useAvgTraderStatsAggregatedQuery, useTradesQuery } from '../../../../hooks/queries'
import { useCurrencyFormatter, useIsDesktop } from '../../../../hooks'

import FundingRates from './FundingRates'
import OIStatsCards from './OIStatsCards'
import BullsVSBearsCard from './BullsVSBearsCard'
import TradersComparison from './TradersComparison'
import { Separator } from '../../../../components/ui'
import OrdersTable from '../../../orders/OrdersTable'
import TreeMapChart from '../../../../components/TreeMapChart'
import { Sheet, SheetContent } from '../../../../components/ui/Sheet'
import { Image, ImagesStack, TabButton } from '../../../../components/ui'

import { cn } from '../../../../utils'
import { PROTOCOLS } from '../../../../constants/protocols'
import { formatPercentage } from '../../../../utils/format'
import { MarketGlobalStats, SortDir } from '../../../../types'
import { useOpenInterestByTokensAndProtocols } from '../../hooks'

const tabs = [
  'Top Open Orders',
  'Treemap',
  'Bulls VS Bears',
  'Open Interest',
  'Funding Rate',
] as const
type Tab = (typeof tabs)[number]

interface Props {
  data: MarketGlobalStats
  isOpen: boolean
  onClose: () => void
}

const MarketsSheet = ({ data, isOpen, onClose }: Props) => {
  const [selectedTab, setSelectedTab] = useState<Tab>('Top Open Orders')

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  const { tokens, protocols } = useMemo(
    () => ({
      tokens:
        data.aggregate_by === 'TOKEN'
          ? [data.token.denom]
          : data.tokens.map((token) => token.denom),
      protocols: data.aggregate_by === 'PROTOCOL' ? [data.protocol] : data.protocols,
    }),
    [data]
  )

  const { data: oiByTokensAndProtocols } = useOpenInterestByTokensAndProtocols({
    tokens,
    protocols,
    aggregateBy: data.aggregate_by === 'PROTOCOL' ? 'TOKEN' : 'PROTOCOL',
  })

  const { data: tradesData } = useTradesQuery(
    tokens,
    protocols,
    true,
    'size',
    SortDir.DESC,
    isDesktop ? 10 : 5,
    0
  )

  const { data: traderComparisonData } = useAvgTraderStatsAggregatedQuery(
    tokens,
    protocols,
    data.aggregate_by
  )

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side={isDesktop ? 'right' : 'bottom'} className={isDesktop ? '' : 'h-[95%]'}>
        <div className="flex size-full flex-col">
          <div className="flex items-center gap-3 px-6 py-4">
            <Image
              alt=""
              src={
                data.aggregate_by === 'TOKEN'
                  ? data.token.image || ''
                  : PROTOCOLS[data.protocol].image
              }
              className="size-14 shrink-0 rounded-full border border-border-secondary"
            />
            <div className="text-lg">
              <p>
                {data.aggregate_by === 'TOKEN' ? data.token.denom : PROTOCOLS[data.protocol].name}
              </p>
              <ImagesStack
                className="mt-1"
                images={
                  data.aggregate_by === 'TOKEN'
                    ? data.protocols.map((entry) => PROTOCOLS[entry].image)
                    : data.tokens.map((token) => token.image)
                }
              />
            </div>
          </div>

          <div className="flex items-center gap-5 px-6 py-2 lg:py-4">
            <div>
              <p className="lg:text-lg">
                {formatCurrency(data.long_total_volume + data.short_total_volume, {
                  decimalPlaces: 0,
                })}
              </p>
              <p className="text-xs text-text-secondary lg:text-sm">Open Interest</p>
            </div>

            {data.aggregate_by === 'TOKEN' && (
              <>
                <Separator orientation="vertical" className="h-7" />

                <div>
                  <p
                    className={cn('lg:text-lg', {
                      'text-destructive-light': data.avg_funding_rate < 0,
                      'text-primary': data.avg_funding_rate > 0,
                    })}
                  >
                    {formatPercentage(data.avg_funding_rate, { decimals: 4 })}
                  </p>
                  <p className="text-xs text-text-secondary lg:text-sm">Average Funding Rate</p>
                </div>
              </>
            )}
          </div>

          <BullsVSBearsCard data={data} />

          <div className="scrollbar-hide flex shrink-0 gap-2 overflow-x-scroll px-4 py-3 lg:py-4">
            {tabs.map((tab) => (
              <TabButton key={tab} active={selectedTab === tab} onClick={() => setSelectedTab(tab)}>
                {tab}
              </TabButton>
            ))}
          </div>

          {selectedTab === 'Top Open Orders' ? (
            <OrdersTable withFilters={false} tokens={tokens} protocols={protocols} />
          ) : selectedTab === 'Treemap' ? (
            <div className="relative grid h-full">
              <TreeMapChart data={tradesData?.response} />
            </div>
          ) : selectedTab === 'Bulls VS Bears' ? (
            <TradersComparison data={traderComparisonData} />
          ) : selectedTab === 'Funding Rate' ? (
            <FundingRates
              aggregateBy={data.aggregate_by === 'PROTOCOL' ? 'TOKEN' : 'PROTOCOL'}
              protocols={protocols}
              tokens={tokens}
            />
          ) : (
            selectedTab === 'Open Interest' && (
              <div className="custom-scrollbar flex flex-col gap-2 overflow-y-auto">
                {oiByTokensAndProtocols?.map((entry, index) => (
                  <OIStatsCards
                    key={index}
                    data={entry}
                    className={index % 2 === 0 ? 'bg-[#22232F]' : ''}
                  />
                ))}
              </div>
            )
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default MarketsSheet

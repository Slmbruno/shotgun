'use client'

import React, { useMemo, useState } from 'react'

import { useTradesQuery } from '../../../../hooks/queries'

import FundingRates from './FundingRates'
import BullsVSBearsCard from './BullsVSBearsCard'
import TradersComparison from './TradersComparison'
import OrdersTable from '../../../orders/OrdersTable'
import { Separator } from '../../../../components/ui'
import TreeMapChart from '../../../../components/TreeMapChart'
import { Sheet, SheetContent } from '../../../../components/ui/Sheet'
import { Image, ImagesStack, TabButton } from '../../../../components/ui'

import { useCurrencyFormat } from '../../../../hooks'
import { MARKETS } from '../../../../constants/markets'
import { MarketGlobalStats, SortDir } from '../../../../types'

const tabs = [
  'Top Open Orders',
  'Treemap',
  'Bulls vs Bears',
  'Open Interest',
  'Funding Rate',
] as const
type Tab = (typeof tabs)[number]

interface Props {
  data: MarketGlobalStats
  onChange: () => void
}

const MarketsSheet = ({ data, onChange }: Props) => {
  const [open, setOpen] = useState(true)
  const [selectedTab, setSelectedTab] = useState<Tab>('Top Open Orders')

  const { pairs, protocols } = useMemo(() => {
    console.log(data)
    return {
      pairs:
        data.aggregate_by === 'TOKEN' ? [data.pair.denom] : data.pairs.map((pair) => pair.denom),
      protocols: data.aggregate_by === 'PROTOCOL' ? [data.protocol] : data.protocols,
    }
  }, [data])

  const { data: tradesData } = useTradesQuery(pairs, protocols, true, 'size', SortDir.DESC, 10, 0)

  const { formatCurrency } = useCurrencyFormat()

  return (
    <Sheet
      open={open}
      onOpenChange={() => {
        //TODO: fucks up the animation
        onChange()
        setOpen(!open)
      }}
    >
      <SheetContent>
        <div className="flex items-center gap-3 px-6 py-4">
          <Image
            alt=""
            src={
              data.aggregate_by === 'TOKEN' ? data.pair.image || '' : MARKETS[data.protocol].image
            }
            className="size-14 shrink-0 rounded-full border border-border-secondary"
          />
          <div className="text-lg">
            <p>{data.aggregate_by === 'TOKEN' ? data.pair.denom : MARKETS[data.protocol].name}</p>
            <ImagesStack
              className="mt-1"
              images={
                data.aggregate_by === 'TOKEN'
                  ? data.protocols.map((entry) => MARKETS[entry].image)
                  : data.pairs.map((pair) => pair.image)
              }
            />
          </div>
        </div>

        <div className="flex items-center gap-5 px-6 py-4 text-loss-hover">
          <div>
            <p className="text-lg">
              {formatCurrency(233214122)}
              <span className="text-xs text-text-secondary"> Orders</span>
            </p>

            <p className="text-text-secondary">Open Interest</p>
          </div>

          <Separator orientation="vertical" className="h-7" />

          <div>
            <p className="text-lg">
              {formatCurrency(233214122)}
              <span className="text-xs text-text-secondary"> Orders</span>
            </p>

            <p className="text-text-secondary">Average Funding Rate</p>
          </div>
        </div>

        <BullsVSBearsCard long={15} short={85} />

        <div className="flex gap-2 p-4">
          {tabs.map((tab) => (
            <TabButton key={tab} active={selectedTab === tab} onClick={() => setSelectedTab(tab)}>
              {tab}
            </TabButton>
          ))}
        </div>

        <div className="h-[688px] p-4">
          {selectedTab === 'Bulls vs Bears' ? (
            <TradersComparison
              aggregationType={data.aggregate_by}
              selectedTokens={pairs}
              selectedProtocols={protocols}
            />
          ) : selectedTab === 'Top Open Orders' ? (
            <OrdersTable isCompactTable pairs={pairs} protocols={protocols} />
          ) : selectedTab === 'Funding Rate' ? (
            <FundingRates />
          ) : selectedTab === 'Open Interest' ? (
            <>
              <BullsVSBearsCard long={15} short={85} />
              <BullsVSBearsCard long={15} short={85} />
              <BullsVSBearsCard long={15} short={85} />
              <BullsVSBearsCard long={15} short={85} />
            </>
          ) : (
            <TreeMapChart data={tradesData?.response} />
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default MarketsSheet

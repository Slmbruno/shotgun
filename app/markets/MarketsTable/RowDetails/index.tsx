import React, { useState } from 'react'

import { useTradesQuery } from '../../../../hooks/queries'

import TradersComparison from './TradersComparison'
import OrdersTable from '../../../orders/OrdersTable'
import { TabButton } from '../../../../components/ui'
import TreeMapChart from '../../../../components/TreeMapChart'

import { SortDir } from '../../../../types'
import { MarketKeys } from '../../../../constants/markets'
import FundingRateChart from './FundingRateChart'

const tabs = ['Long vs Short Traders', 'Funding Rate', 'Top Open Orders', 'Treemap'] as const
type Tab = (typeof tabs)[number]

interface Props {
  tokenView: boolean
  selectedTokens: string[]
  selectedProtocols: MarketKeys[]
}

const RowDetails = ({ selectedProtocols, selectedTokens, tokenView }: Props) => {
  const [selectedTab, setSelectedTab] = useState<Tab>('Long vs Short Traders')

  const { data } = useTradesQuery(
    selectedTokens,
    selectedProtocols,
    true,
    'size',
    SortDir.DESC,
    10,
    0
  )
  console.log(selectedProtocols)
  return (
    <div className="bg-[radial-gradient(260.2%_141.42%_at_0%_100%,_rgba(167,_170,_254,_0.05)_0%,_rgba(30,_24,_46,_0.02)_100%)]">
      <div className="flex justify-center gap-3 p-3">
        {tabs.map((tab) => (
          <TabButton key={tab} active={selectedTab === tab} onClick={() => setSelectedTab(tab)}>
            {tab}
          </TabButton>
        ))}
      </div>

      <div className="h-[688px]">
        {selectedTab === 'Long vs Short Traders' ? (
          <TradersComparison
            aggregationType={tokenView ? 'TOKEN' : 'PROTOCOL'}
            selectedTokens={selectedTokens}
            selectedProtocols={selectedProtocols}
          />
        ) : selectedTab === 'Top Open Orders' ? (
          <OrdersTable isCompactTable pairs={selectedTokens} protocols={selectedProtocols} />
        ) : selectedTab === 'Funding Rate' ? (
          <FundingRateChart />
        ) : (
          <TreeMapChart data={data?.response} />
        )}
      </div>
    </div>
  )
}

export default RowDetails

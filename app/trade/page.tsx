'use client'

import Head from 'next/head'
import StockChart from './StockChart'
import OrdersTable from '../orders/OrdersTable'

function Trade() {
  return (
    <div className="flex size-full">
      <Head>
        <title>Trade</title>
      </Head>

      <div className="flex h-full w-[70%] flex-col px-8 py-5">
        <div>
          <p>Watchlist</p>
        </div>

        <StockChart />

        <OrdersTable />
      </div>

      <div className="flex h-full w-[30%] flex-col border-l border-border-background"></div>
    </div>
  )
}

export default Trade

'use client'

import Head from 'next/head'

import TradesTable from './TradesTable'

function Orders() {
  return (
    <div className="flex h-full flex-col">
      <Head>
        <title>Orders</title>
      </Head>

      <TradesTable />
    </div>
  )
}

export default Orders

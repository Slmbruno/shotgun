'use client'

import Head from 'next/head'

import OrdersTable from './OrdersTable'

function Orders() {
  return (
    <div className="flex h-full flex-col">
      <Head>
        <title>Orders</title>
      </Head>

      <OrdersTable />
    </div>
  )
}

export default Orders

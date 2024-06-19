'use client'

import Head from 'next/head'
import MarketsTable from './MarketsTable'

function Market() {
  return (
    <div className="flex h-full flex-col">
      <Head>
        <title>Market</title>
      </Head>

      <MarketsTable />
    </div>
  )
}

export default Market

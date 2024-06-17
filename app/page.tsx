'use client'

import Head from 'next/head'

import { HEADER_HEIGHT } from '../constants'

function TradersExplorer() {
  return (
    <div className="relative" style={{ height: `calc(100vh - ${HEADER_HEIGHT}px)` }}>
      <Head>
        <title>Traders</title>
      </Head>
    </div>
  )
}

export default TradersExplorer

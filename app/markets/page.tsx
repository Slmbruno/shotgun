import Head from 'next/head'

import MarketsTable from './MarketsTable'

function Markets() {
  return (
    <div className="flex h-full flex-col">
      <Head>
        <title>Markets</title>
      </Head>

      <MarketsTable />
    </div>
  )
}

export default Markets

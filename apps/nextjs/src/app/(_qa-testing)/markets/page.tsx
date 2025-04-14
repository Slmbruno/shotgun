import Head from "next/head"

import { MarketsTable } from "./_components"

function Markets() {
  return (
    <div className="max-w-container mx-auto flex size-full flex-col p-6">
      <Head>
        <title>Markets</title>
      </Head>

      <MarketsTable />
    </div>
  )
}

export default Markets

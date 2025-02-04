import Head from "next/head"

import { MarketsTable } from "./_components"

function Markets() {
  return (
    <div className="mx-auto flex size-full max-w-container flex-col p-6">
      <Head>
        <title>Markets</title>
      </Head>

      <MarketsTable />
    </div>
  )
}

export default Markets

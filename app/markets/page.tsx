import Head from "next/head"

import { MarketsTable } from "./components"

function Markets() {
  return (
    <div className="mx-auto flex size-full flex-col p-6" style={{ maxWidth: 1330 }}>
      <Head>
        <title>Markets</title>
      </Head>

      <MarketsTable />
    </div>
  )
}

export default Markets

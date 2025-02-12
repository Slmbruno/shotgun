import Head from "next/head"

import Dashboard from "./_components/Dashboard"

export const metadata = {
  title: "Perps",
}

const Perps = () => {
  return (
    <div className="flex size-full flex-col">
      <Head>
        <title>Perps Traders</title>
      </Head>

      <Dashboard />
    </div>
  )
}

export default Perps

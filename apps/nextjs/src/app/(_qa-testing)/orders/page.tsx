import Head from "next/head"

import OrdersTable from "./_components/OrdersTable"

function Orders() {
  return (
    <div className="mx-auto flex size-full max-w-container flex-col lg:p-6">
      <Head>
        <title>Orders</title>
      </Head>

      <OrdersTable />
    </div>
  )
}

export default Orders

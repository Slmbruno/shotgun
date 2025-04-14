import Head from "next/head"

import OrdersTable from "./_components/OrdersTable"

function Orders() {
  return (
    <div className="max-w-container mx-auto flex size-full flex-col lg:p-6">
      <Head>
        <title>Orders</title>
      </Head>

      <OrdersTable />
    </div>
  )
}

export default Orders

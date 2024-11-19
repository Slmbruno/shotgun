import Head from "next/head"

import OrdersTable from "./components/OrdersTable"

function Orders() {
  return (
    <div className="mx-auto flex size-full flex-col p-6" style={{ maxWidth: 1330 }}>
      <Head>
        <title>Orders</title>
      </Head>

      <OrdersTable />
    </div>
  )
}

export default Orders

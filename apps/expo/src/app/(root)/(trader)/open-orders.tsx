import React from "react"
import { SafeAreaView } from "react-native-safe-area-context"

import OpenOrdersTable from "~/Traders/components/OpenOrdersTable"

const OpenOrdersPage = () => {
  return (
    <SafeAreaView className="h-full bg-background px-3">
      <OpenOrdersTable address={"0x48202a51c0d5d81b3ebed55016408a0e0a0afaae"} />
    </SafeAreaView>
  )
}

export default OpenOrdersPage

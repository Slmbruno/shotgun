import React from "react"
import { View } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"

import OpenOrdersTable from "~/Traders/components/OpenOrdersTable"

const OpenOrdersPage = () => {
  const headerHeight = useHeaderHeight()

  return (
    <View style={{ marginTop: headerHeight }} className="h-full bg-background p-3">
      <OpenOrdersTable address={"0x48202a51c0d5d81b3ebed55016408a0e0a0afaae"} />
    </View>
  )
}

export default OpenOrdersPage

import React from "react"
import { View } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"

import TraderActivityTable from "~/Traders/Spots/TraderActivityTable"

const TraderActivityPage = () => {
  const headerHeight = useHeaderHeight()

  return (
    <View style={{ marginTop: headerHeight }} className="h-full bg-background p-3">
      <TraderActivityTable />
    </View>
  )
}

export default TraderActivityPage

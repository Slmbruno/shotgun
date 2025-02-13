import React from "react"
import { View } from "react-native"
import { useHeaderHeight } from "@react-navigation/elements"

import TokenPerformanceTable from "~/Traders/Spots/TokenPerformanceTable"

const TokenPerformancePage = () => {
  const headerHeight = useHeaderHeight()

  return (
    <View style={{ marginTop: headerHeight }} className="h-full bg-background p-3">
      <TokenPerformanceTable address={"2nvpAx1uxnuiGvNRKkDqYa6N8NVwwi8hFgaFbcvttoYs"} />
    </View>
  )
}

export default TokenPerformancePage

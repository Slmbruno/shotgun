import React from "react"
import { SafeAreaView } from "react-native-safe-area-context"

import HistoryTable from "~/Traders/components/HistoryTable"

const HistoryPage = () => {
  return (
    <SafeAreaView className="h-full bg-background px-3">
      <HistoryTable address={"0x48202a51c0d5d81b3ebed55016408a0e0a0afaae"} />
    </SafeAreaView>
  )
}

export default HistoryPage

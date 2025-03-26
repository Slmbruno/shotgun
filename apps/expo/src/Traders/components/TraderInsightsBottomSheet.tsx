import React, { useCallback, useRef } from "react"
import { TouchableOpacity, View } from "react-native"
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet"

import { Text } from "~/components/ui/text"

import { Sparkles } from "~/lib/icons/Sparkles"
import TraderInsights from "./TraderInsights"

const TraderInsightsBottomSheet = () => {
  const sheetRef = useRef<BottomSheetModal>(null)
  const handlePresentModalPress = () => {
    sheetRef.current?.present()
  }

  const handleSheetChanges = useCallback((index: number) => {
    console.log("handleSheetChanges", index)
  }, [])

  return (
    <>
      <TouchableOpacity onPress={() => handlePresentModalPress()} className="p-4">
        <Sparkles size={16} className="stroke-white" />
      </TouchableOpacity>

      <BottomSheetModal
        ref={sheetRef}
        snapPoints={["90%"]}
        enableDynamicSizing={false}
        onChange={handleSheetChanges}
      >
        <BottomSheetView className="flex-1 bg-background">
          <View className="flex-row items-center gap-2 p-4">
            <Sparkles size={16} className="stroke-white" />
            <Text className="text-lg font-bold">Insights</Text>
          </View>
          <TraderInsights />
        </BottomSheetView>
      </BottomSheetModal>
    </>
  )
}

export default TraderInsightsBottomSheet

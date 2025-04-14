import React, { useCallback, useRef } from "react"
import { Text, TouchableOpacity } from "react-native"
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet"

import { statsKeysLabelMap, TierStatsKeys } from "@shotgun/types"
import { cn } from "@shotgun/utils"

import { PerpsSortType, sortByArray } from "~/app/(traders)/perps/(tabs)"
import { ArrowUpDown } from "~/lib/icons/ArrowUpDown"
import { Check } from "~/lib/icons/Check"

type Props = {
  sortBy: PerpsSortType
  onPress: (sortBy: PerpsSortType) => void
}

const SortBottomSheet = ({ sortBy, onPress }: Props) => {
  const sheetRef = useRef<BottomSheetModal>(null)

  const handleSheetChanges = useCallback((index: number) => {
    console.log("handleSheetChanges", index)
  }, [])

  return (
    <>
      <TouchableOpacity onPress={() => sheetRef.current?.present()} className="p-4">
        <ArrowUpDown size={16} className="stroke-white" />
      </TouchableOpacity>

      <BottomSheetModal
        ref={sheetRef}
        snapPoints={["90%"]}
        enableDynamicSizing={false}
        onChange={handleSheetChanges}
      >
        <BottomSheetView className="bg-background flex-1 p-4">
          {sortByArray.map((entry) => (
            <TouchableOpacity
              key={entry}
              onPress={() => onPress(entry)}
              className={cn(
                "relative w-full cursor-pointer flex-row items-center rounded-lg py-1.5 pr-8 pl-2 text-xs outline-hidden select-none focus:text-white data-disabled:pointer-events-none data-disabled:opacity-50 lg:text-sm"
              )}
            >
              <Text className="text-white">
                Highest {statsKeysLabelMap[entry as TierStatsKeys]}
              </Text>
              <Text className="absolute right-2 flex size-3.5 items-center justify-center">
                {sortBy === entry && <Check className="stroke-primary size-4" />}
              </Text>
            </TouchableOpacity>
          ))}
        </BottomSheetView>
      </BottomSheetModal>
    </>
  )
}

export default SortBottomSheet

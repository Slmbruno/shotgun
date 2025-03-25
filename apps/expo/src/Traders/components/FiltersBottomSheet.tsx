import React, { useCallback, useRef } from "react"
import { TouchableOpacity } from "react-native"
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet"

import { usePerpsStore } from "@shotgun/zustand"

import { Filter } from "~/lib/icons/Filter"
import FiltersMenu from "./FiltersMenu"

const FiltersBottomSheet = () => {
  const filters = usePerpsStore((s) => s.filters)
  const { setFilters, resetPagination } = usePerpsStore((s) => s.actions)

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
        <Filter size={16} className="stroke-white" />
      </TouchableOpacity>

      <BottomSheetModal
        ref={sheetRef}
        snapPoints={["90%"]}
        enableDynamicSizing={false}
        onChange={handleSheetChanges}
      >
        <BottomSheetView className="flex-1 bg-background p-4">
          <FiltersMenu
            filters={filters}
            resetPagination={resetPagination}
            setFilters={setFilters}
          />
        </BottomSheetView>
      </BottomSheetModal>
    </>
  )
}

export default FiltersBottomSheet

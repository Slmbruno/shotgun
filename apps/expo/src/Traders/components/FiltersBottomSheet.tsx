import React, { useCallback, useRef } from "react"
import { TouchableOpacity } from "react-native"
import { BottomSheetModal, BottomSheetView } from "@gorhom/bottom-sheet"
import { Filter as FilterIcon } from "lucide-react"

import { Filter } from "@shotgun/types/filters"
import { PerpsFilterKey } from "@shotgun/types/perps"
import { SpotFilterKey } from "@shotgun/types/spot"
import { usePerpsStore } from "@shotgun/zustand"

import FiltersMenu from "./FiltersMenu"

const FiltersBottomSheet = () => {
  const filters = usePerpsStore((s) => s.filters)
  const { resetPagination, setFilter } = usePerpsStore((s) => s.actions)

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
        <FilterIcon size={16} className="stroke-white" />
      </TouchableOpacity>

      <BottomSheetModal
        ref={sheetRef}
        snapPoints={["90%"]}
        enableDynamicSizing={false}
        onChange={handleSheetChanges}
      >
        <BottomSheetView className="bg-background flex-1 p-4">
          <FiltersMenu
            filters={filters}
            resetPagination={resetPagination}
            setFilter={
              setFilter as (
                filter: PerpsFilterKey | SpotFilterKey,
                key: keyof Filter<PerpsFilterKey | SpotFilterKey>,
                value: boolean | number | string
              ) => void
            }
          />
        </BottomSheetView>
      </BottomSheetModal>
    </>
  )
}

export default FiltersBottomSheet

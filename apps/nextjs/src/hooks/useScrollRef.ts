import { useContext } from "react"

import { PerpsTableScrollRefContext } from "~/app/(traders)/perps/_components/PerpsTable"
import { SpotTableScrollRefContext } from "~/app/(traders)/spot/_components/SpotTable"

type TableType = "perps" | "spot"

export const useScrollRef = (tableType: TableType) => {
  const perpsScrollRef = useContext(PerpsTableScrollRefContext)
  const spotScrollRef = useContext(SpotTableScrollRefContext)

  const scrollRef = tableType === "perps" ? perpsScrollRef : spotScrollRef

  return scrollRef
}

import { create } from "zustand"
import { devtools } from "zustand/middleware"

type FilterTab = "Market" | "Limit"

interface BuySellFormState {
  filterTab: FilterTab
  limitMktCap: string
  limitRefSupply: number | null

  actions: {
    setFilterTab: (tab: FilterTab) => void
    setLimitMktCap: (value: string) => void
    setLimitRefSupply: (value: number | null) => void
  }
}

// TODO: consider switching to jotai as this stores only a global state and there is no need for a machine (with actions) to manage the state
const useBuySellFormStore = create<BuySellFormState>()(
  devtools((set) => ({
    filterTab: "Market",
    limitMktCap: "0",
    limitRefSupply: null,

    actions: {
      setFilterTab: (tab) => set({ filterTab: tab }),
      setLimitMktCap: (value) => set({ limitMktCap: value }),
      setLimitRefSupply: (value) => set({ limitRefSupply: value }),
    },
  }))
)

export default useBuySellFormStore

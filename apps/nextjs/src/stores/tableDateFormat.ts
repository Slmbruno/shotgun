import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { getTimeDifference } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"

type TablesStoreActions = {
  toggleFormat: (tableId: string) => void
  formatDate: (timestamp: number, tableId: string) => string
}

type TablesStoreState = {
  tableFormats: Record<string, boolean>
  actions: TablesStoreActions
}

export const useTablesStore = create<TablesStoreState>()(
  devtools(
    persist(
      immer((set, get) => ({
        tableFormats: {
          "orders-table": true,
          "open-orders-table": true,
          "spot-history-table": true,
          "trader-activity-table": true,
          "trade-actions-table": true,
          "all-trades-table-amount": true,
          "all-trades-table-price": true,
          "trades-panel-price": true,
          "trades-panel-amount": true,
          "trader-activity-table-amount": true,
          "funding-history-table": true,
          "recent-fills-table": true,
          "limit-orders-table": true,
          "live-trades-table-amount": true,
          "live-trades-table-price": true,
        },
        actions: {
          toggleFormat: (tableId: string) =>
            set((state) => ({
              tableFormats: {
                ...state.tableFormats,
                [tableId]: !state.tableFormats[tableId],
              },
            })),
          formatDate: (timestamp: number, tableId: string) => {
            const dateFormat = useAccountStore.getState().dateFormat
            const isTimeDifference = get().tableFormats[tableId] ?? true

            if (isTimeDifference) {
              return getTimeDifference(timestamp) /* + " ago" */
            }

            const date = new Date(timestamp * 1000)

            const month = date.toLocaleDateString(dateFormat, { month: "short" })
            const day = date.getDate()
            const year = date.getFullYear()
            const hours = date.getHours().toString().padStart(2, "0")
            const minutes = date.getMinutes().toString().padStart(2, "0")
            const seconds = date.getSeconds().toString().padStart(2, "0")

            return `${month}.${day},${year}@${hours}:${minutes}:${seconds}`
          },
        },
      })),
      {
        name: "persist: tables-store",
        partialize: (state) =>
          Object.fromEntries(Object.entries(state).filter(([key]) => !["actions"].includes(key))),
      }
    ),
    {
      name: "Tables Store",
      enabled: env.NODE_ENV === "development",
      trace: true,
    }
  )
)

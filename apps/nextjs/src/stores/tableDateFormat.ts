import { create } from "zustand"

import { getTimeDifference } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

type TableDateFormatActions = {
  toggleFormat: (tableId: string) => void
  formatDate: (timestamp: number, tableId: string) => string
}

type TableDateFormatState = {
  tableFormats: Record<string, boolean>
  actions: TableDateFormatActions
}

export const useTableDateFormat = create<TableDateFormatState>((set, get) => ({
  tableFormats: {
    "orders-table": true,
    "open-orders-table": true,
    "spot-history-table": true,
    "trader-activity-table": true,
    "trade-actions-table": true,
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
        return getTimeDifference(timestamp) + " ago"
      }

      return new Date(timestamp * 1000).toLocaleDateString(dateFormat, {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      })
    },
  },
}))

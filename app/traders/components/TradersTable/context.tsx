import React, { createContext, RefObject, useContext } from "react"

const TableContainerContext = createContext<RefObject<HTMLDivElement> | null>(null)

export const useTableContainer = () => {
  const context = useContext(TableContainerContext)

  if (!context) {
    throw new Error("useTableContainer must be used within a TableContainerProvider")
  }
  return context
}

export const TableContainerProvider = ({ children, tableContainerRef }: any) => {
  return (
    <TableContainerContext.Provider value={tableContainerRef}>
      {children}
    </TableContainerContext.Provider>
  )
}

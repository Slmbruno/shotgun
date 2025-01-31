import React, { createContext, RefObject, useContext } from "react"

import { Table } from "~/components/ui/Table"

const TableContainerContext = createContext<RefObject<HTMLDivElement> | null>(null)

export const useTableContainer = () => {
  const context = useContext(TableContainerContext)

  if (!context) {
    throw new Error("useTableContainer must be used within a TableContainerProvider")
  }
  return context
}

export const TableContainerProvider = ({
  children,
  tableContainerRef,
}: {
  children: React.ReactNode
  tableContainerRef: React.RefObject<HTMLDivElement>
}) => {
  return (
    <TableContainerContext.Provider value={tableContainerRef}>
      <Table>{children}</Table>
    </TableContainerContext.Provider>
  )
}

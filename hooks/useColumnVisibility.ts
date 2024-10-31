"use client"

import { useEffect, useState } from "react"
import { VisibilityState } from "@tanstack/react-table"

const useColumnVisibility = (getColumnVisibility: () => VisibilityState) => {
  const [columnVisibility, setColumnVisibility] = useState(getColumnVisibility)

  useEffect(() => {
    setColumnVisibility(getColumnVisibility)
  }, [getColumnVisibility])

  return { columnVisibility, setColumnVisibility }
}

export default useColumnVisibility

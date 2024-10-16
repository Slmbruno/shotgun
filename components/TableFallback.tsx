import React from "react"

interface Props {
  colSpan: number
}

const TableFallback = ({ colSpan }: Props) => {
  return (
    <tr className="grid h-full place-content-center">
      <td colSpan={colSpan} className="text-base text-text-muted">
        No results found.
      </td>
    </tr>
  )
}

export default TableFallback

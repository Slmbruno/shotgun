import React from 'react'

interface Props {
  colSpan: number
}

const TableFallback = ({ colSpan }: Props) => {
  return (
    <tr className="flex h-full min-h-0 w-full flex-1">
      <td colSpan={colSpan} className="flex flex-1 items-center justify-center text-text-muted">
        No results found.
      </td>
    </tr>
  )
}

export default TableFallback

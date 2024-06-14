import React from 'react'

interface Props {
  colSpan: number
}

const TableFallback = ({ colSpan }: Props) => {
  return (
    <tr className="flex w-full">
      <td colSpan={colSpan} className="flex flex-1 items-center justify-center text-text-muted">
        No results found.
      </td>
    </tr>
  )
}

export default TableFallback

import React from 'react'
import { SetValues } from 'nuqs'
import { ChevronLeft, ChevronRight } from 'react-feather'

import { Skeleton } from './ui'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/Select'
import { cn } from '../utils'

type Props = {
  pageSize: number
  total?: number
  page: number
  hasData: boolean
  isLoading: boolean
  setParams: SetValues<any>
  showTotal?: boolean
}

const TableFooter = ({
  total,
  pageSize,
  page,
  hasData,
  isLoading,
  showTotal = true,
  setParams,
}: Props) => {
  return (
    <div
      className={cn(
        'flex items-center border-x border-b border-border-background px-4 py-2',
        showTotal ? 'justify-between' : 'justify-end'
      )}
    >
      {showTotal && <p className="text-text-secondary">{total} Traders found.</p>}

      <div className="flex items-center gap-2">
        <p className="mr-4 text-xs text-text-secondary">Results Per Page</p>

        <Select
          defaultValue={String(pageSize)}
          onValueChange={(val) => setParams({ pageSize: Number(val) })}
        >
          <SelectTrigger size="sm" className="w-[70px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {['20', '50', '100'].map((entry) => (
              <SelectItem key={entry} value={entry}>
                {entry}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="h-full w-px bg-border" />

        <button
          onClick={() => setParams({ page: page - 1 })}
          disabled={page + 1 === 1 || !hasData}
          className="p-[6px] text-text-secondary hover:bg-hover disabled:pointer-events-none disabled:text-text-muted"
        >
          <ChevronLeft size={20} />
        </button>

        {isLoading ? (
          <div className="flex gap-2">
            <Skeleton className="h-[14px] w-2" /> / <Skeleton className="h-[14px] w-2" />
          </div>
        ) : (
          <>
            <p className="text-xs">{page + 1}</p>
            <p className="text-xs text-text-secondary">/ {Math.ceil((total || 0) / pageSize)}</p>
          </>
        )}

        <button
          onClick={() => setParams({ page: page + 1 })}
          disabled={!hasData || page + 1 === Math.ceil(Number(total) / pageSize)}
          className="p-[6px] text-text-secondary hover:bg-hover disabled:pointer-events-none disabled:text-text-muted"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  )
}

export default TableFooter

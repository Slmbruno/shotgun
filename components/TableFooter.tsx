import React from 'react'
import { SetValues } from 'nuqs'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { useIsDesktop } from '../hooks'

import { Skeleton } from './ui'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/Select'

import { cn } from '../utils'
import { formatAmount } from '../utils/format'

type Props = {
  pageSize: number
  showPageSize?: boolean
  total?: number
  page: number
  hasData: boolean
  isLoading: boolean
  setParams: SetValues<any>
  showTotal?: boolean
  label?: string
}

const TableFooter = ({
  total,
  pageSize,
  page,
  hasData,
  label = 'Traders found',
  isLoading,
  showTotal = true,
  showPageSize = true,
  setParams,
}: Props) => {
  const isDesktop = useIsDesktop()

  return (
    <div
      className={cn(
        'flex items-center whitespace-nowrap border-t border-border-secondary py-1 pl-3 text-xs lg:px-4 lg:py-2',
        showTotal ? 'justify-between' : 'justify-end'
      )}
    >
      {showTotal && (
        <p>
          {formatAmount(total, { decimals: 0 })} {label}
        </p>
      )}

      <div className="flex items-center gap-2">
        {showPageSize && (
          <>
            {isDesktop && <p className="mr-4 text-text-secondary">Results Per Page</p>}

            <Select
              disabled={!hasData || total === 0}
              defaultValue={String(pageSize)}
              onValueChange={(val) => setParams({ pageSize: Number(val) })}
            >
              <SelectTrigger size="sm" className="lg:w-[70px]">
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
          </>
        )}

        <button
          onClick={() => setParams({ page: page - 1 })}
          disabled={page + 1 === 1 || !hasData || total === 0}
          className="p-[6px] text-text-secondary hover:bg-hover disabled:pointer-events-none disabled:text-text-muted"
        >
          <ChevronLeft size={20} />
        </button>

        {isLoading ? (
          <div className="flex gap-2">
            <Skeleton className="h-[14px] w-2" />/<Skeleton className="h-[14px] w-2" />
          </div>
        ) : (
          <p>
            {total === 0 ? 0 : page + 1}
            <span className="text-text-secondary">/{Math.ceil((total || 0) / pageSize)}</span>
          </p>
        )}

        <button
          onClick={() => setParams({ page: page + 1 })}
          disabled={!hasData || page + 1 === Math.ceil(Number(total) / pageSize) || total === 0}
          className="p-[6px] text-text-secondary hover:bg-hover disabled:pointer-events-none disabled:text-text-muted"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  )
}

export default TableFooter

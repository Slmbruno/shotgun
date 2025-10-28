"use client"

import * as React from "react"
import { flexRender, Header } from "@tanstack/react-table"
import { SetValues } from "nuqs"

import { SortDir } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

import { TableChevronIcon } from "../icons"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./Pagination"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select"
import Separator from "./Separator"
import Skeleton from "./Skeleton"

const TableWrapper = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "bg-card flex size-full min-h-0 flex-1 flex-col items-center justify-center overflow-auto rounded-md border",
        className
      )}
      {...props}
    />
  )
)
TableWrapper.displayName = "TableWrapper"

const Table = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { hasFooter?: boolean }
>(({ hasFooter = false, className, ...props }, ref) => (
  <div
    ref={ref}
    style={{ gridTemplateColumns: "1fr" }}
    className={cn(
      "grid-template-columns:1fr grid size-full min-w-0 grid-rows-[auto_minmax(0,1fr)] overflow-x-auto overflow-y-hidden",
      hasFooter ? "border-b-0" : "",
      className
    )}
    {...props}
  />
))
Table.displayName = "Table"

const TableHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "text-xxs sticky z-20 flex h-8 max-h-8 min-h-8 w-full min-w-[980px] flex-grow items-center border-b whitespace-nowrap sm:h-12 sm:max-h-12 sm:min-h-12 sm:min-w-[1164px] lg:text-sm",
        className
      )}
      {...props}
    />
  )
)
TableHeader.displayName = "TableHeader"

const TableHeaderRow = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex w-full", className)} {...props} />
  )
)
TableHeaderRow.displayName = "TableHeaderRow"

type TableHeadProps<T> = {
  header: Header<T, unknown>
  sortBy?: string | null
  sortDir?: SortDir
  onSortClick?: () => void
} & React.HTMLAttributes<HTMLDivElement>

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const TableHead = React.forwardRef<HTMLDivElement, TableHeadProps<any>>(
  ({ className, sortBy, sortDir, header, onSortClick, ...props }, ref) => {
    const isSortable = header.column.getCanSort()
    const isBeingSorted = isSortable && sortBy === header.id

    return (
      <div
        ref={ref}
        onClick={isSortable ? onSortClick : undefined}
        className={cn(
          "group flex shrink-0 items-center gap-1 truncate px-2 py-1.5 text-sm font-normal lg:px-4 lg:py-3 [&:has([role=checkbox])]:pr-0",
          isBeingSorted ? "text-foreground font-semibold" : "text-foreground-tertiary",
          isSortable ? "hover:text-foreground cursor-pointer" : "cursor-default",
          className
        )}
        {...props}
      >
        {header.isPlaceholder ? null : (
          <>
            {flexRender(header.column.columnDef.header, header.getContext())}

            {!isSortable ? null : isBeingSorted ? (
              <button
                disabled={!isSortable}
                className={cn("shrink-0 space-y-0.5 disabled:cursor-default")}
              >
                <TableChevronIcon
                  className={cn("fill-foreground transition-transform duration-150", {
                    "translate-y-1.5 rotate-180": sortDir === SortDir.ASC,
                    "translate-y-0 rotate-360": sortDir === SortDir.DESC,
                  })}
                />

                <TableChevronIcon
                  className={cn(
                    "fill-primary shrink-0 rotate-180 transition-transform duration-150",
                    {
                      "-translate-y-1.5 rotate-360": sortDir === SortDir.ASC,
                      "translate-y-0 rotate-180": sortDir === SortDir.DESC,
                    }
                  )}
                />
              </button>
            ) : (
              <button
                onClick={onSortClick}
                disabled={!isSortable}
                className={cn(
                  "invisible shrink-0 space-y-0.5 group-hover:visible disabled:opacity-50"
                )}
              >
                <TableChevronIcon className="fill-foreground-tertiary shrink-0" />
                <TableChevronIcon className="fill-foreground-tertiary shrink-0 rotate-180" />
              </button>
            )}
          </>
        )}
      </div>
    )
  }
)
TableHead.displayName = "TableHead"

const TableBodyWrapper = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex size-full flex-1", className)} {...props} />
  )
)
TableBodyWrapper.displayName = "TableBodyWrapper"

const TableBody = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex w-full min-w-[980px] flex-1 overflow-auto text-xs sm:min-w-[1164px] lg:text-sm",
        className
      )}
      {...props}
    />
  )
)
TableBody.displayName = "TableBody"

const TableBodyContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("relative size-full", className)} {...props} />
  )
)
TableBodyContent.displayName = "TableBodyContent"

type Props = {
  pageSize: number
  showPageSize?: boolean
  total?: number
  page: number
  hasData: boolean
  isLoading: boolean
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setParams: SetValues<any>
  showTotal?: boolean
  label?: string
  classname?: string
  resetPagination?: () => void
  pageCap?: number
}

// TODO: review
const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement> & Props
>(
  (
    {
      className,
      total,
      pageSize,
      page,
      hasData,
      label = "Results",
      isLoading,
      showTotal = true,
      showPageSize = true,
      resetPagination,
      setParams,
      pageCap = 3,
      ...props
    },
    ref
  ) => {
    const sizes = ["20", "50", "100"]
    const pageSizes = sizes.includes(pageSize.toString()) ? sizes : [pageSize.toString(), ...sizes]

    const pageNumberIs0 = !hasData || total === 0

    const totalPages = Math.ceil((total ?? 0) / pageSize)
    const startPage = Math.max(0, Math.min(page - 1, totalPages - pageCap))
    const pages = Array.from({ length: pageCap }, (_, i) => startPage + i)

    return (
      <div
        ref={ref}
        className={cn(
          "bg-card flex w-full items-center border-t px-2 py-1 text-xs whitespace-nowrap lg:px-4",
          showTotal ? "justify-between" : "justify-end",
          className
        )}
        {...props}
      >
        {showTotal && (
          <p className="text-foreground-tertiary">
            {formatAmount(total)} {label}
          </p>
        )}

        <div className="flex items-center">
          {showPageSize && (
            <>
              <Select
                disabled={pageNumberIs0}
                defaultValue={String(pageSize)}
                onValueChange={async (val) => {
                  resetPagination?.()
                  await setParams({ page: 0, pageSize: Number(val) })
                }}
              >
                <SelectTrigger size="sm" className="border-none! lg:w-[54px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageSizes.map((entry) => (
                    <SelectItem key={entry} value={entry}>
                      {entry}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Separator orientation="vertical" className="mx-2 h-5 lg:mx-6" />
            </>
          )}

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    void setParams({ page: page - 1 })
                  }}
                  className={cn("cursor-pointer", {
                    "pointer-events-none opacity-50": page + 1 === 1 || pageNumberIs0,
                    "pointer-events-none": isLoading,
                  })}
                />
              </PaginationItem>

              {isLoading ? (
                <>
                  {page > 1 && (
                    <PaginationItem>
                      <PaginationEllipsis />
                    </PaginationItem>
                  )}

                  {Array.from({ length: pageCap }, (_, i) => (
                    <PaginationItem key={i}>
                      <PaginationLink href="#" className="pointer-events-none">
                        <div className="flex size-9 items-center justify-center">
                          <Skeleton className="size-7" />
                        </div>
                      </PaginationLink>
                    </PaginationItem>
                  ))}

                  {page < totalPages - pageCap && (
                    <PaginationItem>
                      <PaginationEllipsis />
                    </PaginationItem>
                  )}
                </>
              ) : totalPages <= pageCap ? (
                Array.from({ length: totalPages }, (_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        void setParams({ page: i })
                      }}
                      isActive={page === i}
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))
              ) : (
                <>
                  {page > 1 && (
                    <PaginationItem className="hidden lg:block">
                      <PaginationEllipsis />
                    </PaginationItem>
                  )}

                  {pages.map((pageNum) => (
                    <PaginationItem key={pageNum}>
                      <PaginationLink
                        href="#"
                        onClick={(e) => {
                          e.preventDefault()
                          void setParams({ page: pageNum })
                        }}
                        isActive={page === pageNum}
                      >
                        {pageNum + 1}
                      </PaginationLink>
                    </PaginationItem>
                  ))}

                  {page < totalPages - pageCap && (
                    <PaginationItem className="hidden lg:block">
                      <PaginationEllipsis />
                    </PaginationItem>
                  )}
                </>
              )}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    void setParams({ page: page + 1 })
                  }}
                  className={cn("cursor-pointer", {
                    "pointer-events-none": isLoading,
                    "pointer-events-none opacity-50":
                      pageNumberIs0 || page + 1 === Math.ceil(Number(total) / pageSize),
                  })}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    )
  }
)
TableFooter.displayName = "TableFooter"

const TableBodyRow = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "group hover:bg-accent flex w-full cursor-pointer items-center border-b last:border-b-0",
        className
      )}
      {...props}
    />
  )
)
TableBodyRow.displayName = "TableBodyRow"

const TableCell = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex shrink-0 items-center truncate p-2 text-sm lg:px-4 lg:py-5", className)}
      {...props}
    />
  )
)
TableCell.displayName = "TableCell"

const TableFallback = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    text?: string
    node?: React.ReactNode
  }
>(({ className, text, node, ...props }, ref) => (
  <div ref={ref} className={cn("grid size-full place-content-center", className)} {...props}>
    {text ?? "No results found."}
    {node}
  </div>
))
TableFallback.displayName = "TableFallback"

export {
  Table,
  TableHeader,
  TableHeaderRow,
  TableBody,
  TableBodyWrapper,
  TableBodyContent,
  TableWrapper,
  TableFooter,
  TableHead,
  TableFallback,
  TableBodyRow,
  TableCell,
}

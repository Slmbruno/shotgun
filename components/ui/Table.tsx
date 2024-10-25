import * as React from "react"

import { cn } from "../../utils"

const Table = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement> & { wrapperClassname?: string }
>(({ className, wrapperClassname = "", ...props }, ref) => (
  <div className={cn("custom-scrollbar relative size-full overflow-auto", wrapperClassname)}>
    <table
      ref={ref}
      className={cn("size-full caption-bottom border-collapse", className)}
      {...props}
    />
  </div>
))
Table.displayName = "Table"

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn(
      "sticky top-0 z-10 bg-background text-xxs lg:text-sm [&_th:first-child]:pl-4 [&_th:last-child]:pr-4",
      className
    )}
    {...props}
  />
))

TableHeader.displayName = "TableHeader"

// TODO
// type TableHeadProps<T> = {
//   header: Header<T, unknown>
// } & React.ThHTMLAttributes<HTMLTableCellElement>

// const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps<any>>(
//   ({ className, header, ...props }, ref) => (
//     <th
//       ref={ref}
//       colSpan={header.colSpan}
//       className={cn(
//         'flex w-full items-center truncate px-2 py-1.5 font-normal text-text-secondary lg:px-4 lg:py-3 lg:leading-none',
//         '[&:has([role=checkbox])]:pr-0',
//         className
//       )}
//       {...props}
//     >
//       {header.isPlaceholder ? null : (
//         <>{flexRender(header.column.columnDef.header, header.getContext())}</>
//       )}
//     </th>
//   )
// )
// TableHead.displayName = 'TableHead'

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      "flex w-full items-center truncate px-2 py-1.5 font-normal text-text-secondary lg:px-4 lg:py-3 lg:leading-none",
      "[&:has([role=checkbox])]:pr-0",
      className
    )}
    {...props}
  />
))
TableHead.displayName = "TableHead"

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody ref={ref} className={cn("relative text-xs lg:text-sm", className)} {...props} />
))
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn("bg-muted/50 border-t font-medium [&>tr]:last:border-b-0", className)}
    {...props}
  />
))
TableFooter.displayName = "TableFooter"

const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr
      ref={ref}
      className={cn(
        "flex w-full cursor-pointer odd:bg-[#171821] [&_td:first-child]:pl-4 [&_td:last-child]:pr-4",
        className
      )}
      {...props}
    />
  )
)
TableRow.displayName = "TableRow"

const HeaderTableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr ref={ref} className={cn("flex border-y border-border-secondary", className)} {...props} />
))
HeaderTableRow.displayName = "HeaderTableRow"

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(
      "flex items-center truncate p-2 lg:px-4 lg:py-3 [&:has([role=checkbox])]:pr-0",
      className
    )}
    {...props}
  />
))
TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption ref={ref} className={cn("text-muted-foreground mt-4 text-sm", className)} {...props} />
))
TableCaption.displayName = "TableCaption"

export {
  Table,
  TableHeader,
  HeaderTableRow,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}

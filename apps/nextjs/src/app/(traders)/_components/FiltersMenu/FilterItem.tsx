import { useState } from "react"
import { usePathname } from "next/navigation"

import { Checkbox, Input } from "~/components/ui"

import { Filter } from "@shotgun/constants/filters"
import { filterTypeLabelMap, statsKeysLabelMap } from "@shotgun/types"
import { cn } from "@shotgun/utils"

type Props = {
  filter: Filter
  index: number
  onUpdate: (index: number, field: keyof Filter, newValue: boolean | number | string) => void
  onRemove: (index: number) => void
  onSubmit: () => void
}

const FilterItem = ({ filter, index, onUpdate, onSubmit }: Props) => {
  const [inputValue, setInputValue] = useState(String(filter.value))

  const pathname = usePathname()

  return (
    <div className="flex w-full gap-4 px-4 py-2">
      <div className="flex flex-1 items-center gap-3">
        <Checkbox
          checked={filter.isActive}
          className="p-2 hover:!bg-inherit"
          onCheckedChange={() => onUpdate(index, "isActive", !filter.isActive)}
        />
        <p className={cn(filter.isActive ? "" : "opacity-50")}>
          {pathname.includes("spots") && statsKeysLabelMap[filter.filter] === "Avg. Vol"
            ? "Avg. Order"
            : statsKeysLabelMap[filter.filter]}
        </p>
      </div>

      <div className="flex flex-1 items-center gap-2">
        <Input
          className="w-full"
          value={inputValue}
          disabled={!filter.isActive}
          inputClassname="text-right"
          sufix={filter.symbol}
          prefix={filterTypeLabelMap[filter.type]}
          onChange={(e) => {
            setInputValue(e.target.value)
            onUpdate(index, "value", Number(e.target.value))
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              onSubmit()
            }
          }}
        />
      </div>
    </div>
  )
}

export default FilterItem

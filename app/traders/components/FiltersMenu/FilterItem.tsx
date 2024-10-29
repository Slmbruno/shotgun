import React, { useState } from "react"

import { Checkbox, Input } from "~/components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { Filter } from "~/constants/filters"
import { FilterType, filterTypeLabelMap, statsKeysLabelMap } from "~/types"
import { cn } from "~/utils"

type Props = {
  filter: Filter
  index: number
  onUpdate: (index: number, field: keyof Filter, newValue: boolean | number | string) => void
  onRemove: (index: number) => void
}

const FilterItem = ({ filter, index, onUpdate }: Props) => {
  const [inputValue, setInputValue] = useState(String(filter.value))

  return (
    <div className="flex w-full gap-4 border-b border-border-background px-3 py-2">
      <div className="flex flex-1 items-center gap-3">
        <Checkbox
          checked={filter.isActive}
          className="p-2 hover:!bg-inherit"
          onCheckedChange={() => onUpdate(index, "isActive", !filter.isActive)}
        />
        <p className={cn(filter.isActive ? "" : "opacity-50")}>
          {statsKeysLabelMap[filter.filter]}
        </p>
      </div>

      <div className="flex flex-1 items-center gap-2">
        <Select defaultValue={filter.type} onValueChange={(type) => onUpdate(index, "type", type)}>
          <SelectTrigger disabled={!filter.isActive} arrow={false}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {/* {Object.entries(filterTypeLabelMap).map(([key, type]) => ( */}
            <SelectItem value={FilterType.GREATER_THAN_EQUALS}>
              {filterTypeLabelMap[FilterType.GREATER_THAN_EQUALS]}
            </SelectItem>
            <SelectItem value={FilterType.LOWER_THAN_EQUALS}>
              {filterTypeLabelMap[FilterType.LOWER_THAN_EQUALS]}
            </SelectItem>

            {/* ))} */}
          </SelectContent>
        </Select>

        <Input
          className="w-full"
          value={inputValue}
          disabled={!filter.isActive}
          inputClassname="text-right"
          sufix={filter.symbol}
          onChange={(e) => {
            setInputValue(e.target.value)
            onUpdate(index, "value", Number(e.target.value))
          }}
        />

        {/* <button className="p-3" onClick={() => onRemove(index)}>
          <X size={16} />
        </button> */}
      </div>
    </div>
  )
}
export default FilterItem

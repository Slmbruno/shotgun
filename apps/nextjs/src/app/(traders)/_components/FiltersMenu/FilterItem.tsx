import { useState } from "react"
import { usePathname } from "next/navigation"
import { PerpsFilterKey } from "node_modules/@shotgun/types/src/perps"

import { Checkbox, Input } from "~/components/ui"

import { filterTypeLabelMap } from "@shotgun/constants/filters"
import { statsKeysLabelMap } from "@shotgun/types"
import { Filter } from "@shotgun/types/filters"
import { SpotFilterKey, spotFilterMap } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"

type Props<T extends PerpsFilterKey | SpotFilterKey> = {
  filter: Filter<T>
  index: number
  onUpdate: (index: number, field: keyof Filter<T>, newValue: boolean | number | string) => void
  onRemove: (index: number) => void
  onSubmit: () => void
}

const FilterItem = ({
  filter,
  index,
  onUpdate,
  onSubmit,
}: Props<PerpsFilterKey | SpotFilterKey>) => {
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
        <p className={cn("text-muted-foreground")}>
          {pathname.includes("spot")
            ? spotFilterMap[filter.filter as SpotFilterKey]
            : statsKeysLabelMap[filter.filter as PerpsFilterKey]}
        </p>
      </div>

      <div className="flex flex-1 items-center gap-2">
        <Input
          className="w-full bg-[#20253C]"
          value={inputValue}
          disabled={!filter.isActive}
          inputClassname="text-right text-muted-foreground"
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

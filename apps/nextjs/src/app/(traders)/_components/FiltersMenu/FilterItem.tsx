import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { PerpsFilterKey } from "node_modules/@shotgun/types/src/perps"

import usePerpsQueryState from "../../perps/_hooks/usePerpsQueryState"

import { Checkbox, Input } from "~/components/ui"

import { filterTypeLabelMap } from "@shotgun/constants/filters"
import { statsKeysLabelMap } from "@shotgun/types"
import { Filter } from "@shotgun/types/filters"
import { ProtocolKeys } from "@shotgun/types/protocols"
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

  const [{ protocols }] = usePerpsQueryState()

  const pathname = usePathname()

  const disabled =
    protocols.includes(ProtocolKeys.HYPERLIQUID) &&
    (filter.filter === PerpsFilterKey.AVG_VOLUME || filter.filter === PerpsFilterKey.ROI)

  useEffect(() => {
    if (disabled) {
      onUpdate(index, "isActive", false)
    }
  }, [protocols, filter.filter, index, disabled])

  return (
    <div
      className={cn("flex w-full gap-4 px-4 py-2", disabled && "pointer-events-none opacity-50")}
    >
      <div className="flex flex-1 items-center gap-3">
        <Checkbox
          checked={filter.isActive}
          className="p-2 hover:bg-inherit!"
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
          type="number"
          value={inputValue}
          inputClassname="text-right"
          suffix={filter.symbol}
          prefix={filterTypeLabelMap[filter.type]}
          onChange={(e) => {
            if (!filter.isActive) {
              onUpdate(index, "isActive", true)
            }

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

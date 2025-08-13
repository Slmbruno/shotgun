import { useEffect, useState } from "react"
import { parseAsStringEnum, useQueryState } from "nuqs"

import usePerpsQueryState from "../../perps/_hooks/usePerpsQueryState"
import { useDebounce } from "@shotgun/hooks"

import { Checkbox, Input } from "~/components/ui"

import { filterTypeLabelMap } from "@shotgun/constants/filters"
import { statsKeysLabelMap } from "@shotgun/types"
import { Filter } from "@shotgun/types/filters"
import { PerpsFilterKey } from "@shotgun/types/perps"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { SpotFilterKey, spotFilterMap } from "@shotgun/types/spot"
import { cn } from "@shotgun/utils"

type Props<T extends PerpsFilterKey | SpotFilterKey> = {
  filter: Filter<T>
  setFilter: (filter: T, key: keyof Filter<T>, value: boolean | number | string) => void
}

const FilterItem = <T extends PerpsFilterKey | SpotFilterKey>({ filter, setFilter }: Props<T>) => {
  const [{ protocols }] = usePerpsQueryState()
  const [traderType] = useQueryState(
    "traderType",
    parseAsStringEnum(["Spot", "Perps"]).withDefault("Spot")
  )

  const [inputValue, setInputValue] = useState(String(filter.value))

  const [debouncedInputValue] = useDebounce(inputValue, 500)

  const disabled =
    protocols.includes(PerpsProtocolKeys.HYPERLIQUID) &&
    traderType === "Perps" &&
    (filter.filter === PerpsFilterKey.AVG_VOLUME || filter.filter === PerpsFilterKey.ROI)

  // Sync inputValue when filter value changes from external sources (like resetFilters)
  useEffect(() => {
    setInputValue(String(filter.value))
  }, [filter.value])

  // Sync debounced input value back to store when user types
  useEffect(() => {
    if (filter.isActive) {
      setFilter(filter.filter, "value", Number(debouncedInputValue))
    }
  }, [debouncedInputValue, setFilter, filter.filter, filter.isActive])

  useEffect(() => {
    if (disabled && filter.isActive) {
      setFilter(filter.filter, "isActive", false)
    }
  }, [protocols, filter.filter, disabled, setFilter, filter.isActive])

  return (
    <div
      className={cn("flex w-full gap-4 px-4 py-2", disabled && "pointer-events-none opacity-50")}
    >
      <div className="flex flex-1 items-center gap-3">
        <Checkbox
          checked={filter.isActive}
          className="p-2 hover:bg-inherit!"
          onCheckedChange={() => setFilter(filter.filter, "isActive", !filter.isActive)}
        />
        <p className={cn("text-foreground-tertiary")}>
          {traderType === "Spot"
            ? spotFilterMap[filter.filter as SpotFilterKey]
            : statsKeysLabelMap[filter.filter as PerpsFilterKey]}
        </p>
      </div>

      <div className="flex flex-1 items-center gap-2">
        <Input
          type="number"
          value={inputValue}
          inputClassname="text-right"
          placeholder="0"
          suffix={filter.symbol}
          prefix={filterTypeLabelMap[filter.type]}
          onChange={(e) => {
            if (!filter.isActive) {
              setFilter(filter.filter, "isActive", true)
            }

            setInputValue(e.target.value)
          }}
        />
      </div>
    </div>
  )
}

export default FilterItem

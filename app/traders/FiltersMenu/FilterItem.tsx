import React, { useState } from 'react'
import { X } from 'react-feather'

import { Checkbox, Input } from '../../../components/ui'

import { Filter } from '../../../constants/filters'
import { filterTypeLabelMap, statsKeysLabelMap } from '../../../types'

type Props = {
  filter: Filter
  index: number
  onUpdate: (index: number, field: keyof Filter, newValue: boolean | number | string) => void
  onRemove: (index: number) => void
}

const FilterItem = ({ filter, index, onUpdate, onRemove }: Props) => {
  const [inputValue, setInputValue] = useState(String(filter.value))

  return (
    <div className="flex w-full gap-4 border-b border-border-background px-3 py-2">
      <div className="flex flex-1 items-center gap-3">
        <Checkbox
          checked={filter.isActive}
          className="p-2 hover:!bg-inherit"
          onCheckedChange={() => onUpdate(index, 'isActive', !filter.isActive)}
        />
        <p>{statsKeysLabelMap[filter.filter]}</p>
      </div>

      <div className="flex flex-[2] items-center">
        <Input
          prefix={filterTypeLabelMap[filter.type]}
          className="w-full"
          value={inputValue}
          inputClassname="text-right"
          sufix={filter.symbol}
          onChange={(e) => {
            setInputValue(e.target.value)
            onUpdate(index, 'value', Number(e.target.value))
          }}
        />

        <button className="p-3" onClick={() => onRemove(index)}>
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
export default FilterItem

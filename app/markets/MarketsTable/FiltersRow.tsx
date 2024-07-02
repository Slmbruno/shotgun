import { useMemo } from 'react'

import { Image, OverflowTooltip, Switch } from '../../../components/ui'

import { cn } from '../../../utils'
import { MarketKeys } from '../../../constants/markets'

type Item<T> = {
  key: T
  name: string | null
  image: string | null
}

interface Props<T extends MarketKeys | string> {
  className?: string
  disabled?: boolean
  title: string
  items: Item<T>[]
  selectedState: [T[], React.Dispatch<React.SetStateAction<T[]>>]
}

const FilterRow = <T extends MarketKeys | string>({ items, title, selectedState }: Props<T>) => {
  const [selectedItems, setSelectedItems] = selectedState

  const isAllSelected = useMemo(() => {
    if (selectedItems.length === 0) return false

    return items.every((entry) => entry.key && selectedItems.includes(entry.key))
  }, [selectedItems, items])

  const handleSelectSection = () => {
    const unselectedItems = selectedItems.filter((entry) => !items.some((e) => e.key === entry))

    setSelectedItems(
      isAllSelected ? unselectedItems : items.map((e) => e.key).concat(unselectedItems)
    )
  }

  const handleItemToggle = (key: T) => {
    setSelectedItems((prev) => {
      if (prev.includes(key)) {
        return prev.filter((entry) => entry !== key)
      }

      return [...prev, key]
    })
  }

  return (
    <>
      <div className="flex items-center justify-between bg-background-surface px-4 py-2">
        <div className="flex items-center gap-2">
          <p>{title}</p>

          <div className="grid size-4 place-content-center rounded-full bg-primary-light text-xs font-bold text-background">
            {selectedItems.length}
          </div>
        </div>

        <Switch checked={isAllSelected} onCheckedChange={handleSelectSection} />
      </div>

      <div className="grid h-full grid-cols-2 gap-4 p-4 sm:grid-cols-3">
        {items.map((entry, idx) => (
          <button
            key={idx}
            onClick={() => handleItemToggle(entry.key)}
            className={cn(
              'flex h-10 cursor-pointer items-center justify-start gap-2 rounded-[10px] border px-3 py-2 hover:bg-border-secondary',
              !!selectedItems.includes(entry.key)
                ? 'border-primary bg-background'
                : 'border-border bg-inherit'
            )}
          >
            <Image
              src={entry.image || ''}
              alt="chain"
              height={16}
              width={16}
              className="rounded-full"
            />
            <OverflowTooltip content={entry.name || ''} className="text-sm" />
          </button>
        ))}
      </div>
    </>
  )
}

export default FilterRow

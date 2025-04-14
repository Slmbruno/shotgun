import { useMemo, useState } from "react"
import { Search } from "lucide-react"

import { Image, Input, OverflowTooltip, Switch } from "~/components/ui"

import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

type Item<T> = {
  key: T
  name: string
  image: string | null
  denom?: string
}

interface Props<T extends ProtocolKeys | string> {
  className?: string
  disabled?: boolean
  title: string
  items: Item<T>[]
  selectedState: [T[], React.Dispatch<React.SetStateAction<T[]>>]
}

const FilterRow = <T extends ProtocolKeys | string>({ items, selectedState }: Props<T>) => {
  const [inputValue, setInputValue] = useState("")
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
    <div>
      <div className="flex items-center justify-between gap-8 px-4 py-4">
        <div className="flex items-center gap-2">
          {/* <div className="grid size-4 shrink-0 place-content-center rounded-full bg-primary text-xs font-bold text-background">
            {selectedItems.length}
          </div> */}

          <Input
            inputSize="small"
            placeholder="Search for an exchange"
            value={inputValue}
            prefix={<Search className="stroke-muted-foreground size-4" />}
            onChange={(e) => setInputValue(e.target.value)}
          />
        </div>

        <Switch checked={isAllSelected} onCheckedChange={handleSelectSection} />
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3">
        {items
          .filter(
            (e) =>
              e.name.toLowerCase().includes(inputValue.toLowerCase()) ||
              e.denom?.toLowerCase().includes(inputValue.toLowerCase())
          )
          .sort((a, b) => a.name.localeCompare(b.name))
          .map((entry, idx) => (
            <button
              key={idx}
              onClick={() => handleItemToggle(entry.key)}
              className={cn(
                "hover:bg-border-secondary flex h-10 cursor-pointer items-center justify-start gap-2 rounded-[10px] border px-3 py-2",
                selectedItems.includes(entry.key)
                  ? "border-primary bg-background"
                  : "border-border bg-inherit"
              )}
            >
              <Image
                src={entry.image ?? ""}
                alt="chain"
                height={16}
                width={16}
                className="rounded-full"
              />
              <OverflowTooltip content={entry.denom ?? (entry.name || "")} className="text-sm" />
            </button>
          ))}
      </div>
    </div>
  )
}

export default FilterRow

import React, { useState } from "react"
import { SortDescIcon } from "lucide-react"

import usePerpsParams from "../_hooks/usePerpsParams"

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "~/components/ui/Drawer"
import { Label } from "~/components/ui/Label"
import { RadioGroup, RadioGroupItem } from "~/components/ui/RadioGroup"

import { statsKeysLabelMap, TierStatsKeys } from "@shotgun/types"

import { sortByArray } from "./PerpsTable"

const SortDrawer = () => {
  const [isOpen, setIsOpen] = useState(false)

  const [{ sortBy }, setParams] = usePerpsParams()

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger className="p-2">
        <SortDescIcon size={16} />
      </DrawerTrigger>

      <DrawerContent>
        <DrawerHeader>
          <SortDescIcon size={20} />
          <DrawerTitle>Sort by</DrawerTitle>
        </DrawerHeader>

        <RadioGroup className="flex flex-col gap-6 px-4 py-6" defaultValue={sortBy}>
          {sortByArray.map((entry) => (
            <div className="flex items-center space-x-2">
              <RadioGroupItem
                key={entry}
                id={entry}
                value={entry}
                onClick={async () => {
                  await setParams({ sortBy: entry })
                  setIsOpen(false)
                }}
              />
              <Label htmlFor={entry}> Highest {statsKeysLabelMap[entry as TierStatsKeys]}</Label>
            </div>
          ))}
        </RadioGroup>
      </DrawerContent>
    </Drawer>
  )
}

export default SortDrawer

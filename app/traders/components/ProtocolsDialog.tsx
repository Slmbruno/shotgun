"use client"

import React, { useState } from "react"
import { Filter } from "lucide-react"
import { parseAsStringEnum, useQueryStates } from "nuqs"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { ProtocolKeys } from "~/constants/protocols"
import { useIsDesktop } from "~/hooks"
import { useSettingsStore } from "~/stores"
import { Tier, tierLabelMap } from "~/types"
import FiltersMenu from "./FiltersMenu"

type Props = {
  itemsState: [ProtocolKeys[], React.Dispatch<React.SetStateAction<ProtocolKeys[]>>]
}

//TOD0: DUPLICATED NAME
const ProtocolsDialog = ({ itemsState }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [{ tier }, setParams] = useQueryStates({
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.ALL_TIME),
  })
  const filters = useSettingsStore((s) => s.filters)

  const isDesktop = useIsDesktop()

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="p-2">
        <Filter size={16} className="stroke-primary-light" />
      </DialogTrigger>

      <DialogContent className="!size-full">
        <DialogHeader>
          <DialogTitle>Filters</DialogTitle>
        </DialogHeader>

        <div className="flex size-full flex-col">
          <div className="border-b border-border-background py-2 pl-1 pr-3">
            {!isDesktop && (
              <Select defaultValue={tier} onValueChange={(val) => setParams({ tier: val as Tier })}>
                <SelectTrigger size="sm" className="w-full border-none">
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(Tier).map((entry) => (
                    <SelectItem key={entry} value={entry}>
                      {tierLabelMap[entry]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <FiltersMenu
            filters={filters}
            selectedProtocols={itemsState}
            onSubmit={() => setIsOpen(false)}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ProtocolsDialog

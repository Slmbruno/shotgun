"use client"

import React, { useState } from "react"
import { Filter } from "lucide-react"

import FilterRow from "~/app/(_qa-testing)/markets/_components/FiltersDialog/FiltersRow"

import { allProtocols, PROTOCOLS } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"

import { Button } from "./ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/Dialog"

type Props = {
  setProtocols: (protocols: ProtocolKeys[]) => void
}

const ExchangesDialog = ({ setProtocols }: Props) => {
  const [activeItems, setActiveItems] = useState<ProtocolKeys[]>([])

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="grid place-content-center">
          <Filter className="size-3 lg:size-4" />
        </Button>
      </DialogTrigger>

      <DialogContent width="lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-4">
            <Filter className="stroke-muted-foreground size-4" />
            Select Exchange
          </DialogTitle>
        </DialogHeader>

        <FilterRow
          title="Exchanges"
          className="border-none"
          items={allProtocols.map((key) => PROTOCOLS[key])}
          selectedState={[activeItems, setActiveItems]}
        />

        <DialogFooter>
          <DialogClose asChild>
            <Button
              className="w-full"
              disabled={activeItems.length === 0}
              onClick={() => setProtocols(activeItems)}
            >
              Save
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ExchangesDialog

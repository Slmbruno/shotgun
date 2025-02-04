"use client"

import React, { useState } from "react"
import { Settings } from "lucide-react"

import { Button } from "../../../components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../components/ui/Dialog"
import FilterRow from "~/app/(_qa-testing)/markets/_components/FiltersDialog/FiltersRow"

import { allProtocols, PROTOCOLS } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"

type Props = {
  setProtocols: (protocols: ProtocolKeys[]) => void
}

const ExchangesDialog = ({ setProtocols }: Props) => {
  const [activeItems, setActiveItems] = useState<ProtocolKeys[]>([])

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="grid place-content-center">
          <Settings className="size-3 lg:size-4" />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Select Exchange</DialogTitle>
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

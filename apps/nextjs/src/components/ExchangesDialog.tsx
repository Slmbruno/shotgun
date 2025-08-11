"use client"

import React, { useState } from "react"
import { Filter, Globe } from "lucide-react"

import FilterRow from "~/app/(_qa-testing)/markets/_components/FiltersDialog/FiltersRow"

import { allProtocols, PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { Button } from "./ui"
import { Badge } from "./ui/Badge"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/Dialog"

type Props = {
  setProtocols: (protocols: PerpsProtocolKeys[]) => void
}

const ExchangesDialog = ({ setProtocols }: Props) => {
  const [activeItems, setActiveItems] = useState<PerpsProtocolKeys[]>([])

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="grid place-content-center">
          <Filter className="size-3 lg:size-4" />
        </Button>
      </DialogTrigger>

      <DialogContent width="md">
        <DialogHeader>
          <DialogTitle>
            <Globe className="stroke-foreground-tertiary size-4" />
            Select Exchange
            <Badge>{activeItems.length}</Badge>
          </DialogTitle>
        </DialogHeader>

        <DialogBody>
          <FilterRow
            title="Exchanges"
            className="border-none"
            items={allProtocols.map((key) => PERPS_PROTOCOLS[key])}
            selectedState={[activeItems, setActiveItems]}
          />
        </DialogBody>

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

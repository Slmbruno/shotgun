"use client"

import React, { useState } from "react"
import { Filter } from "lucide-react"

import { useMarketTokens } from "@shotgun/hooks"

import { Button } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"
import { envEnabledProtocols } from "~/constants/protocols"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import FilterRow from "./FiltersRow"

interface Props {
  protocolsOnly?: boolean
  tokensState: [string[], React.Dispatch<React.SetStateAction<string[]>>]
  protocolsState: [PerpsProtocolKeys[], React.Dispatch<React.SetStateAction<PerpsProtocolKeys[]>>]
}

const FiltersDialog = ({ protocolsOnly = false, tokensState, protocolsState }: Props) => {
  const [showFiltersModal, setShowFiltersModal] = useState(false)

  const totalFilters = tokensState[0].length + protocolsState[0].length

  const isDesktop = useIsDesktop()

  const [activeTokens, setActiveTokens] = tokensState
  const [activeProtocols, setActiveProtocols] = protocolsState

  const [selectedTokens, setSelectedTokens] = useState(activeTokens)
  const [selectedProtocols, setSelectedProtocols] = useState(activeProtocols)

  const { data } = useMarketTokens(perpsApiBaseUrl, PerpsProtocolKeys.GMX)

  const onSubmit = () => {
    setActiveTokens(selectedTokens)
    setActiveProtocols(selectedProtocols)
  }

  const tokenItems = Object.values(data ?? {}).map((t) => ({
    ...t,
    key: t.denom,
    image: t.image ?? null,
  }))

  return (
    <Dialog>
      <DialogTrigger asChild>
        {isDesktop ? (
          <Button
            variant="outline"
            onClick={() => setShowFiltersModal(!showFiltersModal)}
            className="flex items-center justify-center gap-2 rounded-[10px]!"
          >
            <Filter size={16} className="stroke-text-secondary" />
            <p>Filters</p>
            <div
              className={cn(
                "bg-primary text-background grid size-5 content-center rounded-full",
                totalFilters === 0 ? "hidden" : "block"
              )}
            >
              {totalFilters}
            </div>
          </Button>
        ) : (
          <div className="border-border grid size-7 place-content-center rounded-md border">
            <Filter size={12} className="stroke-text-secondary" />
          </div>
        )}
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Filter</DialogTitle>
        </DialogHeader>

        <div className={cn("custom-scrollbar flex h-[400px] max-h-full flex-col overflow-y-auto")}>
          <FilterRow
            title="Protocols"
            className="border-none"
            items={envEnabledProtocols.map((key) => PERPS_PROTOCOLS[key])}
            selectedState={[selectedProtocols, setSelectedProtocols]}
          />

          <FilterRow
            disabled={protocolsOnly}
            title="Tokens"
            items={tokenItems}
            selectedState={[selectedTokens, setSelectedTokens]}
          />
        </div>

        <DialogFooter className="flex w-full gap-6">
          <DialogClose asChild>
            <Button className="w-full" onClick={onSubmit}>
              Save
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default FiltersDialog

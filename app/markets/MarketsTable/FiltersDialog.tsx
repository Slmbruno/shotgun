import React, { useState } from 'react'
import { Filter } from 'lucide-react'

import { useIsDesktop, useMarketTokens } from '../../../hooks'

import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  DialogContent,
} from '../../../components/ui/Dialog'
import FilterRow from './FiltersRow'
import { Button } from '../../../components/ui'

import { cn } from '../../../utils'
import { PROTOCOLS, ProtocolKeys, envEnabledProtocols } from '../../../constants/protocols'

interface Props {
  protocolsOnly?: boolean
  tokensState: [string[], React.Dispatch<React.SetStateAction<string[]>>]
  protocolsState: [ProtocolKeys[], React.Dispatch<React.SetStateAction<ProtocolKeys[]>>]
}

// TODO: duplicated name file
const FiltersDialog = ({ protocolsOnly = false, tokensState, protocolsState }: Props) => {
  const [showFiltersModal, setShowFiltersModal] = useState(false)

  const totalFilters = tokensState[0].length + protocolsState[0].length

  const isDesktop = useIsDesktop()

  const [activeTokens, setActiveTokens] = tokensState
  const [activeProtocols, setActiveProtocols] = protocolsState

  const [selectedTokens, setSelectedTokens] = useState(activeTokens)
  const [selectedProtocols, setSelectedProtocols] = useState(activeProtocols)

  const { data } = useMarketTokens()

  const onSubmit = () => {
    setActiveTokens(selectedTokens)
    setActiveProtocols(selectedProtocols)
  }

  const tokenItems = Object.values(data || {}).map((t) => ({ ...t, key: t.denom }))

  return (
    <Dialog>
      <DialogTrigger asChild>
        {isDesktop ? (
          <Button
            variant="outline"
            onClick={() => setShowFiltersModal(!showFiltersModal)}
            className="flex items-center justify-center gap-2 !rounded-[10px]"
          >
            <Filter size={16} className="stroke-text-secondary" />
            <p>Filters</p>
            <div
              className={cn(
                'grid size-5 content-center rounded-full bg-primary text-background',
                totalFilters === 0 ? 'hidden' : 'block'
              )}
            >
              {totalFilters}
            </div>
          </Button>
        ) : (
          <div className="grid size-7 place-content-center rounded-md border border-border">
            <Filter size={12} className="stroke-text-secondary" />
          </div>
        )}
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Filter</DialogTitle>
        </DialogHeader>

        <div
          className={cn(
            'custom-scrollbar flex h-[400px] max-h-full flex-col gap-2 overflow-y-scroll'
          )}
        >
          <FilterRow
            title="Protocols"
            className="border-none"
            items={envEnabledProtocols.map((key) => PROTOCOLS[key])}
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
            <Button variant="outline" className="w-full">
              Cancel
            </Button>
          </DialogClose>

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

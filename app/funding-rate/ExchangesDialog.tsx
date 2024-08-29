'use client'

import React, { useState } from 'react'
import { Settings } from 'react-feather'
import { parseAsArrayOf, parseAsStringEnum, useQueryState } from 'nuqs'

import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  DialogContent,
} from '../../components/ui/Dialog'
import { Button } from '../../components/ui'
import FilterRow from '../markets/MarketsTable/FiltersRow'

import { envEnabledProtocols, MarketInfo, MarketKeys, MARKETS } from '../../constants/markets'

const ExchangesDialog = () => {
  const [activeItems, setActiveItems] = useState<MarketKeys[]>([])
  const [, setProtocols] = useQueryState(
    'protocols',
    parseAsArrayOf(parseAsStringEnum(Object.values(MarketKeys))).withDefault(envEnabledProtocols)
  ) //TODO: check with waraka

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="grid place-content-center !p-[10px]">
          <Settings size={16} />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Select Exchange</DialogTitle>
        </DialogHeader>

        <FilterRow
          title="Exchanges"
          className="border-none"
          items={envEnabledProtocols.map((key) => MARKETS[key])}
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

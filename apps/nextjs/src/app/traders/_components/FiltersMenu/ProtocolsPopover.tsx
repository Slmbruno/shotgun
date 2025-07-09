import React from "react"
import Image from "next/image"
import { Check, ChevronDown } from "lucide-react"

import { Button } from "~/components/ui"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { Filter } from "@shotgun/types/filters"
import { PerpsFilterKey } from "@shotgun/types/perps"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { SpotFilterKey } from "@shotgun/types/spot"

import { envEnabledProtocols } from "~/constants/protocols"

type Props<T extends PerpsFilterKey | SpotFilterKey> = {
  selectedProtocols: PerpsProtocolKeys[]
  setSelectedProtocols: React.Dispatch<React.SetStateAction<PerpsProtocolKeys[]>>
  setActiveFilters: (value: React.SetStateAction<Filter<T>[]>) => void
}

const ProtocolsPopover = <T extends PerpsFilterKey | SpotFilterKey>({
  selectedProtocols,
  setSelectedProtocols,
  setActiveFilters,
}: Props<T>) => {
  return (
    <Popover
      onOpenChange={(open) =>
        !open &&
        setActiveFilters((prev) =>
          selectedProtocols.includes(PerpsProtocolKeys.HYPERLIQUID)
            ? prev.filter(
                (filter) =>
                  filter.filter !== PerpsFilterKey.AVG_VOLUME &&
                  filter.filter !== PerpsFilterKey.ROI
              )
            : prev
        )
      }
    >
      <PopoverTrigger
        onClick={(e) => e.stopPropagation()}
        asChild
        className="[&>span]:line-clamp-1 [&[data-state=open]>svg]:rotate-180"
      >
        <Button
          variant="outline"
          className="border-input bg-background/[0.01] hover:bg-accent/[0.04] flex h-9 w-full items-center justify-between rounded-lg border px-2"
        >
          <div className="flex items-center">
            {selectedProtocols.map((entry) => (
              <Image
                alt=""
                key={entry}
                width={16}
                height={16}
                src={PERPS_PROTOCOLS[entry].image}
                className="size-4 rounded-full"
              />
            ))}
          </div>

          <ChevronDown className="stroke-muted-foreground mx-1 size-4 transition-transform" />
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end">
        {envEnabledProtocols.map((entry) => (
          <ProtocolItem
            key={entry}
            entry={entry}
            selectedProtocols={selectedProtocols}
            setSelectedProtocols={setSelectedProtocols}
          />
        ))}
      </PopoverContent>
    </Popover>
  )
}

function ProtocolItem({
  entry,
  selectedProtocols,
  setSelectedProtocols,
}: {
  entry: PerpsProtocolKeys
  selectedProtocols: PerpsProtocolKeys[]
  setSelectedProtocols: React.Dispatch<React.SetStateAction<PerpsProtocolKeys[]>>
}) {
  const handleClick = () => {
    setSelectedProtocols((prev) =>
      prev.includes(entry) ? prev.filter((e) => e !== entry) : [...prev, entry]
    )
  }

  return (
    <button
      className="text-foreground hover:bg-accent/[0.04] hover:text-foreground relative flex w-full cursor-pointer items-center rounded-md py-1.5 pr-8 pl-2 text-xs outline-hidden select-none lg:text-sm"
      key={entry}
      onClick={handleClick}
    >
      <div className="flex items-center gap-2">
        <Image
          alt=""
          width={16}
          height={16}
          src={PERPS_PROTOCOLS[entry].image}
          className="size-4 rounded-full"
        />
        <p>{PERPS_PROTOCOLS[entry].name}</p>
      </div>

      {selectedProtocols.includes(entry) && (
        <span className="absolute right-2 flex size-3.5 items-center justify-center">
          <Check className="stroke-primary size-4" />
        </span>
      )}
    </button>
  )
}

export default ProtocolsPopover

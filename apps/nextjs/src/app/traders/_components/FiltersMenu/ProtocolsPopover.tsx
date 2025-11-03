import React from "react"
import Image from "next/image"
import { Check, ChevronDown } from "lucide-react"

import usePerpsQueryState from "../../perps/_hooks/usePerpsQueryState"

import { Button } from "~/components/ui"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { usePerpsStore } from "@shotgun/zustand"

import { envEnabledProtocols } from "~/constants/protocols"

const ProtocolsPopover = () => {
  const protocols = usePerpsStore((s) => s.protocols)
  return (
    <Popover>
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
            {protocols.map((entry) => (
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

          <ChevronDown className="stroke-foreground-tertiary mx-1 size-4 transition-transform" />
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" onOpenAutoFocus={(e) => e.preventDefault()}>
        {envEnabledProtocols.map((entry) => (
          <ProtocolItem key={entry} entry={entry} />
        ))}
      </PopoverContent>
    </Popover>
  )
}

function ProtocolItem({ entry }: { entry: PerpsProtocolKeys }) {
  const protocols = usePerpsStore((s) => s.protocols)
  const setProtocols = usePerpsStore((s) => s.actions.setProtocols)
  const [_, setPerpsParams] = usePerpsQueryState()

  const handleClick = async () => {
    if (protocols.length === 1 && protocols[0] === entry) return

    const newProtocols = protocols.includes(entry)
      ? protocols.filter((e) => e !== entry)
      : [...protocols, entry]

    setProtocols(newProtocols) // Update Zustand
    await setPerpsParams({ protocols: newProtocols }) // Update URL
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

      {protocols.includes(entry) && (
        <span className="absolute right-2 flex size-3.5 items-center justify-center">
          <Check className="stroke-primary size-4" />
        </span>
      )}
    </button>
  )
}

export default ProtocolsPopover

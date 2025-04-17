import React from "react"
import Image from "next/image"
import { Check, ChevronDown } from "lucide-react"

import { Button } from "~/components/ui"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"

import { envEnabledProtocols } from "~/constants/protocols"

type Props = {
  selectedProtocols: ProtocolKeys[]
  setSelectedProtocols: React.Dispatch<React.SetStateAction<ProtocolKeys[]>>
}
const ProtocolsDropdown = ({ selectedProtocols, setSelectedProtocols }: Props) => {
  return (
    <Popover>
      <PopoverTrigger
        onClick={(e) => e.stopPropagation()}
        asChild
        className="[&>span]:line-clamp-1 [&[data-state=open]>svg]:rotate-180"
      >
        <Button
          variant="outline"
          className="border-input/[0.12] bg-background/[0.01] hover:bg-accent/[0.04] flex h-9 w-full items-center justify-between rounded-lg border px-2"
        >
          <div className="flex items-center">
            {selectedProtocols.map((entry) => (
              <Image
                alt=""
                key={entry}
                width={16}
                height={16}
                src={PROTOCOLS[entry].image}
                className="size-4 rounded-full"
              />
            ))}
          </div>

          <ChevronDown className="stroke-muted-foreground mx-1 size-4 transition-transform" />
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end">
        {envEnabledProtocols.map((entry) => (
          <button
            className="text-foreground hover:bg-accent/[0.04] relative flex w-full cursor-pointer items-center rounded-md py-1.5 pr-8 pl-2 text-xs outline-hidden select-none hover:text-white lg:text-sm"
            key={entry}
            onClick={() =>
              setSelectedProtocols((prev) =>
                prev.includes(entry) ? prev.filter((e) => e !== entry) : [...prev, entry]
              )
            }
          >
            <div className="flex items-center gap-2">
              <Image
                alt=""
                width={16}
                height={16}
                src={PROTOCOLS[entry].image}
                className="size-4 rounded-full"
              />
              <p>{PROTOCOLS[entry].name}</p>
            </div>

            {selectedProtocols.includes(entry) && (
              <span className="absolute right-2 flex size-3.5 items-center justify-center">
                <Check className="stroke-primary size-4" />
              </span>
            )}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  )
}

export default ProtocolsDropdown

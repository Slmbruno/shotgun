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
          className="flex h-9 w-full items-center justify-between rounded-md border border-border bg-[#20253C] px-2"
        >
          <div className="flex items-center">
            {selectedProtocols.map((entry) => (
              <Image
                key={entry}
                alt=""
                width={16}
                height={16}
                src={PROTOCOLS[entry].image}
                className="size-4 rounded-full border border-border"
              />
            ))}
          </div>

          <ChevronDown className="mx-1 size-4 stroke-muted-foreground transition-transform" />
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[274px] border border-border p-1">
        {envEnabledProtocols.map((entry) => (
          <button
            className="relative flex w-full cursor-pointer select-none items-center rounded-lg py-1.5 pl-2 pr-8 text-xs text-muted-foreground outline-none hover:bg-hover-secondary hover:text-white lg:text-sm"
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
                <Check className="size-4 stroke-primary" />
              </span>
            )}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  )
}

export default ProtocolsDropdown

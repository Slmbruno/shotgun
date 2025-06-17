"use client"

import { useState } from "react"
import { Plus } from "lucide-react"

import { useMarketTokens } from "@shotgun/hooks"

import { Button, Image } from "~/components/ui"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "~/components/ui/Command"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { PerpToken } from "@shotgun/types/perps"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { perpsApiBaseUrl } from "~/constants"
import TokenFilter from "./TokenFilter"

const SpotFilter = () => {
  const [tokensList, setTokensList] = useState<PerpToken[]>([])

  const [open, setOpen] = useState(false)

  const { data: tokens } = useMarketTokens(perpsApiBaseUrl, PerpsProtocolKeys.GMX_V2)

  return (
    <div>
      <div className="flex w-full items-center gap-4 px-4 py-2">
        <p className="flex-1">Token</p>

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild className="p-1">
            <Button size="icon" variant="outline">
              <Plus className="stroke-primary" />
            </Button>
          </PopoverTrigger>

          <PopoverContent className="w-[200px] p-0">
            <Command>
              <CommandInput placeholder="Search token..." />
              <CommandList className="custom-scrollbar">
                <CommandEmpty>No tokens found.</CommandEmpty>
                <CommandGroup>
                  {Object.values(tokens ?? {}).map((token) => (
                    <CommandItem
                      key={token.denom}
                      value={token.denom}
                      onSelect={() => {
                        setTokensList((prev) => [...prev, token])
                        setOpen(false)
                      }}
                      className="justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <Image
                          src={token.image ?? undefined}
                          alt=""
                          className="size-3 rounded-full"
                        />
                        {token.denom}
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex flex-col gap-3">
        {tokensList.map((token) => (
          <TokenFilter key={token.id} token={token} />
        ))}
      </div>
    </div>
  )
}

export default SpotFilter

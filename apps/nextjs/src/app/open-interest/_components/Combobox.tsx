"use client"

import { useState } from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import { parseAsString, useQueryState } from "nuqs"

import { useMarketTokens } from "@shotgun/hooks"

import { Button, Image } from "../../../components/ui"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../../components/ui/Command"
import { Popover, PopoverContent, PopoverTrigger } from "../../../components/ui/Popover"

import { cn } from "@shotgun/utils"

import { apiBaseUrl } from "~/constants"

export const ComboboxDemo = () => {
  const [selectedToken, setSelectedToken] = useQueryState("token", parseAsString.withDefault("BTC"))

  const [open, setOpen] = useState(false)

  const { data: tokens } = useMarketTokens(apiBaseUrl)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-28 justify-between lg:w-[200px]"
        >
          {selectedToken ? (
            <div className="flex items-center gap-2">
              <Image
                src={
                  Object.values(tokens ?? {}).find((token) => token.denom === selectedToken)
                    ?.image ?? ""
                }
                alt=""
                className="size-3 rounded-full"
              />
              {Object.values(tokens ?? {}).find((token) => token.denom === selectedToken)?.denom}
            </div>
          ) : (
            "Select a token..."
          )}
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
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
                  onSelect={async (currentValue) => {
                    await setSelectedToken(currentValue === selectedToken ? "" : currentValue)
                    setOpen(false)
                  }}
                  className="justify-between"
                >
                  <div className="flex items-center gap-2">
                    <Image src={token.image ?? ""} alt="" className="size-3 rounded-full" />
                    {token.denom}
                  </div>

                  <Check
                    className={cn(
                      "mr-2 size-4 stroke-primary",
                      selectedToken === token.denom ? "opacity-100" : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

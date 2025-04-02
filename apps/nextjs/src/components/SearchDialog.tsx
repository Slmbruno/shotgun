import React, { useState } from "react"
import { Search } from "lucide-react"

import { useTraderSearchMutation } from "@shotgun/hooks/perps"

import { perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { Button, Input } from "./ui"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/Dialog"

const SearchDialog = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState("")

  const isDesktop = useIsDesktop()

  const { mutate } = useTraderSearchMutation(perpsApiBaseUrl)

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    mutate(
      { address: inputValue },
      {
        onSuccess: () => {
          setIsOpen(false)
        },
      }
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="grid place-content-center p-1">
        <Search size={16} />
      </DialogTrigger>

      <DialogContent onOpenAutoFocus={(e) => !isDesktop && e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Search</DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit}>
          <div className="px-3 py-4">
            <Input
              prefix={<Search size={16} className="stroke-text-secondary" />}
              value={inputValue}
              className="bg-[#1E2034]"
              inputClassname="placeholder:text-muted-foreground"
              placeholder="Search Address"
              onChange={(e) => setInputValue(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button type="submit" className="w-full" disabled={inputValue.length === 0}>
              Search
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default SearchDialog

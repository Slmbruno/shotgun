import React, { useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Search, X } from "lucide-react"
import useLocalStorageState from "use-local-storage-state"

import { useClickOutside } from "../hooks"
import { useTraderSearchMutation } from "@shotgun/hooks/perps"
import { useSpotSearchMutation } from "@shotgun/hooks/spot"

import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { perpsApiBaseUrl, spotApiBaseUrl } from "~/constants"
import Identicon from "./Identicon"
import { Button, Input } from "./ui"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "./ui/Dialog"

const SearchBar = () => {
  const [query, setQuery] = useState("")
  const [isValid, setIsValid] = useState(true)
  const [isHistoryVisible, setIsHistoryVisible] = useState(false)
  const [showTraderChoiceDialog, setShowTraderChoiceDialog] = useState("")

  const router = useRouter()

  const [history, setHistory] = useLocalStorageState<string[]>("history", {
    defaultValue: [],
  })

  const inputRef = useRef<HTMLInputElement>(null)
  const searchBarRef = useRef<HTMLDivElement>(null)

  const { mutateAsync: mutatePerp } = useTraderSearchMutation(perpsApiBaseUrl)
  const { mutateAsync: mutateSpot } = useSpotSearchMutation(spotApiBaseUrl)

  const filteredHistory = useMemo(
    () => history.filter((address) => address.includes(query)),
    [history, query]
  )

  const onSuccess = () => {
    if (!history.includes(query)) {
      setHistory((prev) => [query, ...prev])
    }
    setQuery("")
    setIsHistoryVisible(false)
  }

  const onSubmit = async (query: string) => {
    if (query === "") return

    const perps = await mutatePerp({ address: query })
    const spot = await mutateSpot({ address: query })

    if (perps && !spot) {
      router.push("/perps/" + query)
      onSuccess()
      return
    }
    if (!perps && spot) {
      router.push("/spot/" + query)
      onSuccess()

      return
    }

    if (perps && spot) {
      setShowTraderChoiceDialog(perps)
      return
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.currentTarget.value.trim() === "" && !isValid) {
      setIsValid(true)
    }

    setQuery(e.currentTarget.value.trim())
  }

  const handleSuggestionClick = async (address: string) => {
    setQuery(address)
    await onSubmit(address)
  }

  useClickOutside(searchBarRef, () => setIsHistoryVisible(false))

  return (
    <>
      <div ref={searchBarRef} onClick={(e) => e.stopPropagation()} className="relative">
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            await onSubmit(query)
          }}
        >
          <Input
            ref={inputRef}
            value={query}
            error={!isValid}
            onChange={(e) => handleChange(e)}
            placeholder="Search for an address"
            onFocus={() => setIsHistoryVisible(true)}
            prefix={<Search size={16} className="stroke-text-secondary" />}
            className={cn("w-[230px] !border-none bg-[#1E2034]", {
              "!rounded-b-none": isHistoryVisible && filteredHistory.length > 0,
            })}
          />
        </form>

        {isHistoryVisible && filteredHistory.length > 0 && (
          <div className="rounded-x-xl absolute z-40 flex w-full flex-col gap-[6px] rounded-b-xl border border-border-secondary border-t-transparent bg-background p-2 shadow-[0px_4px_4px_0px_rgba(0,_0,_0,_0.30),_0px_8px__12px_6px_rgba(0,_0,_0,_0.15)]">
            <div className="mx-[10px] flex items-center gap-1 text-muted-foreground">
              <p>Previous Searches:</p>
            </div>

            <ul className="custom-scrollbar relative -mr-1 flex max-h-[342px] flex-col gap-[6px] overflow-y-auto pr-1">
              {filteredHistory.map((address, index) => (
                <li
                  key={index}
                  onClick={async (e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    await handleSuggestionClick(address)
                  }}
                  className="group flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 hover:bg-hover"
                >
                  <div className="flex items-center gap-[10px]">
                    <div className="grid size-6 place-items-center overflow-hidden rounded-full border border-border-secondary">
                      <Identicon string={address} size={20} />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{formatAddress(address)}</p>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setHistory((prev) => [...prev.filter((e) => e !== address)])
                    }}
                    className="group hidden rounded-md p-1 group-hover:block"
                  >
                    <X size={16} className="shrink-0 stroke-text-muted hover:stroke-[#DA5F5F]" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <Dialog open={Boolean(showTraderChoiceDialog)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>What are you seraching for?</DialogTitle>
          </DialogHeader>

          <DialogFooter>
            <Button
              className="w-full"
              onClick={() => {
                router.push(`/perps/${showTraderChoiceDialog}`)
                setShowTraderChoiceDialog("")
                onSuccess()
              }}
            >
              Perps
            </Button>
            <Button
              className="w-full"
              onClick={() => {
                router.push(`/spot/${showTraderChoiceDialog}`)
                setShowTraderChoiceDialog("")
                onSuccess()
              }}
            >
              Spot
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default SearchBar

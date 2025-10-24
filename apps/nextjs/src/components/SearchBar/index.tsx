"use client"

import React, { useEffect, useId, useMemo, useRef, useState } from "react"
import { Info, Search, X } from "lucide-react"
import useLocalStorageState from "use-local-storage-state"

import { useDebounce, useSearchQuery } from "@shotgun/hooks"

import { SearchResponse } from "@shotgun/types/search"
import { cn } from "@shotgun/utils"

import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import Loader from "../Loader"
import { Button, Input, Skeleton } from "../ui"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/Dialog"
import SearchRow from "./SearchRow.tsx"

export type SearchHistoryItem = SearchResponse & {
  updatedAt: number
}

export type SearchHistory = SearchHistoryItem[]

const HISTORY_EXPIRATION_DAYS = 14

const SearchBar = () => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [history, setHistory] = useLocalStorageState<SearchHistory>("search", {
    defaultValue: [],
  })

  const isMacOS = typeof window !== "undefined" && navigator.userAgent.includes("Mac OS X")

  const searchBarRef = useRef<HTMLDivElement>(null)

  const id = useId()
  const isDesktop = useIsDesktop()
  const [debouncedInput] = useDebounce(query, 500)

  const filteredHistory = useMemo(
    () => history.filter((entry) => filterItem(entry, query)),
    [history, query]
  )

  const shouldSearch = useMemo(() => debouncedInput !== "", [debouncedInput])

  const { data: searchData, isLoading } = useSearchQuery(
    apiBaseUrl,
    { query: debouncedInput },
    { enabled: shouldSearch }
  )

  useEffect(() => {
    function removeOldHistory(days: number) {
      if (history.length === 0) return

      const fourteenDaysAgo = Date.now() - days * 24 * 60 * 60 * 1000

      if (history.every((item) => item.updatedAt > fourteenDaysAgo)) return

      setHistory((prev) => prev.filter((item) => item.updatedAt > fourteenDaysAgo))
    }

    removeOldHistory(HISTORY_EXPIRATION_DAYS)
  }, [history, setHistory])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (isMacOS) {
        if (e.key === "k" && e.metaKey) {
          e.preventDefault()
          setOpen((open) => !open)
        }
      } else {
        if (e.key === "k" && e.ctrlKey) {
          e.preventDefault()
          setOpen((open) => !open)
        }
      }
    }

    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [isMacOS])

  const handleOpenChange = () => {
    setOpen(!open)
    setQuery("")
  }

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <ul className="custom-scrollbar relative -mr-1 flex h-full flex-col gap-1 overflow-y-auto pr-1">
      {children}
    </ul>
  )

  return (
    <div ref={searchBarRef} onClick={(e) => e.stopPropagation()} className="relative">
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <button className="bg-foreground/[0.04] relative hidden h-9 items-center gap-2 rounded-md px-3 xl:flex">
            <Search className="size-4" />

            <p className="text-foreground-tertiary mr-12 whitespace-nowrap">
              Search for an address
            </p>

            <div className="text-foreground-tertiary pointer-events-none absolute inset-y-0 end-0 flex items-center justify-center pe-2">
              <kbd className="text-foreground-tertiary/70 inline-flex h-5 max-h-full items-center rounded-sm bg-white/[0.02] px-1 font-[inherit] text-[0.625rem] font-medium">
                {isMacOS ? "⌘K" : "Ctrl+K"}
              </kbd>
            </div>
          </button>
        </DialogTrigger>

        <DialogTrigger asChild className="xl:hidden">
          <Button variant="ghost" size="icon">
            <Search className="size-4" />
          </Button>
        </DialogTrigger>

        <DialogContent
          className="overflow-hidden lg:h-[726px]"
          closeButton={false}
          width={isDesktop ? "lg" : "mobile"}
        >
          <DialogHeader>
            <DialogTitle className="sr-only hidden">Search for an address</DialogTitle>
            <DialogDescription className="hidden"></DialogDescription>

            <div className="relative">
              <Input
                id={id}
                className="peer text-foreground-tertiary border-none! ps-9 pe-9"
                placeholder="Search for token, trader or CA"
                inputClassname="placeholder:text-foreground-tertiary"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <div className="text-foreground-tertiary/80 pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 peer-disabled:opacity-50">
                {isLoading ? <Loader size={16} /> : <Search size={16} aria-hidden="true" />}
              </div>

              <div className="text-foreground-tertiary absolute inset-y-0 end-0 z-30 flex items-center justify-center pe-2 lg:pointer-events-none">
                {isDesktop ? (
                  <kbd className="text-foreground-tertiary bg-foreground/[0.04] inline-flex h-5 max-h-full items-center rounded-sm px-2 py-1 font-[inherit] text-[0.625rem] font-medium">
                    Esc
                  </kbd>
                ) : (
                  <button onClick={handleOpenChange}>
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          </DialogHeader>

          <DialogBody className="gap-2">
            {history.length !== 0 && (
              <p className="text-foreground-tertiary">
                Recently Searched{" "}
                <span className="text-foreground-tertiary">
                  (Last {HISTORY_EXPIRATION_DAYS} days)
                </span>
              </p>
            )}

            <Wrapper>
              {isLoading ? (
                Array.from({ length: 7 }).map((_, index) => (
                  <Skeleton key={index} className="flex h-[88px] w-full shrink-0" />
                ))
              ) : shouldSearch ? (
                <>
                  {searchData?.length === 0 ? (
                    <Fallback text="No results found" />
                  ) : (
                    searchData?.map((entry, index) => (
                      <SearchRow
                        key={
                          entry.type === "wallet"
                            ? entry.data.wallet + entry.data.protocol
                            : entry.data.metadata.address
                        }
                        className={cn(index % 2 === 0 && "bg-border-secondary/20")}
                        entry={{ ...entry, updatedAt: Date.now() }}
                        setHistory={setHistory}
                        handleOpenChange={handleOpenChange}
                      />
                    ))
                  )}
                </>
              ) : (
                <>
                  {filteredHistory.length === 0 ? (
                    <Fallback text="No addresses searched lately" />
                  ) : (
                    filteredHistory.map((entry, index) => (
                      <SearchRow
                        key={
                          entry.type === "wallet"
                            ? entry.data.wallet + entry.data.protocol
                            : entry.data.metadata.address
                        }
                        className={cn(index % 2 === 0 && "bg-border-secondary/20")}
                        entry={entry}
                        handleOpenChange={handleOpenChange}
                        setHistory={setHistory}
                      />
                    ))
                  )}
                </>
              )}
            </Wrapper>
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Fallback({ text }: { text: string }) {
  return (
    <div className="grid size-full place-content-center">
      <div className="text-foreground-tertiary/50 flex items-center gap-1">
        <Info size={16} />
        <p>{text}</p>
      </div>
    </div>
  )
}
function filterItem(item: SearchHistoryItem, query: string) {
  if (query === "") return true

  if (item.type === "wallet") {
    return item.data.wallet.includes(query)
  }

  return (
    item.data.metadata.address.toLowerCase().includes(query.toLowerCase()) ||
    item.data.metadata.symbol?.toLowerCase().includes(query.toLowerCase()) ||
    item.data.metadata.name?.toLowerCase().includes(query.toLowerCase())
  )
}

export default SearchBar

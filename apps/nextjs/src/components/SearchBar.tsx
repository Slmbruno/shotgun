import React, { useEffect, useId, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Info, Search, X } from "lucide-react"
import useLocalStorageState from "use-local-storage-state"

import { useDebounce } from "@shotgun/hooks"
import { usePerpsSearchQuery } from "@shotgun/hooks/perps"
import { useHyperliquidSearchQuery } from "@shotgun/hooks/perps/hyperliquid"
import { useSpotSearchQuery } from "@shotgun/hooks/spot"

import { TraderType } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { perpsApiBaseUrl, spotApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import Loader from "./Loader"
import { Input } from "./ui"
import { Badge } from "./ui/Badge"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/Dialog"

const SearchBar = () => {
  const isDesktop = useIsDesktop()

  const [isLoading, setIsLoading] = useState(false)
  const [query, setQuery] = useState("")

  const isMacOS = typeof window !== "undefined" && navigator.userAgent.includes("Mac OS X")

  const id = useId()
  const router = useRouter()

  const [history, setHistory] = useLocalStorageState<{ address: string; type: TraderType }[]>(
    "search-history",
    { defaultValue: [] }
  )

  const searchBarRef = useRef<HTMLDivElement>(null)

  const debouncedInput = useDebounce(query, 500)

  const filteredHistory = useMemo(
    () => history.filter((entry) => entry.address.includes(query)),
    [history, query]
  )

  const shouldSearch = useMemo(
    () => debouncedInput !== "" && !filteredHistory.some((h) => h.address === debouncedInput),
    [debouncedInput, filteredHistory]
  )

  const spotQuery = useSpotSearchQuery(spotApiBaseUrl, shouldSearch ? debouncedInput : "")
  const perpsQuery = usePerpsSearchQuery(perpsApiBaseUrl, shouldSearch ? debouncedInput : "")
  const hyperliquidQuery = useHyperliquidSearchQuery(
    perpsApiBaseUrl,
    shouldSearch ? debouncedInput : ""
  )

  useEffect(() => {
    if ((perpsQuery.isLoading || spotQuery.isLoading || hyperliquidQuery.isLoading) && !isLoading) {
      setIsLoading(true)
    }

    if (!perpsQuery.isLoading && !spotQuery.isLoading && !hyperliquidQuery.isLoading && isLoading) {
      setIsLoading(false)
    }
  }, [isLoading, perpsQuery.isLoading, spotQuery.isLoading, hyperliquidQuery.isLoading])

  const [open, setOpen] = React.useState(false)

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

  return (
    <>
      <div ref={searchBarRef} onClick={(e) => e.stopPropagation()} className="relative">
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            {isDesktop ? (
              <button className="bg-foreground/[0.04] relative flex h-9 items-center gap-2 rounded-md px-3">
                <Search className="size-4" />
                <p className="text-muted-foreground mr-16 whitespace-nowrap">
                  Search for an address
                </p>

                <div className="text-muted-foreground pointer-events-none absolute inset-y-0 end-0 flex items-center justify-center pe-2">
                  <kbd className="text-muted-foreground/70 inline-flex h-5 max-h-full items-center rounded-sm bg-white/[0.02] px-1 font-[inherit] text-[0.625rem] font-medium">
                    {isMacOS ? "⌘K" : "Ctrl+K"}
                  </kbd>
                </div>
              </button>
            ) : (
              <div className="grid place-content-center">
                <Search className="size-4" />
              </div>
            )}
          </DialogTrigger>

          <DialogContent
            className="lg:h-[400px]"
            closeButton={false}
            width={isDesktop ? "md" : "mobile"}
          >
            <DialogHeader>
              <DialogTitle className="sr-only hidden">Search for an address</DialogTitle>
              <DialogDescription className="hidden"></DialogDescription>

              <div className="relative">
                <Input
                  id={id}
                  className="peer text-muted-foreground border-none! ps-9 pe-9"
                  placeholder="Search for an address"
                  inputClassname="placeholder:text-muted-foreground"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <div className="text-muted-foreground/80 pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 peer-disabled:opacity-50">
                  {isLoading ? <Loader size={16} /> : <Search size={16} aria-hidden="true" />}
                </div>

                <div className="text-muted-foreground absolute inset-y-0 end-0 z-30 flex items-center justify-center pe-2 lg:pointer-events-none">
                  {isDesktop ? (
                    <kbd className="text-muted-foreground inline-flex h-5 max-h-full items-center rounded-sm px-1 font-[inherit] text-[0.625rem] font-medium hover:bg-white/[0.02]">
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

            <DialogBody>
              {debouncedInput === "" || !shouldSearch ? (
                <div className="flex h-full flex-col gap-2">
                  {history.length !== 0 && (
                    <p className="text-muted-foreground/50">Recently Searched (Last 15 days)</p>
                  )}

                  <ul className="custom-scrollbar relative -mr-1 flex size-full flex-col gap-1 overflow-y-auto pr-1">
                    {filteredHistory.length === 0 ? (
                      <div className="grid size-full place-content-center">
                        <div className="text-muted-foreground/50 flex items-center gap-1">
                          <Info size={16} />
                          <p>No addresses searched lately</p>
                        </div>
                      </div>
                    ) : (
                      filteredHistory.map((entry, index) => (
                        <TraderCard
                          key={index}
                          address={entry.address}
                          traderType={entry.type}
                          volume={0} // TODO
                          hasOpenTrade={false}
                          history
                          onDelete={(e) => {
                            e.stopPropagation()
                            setHistory((prev) => [
                              ...prev.filter((e) => e.address !== entry.address),
                            ])
                          }}
                          onClick={() => {
                            router.push(
                              entry.type === TraderType.PERPS
                                ? "/perps/" + entry.address
                                : "/spot/" + entry.address
                            )
                            setOpen(false)
                          }}
                        />
                      ))
                    )}
                  </ul>
                </div>
              ) : (
                <ul className="custom-scrollbar relative -mr-1 flex size-full flex-col gap-1 overflow-y-auto pr-1">
                  {perpsQuery.data && (
                    <TraderCard
                      address={perpsQuery.data[0]?.wallet_address ?? ""}
                      traderType={TraderType.PERPS}
                      volume={0} // TODO
                      hasOpenTrade={false}
                      onDelete={(e) => {
                        e.stopPropagation()
                        setHistory((prev) => [
                          ...prev.filter((e) => e.address !== perpsQuery.data[0]?.wallet_address),
                        ])
                      }}
                      onClick={() => {
                        router.push(
                          "/perps/" +
                            perpsQuery.data[0]?.wallet_address +
                            "/" +
                            perpsQuery.data[0]?.protocol
                        )
                        setQuery("")
                        setHistory((prev) => [
                          ...prev,
                          {
                            address: perpsQuery.data[0]?.wallet_address ?? "",
                            type: TraderType.PERPS,
                          },
                        ])
                        setOpen(false)
                      }}
                    />
                  )}

                  {spotQuery.data && (
                    <TraderCard
                      address={spotQuery.data[0]?.wallet_address ?? ""}
                      traderType={TraderType.SPOT}
                      volume={0} // TODO
                      hasOpenTrade={false}
                      onDelete={(e) => {
                        e.stopPropagation()
                        setHistory((prev) => [
                          ...prev.filter((e) => e.address !== spotQuery.data[0]?.wallet_address),
                        ])
                      }}
                      onClick={() => {
                        router.push("/spot/" + spotQuery.data[0]?.wallet_address)
                        setQuery("")
                        setHistory((prev) => [
                          ...prev,
                          {
                            address: spotQuery.data[0]?.wallet_address ?? "",
                            type: TraderType.SPOT,
                          },
                        ])
                        setOpen(false)
                      }}
                    />
                  )}

                  {hyperliquidQuery.data && (
                    <TraderCard
                      address={hyperliquidQuery.data[0]?.wallet_address ?? ""}
                      traderType={TraderType.PERPS}
                      volume={0} // TODO
                      hasOpenTrade={false}
                      onDelete={(e) => {
                        e.stopPropagation()
                        setHistory((prev) => [
                          ...prev.filter(
                            (e) => e.address !== hyperliquidQuery.data[0]?.wallet_address
                          ),
                        ])
                      }}
                      onClick={() => {
                        router.push(
                          "/perps/" +
                            hyperliquidQuery.data[0]?.wallet_address +
                            `?protocol=${ProtocolKeys.HYPERLIQUID}`
                        )
                        setQuery("")
                        setHistory((prev) => [
                          ...prev,
                          {
                            address: hyperliquidQuery.data[0]?.wallet_address ?? "",
                            type: TraderType.PERPS,
                          },
                        ])
                        setOpen(false)
                      }}
                    />
                  )}

                  {!perpsQuery.data && !spotQuery.data && !hyperliquidQuery.data && !isLoading && (
                    <div className="grid size-full place-content-center">
                      <div className="text-muted-foreground/50 flex items-center gap-1">
                        <Info size={16} />
                        <p>No Address has been found</p>
                      </div>
                    </div>
                  )}
                </ul>
              )}
            </DialogBody>
          </DialogContent>
        </Dialog>
      </div>
    </>
  )
}

function TraderCard({
  address,
  onDelete,
  history = false,
  traderType,
  onClick,
}: {
  address: string
  volume: number
  hasOpenTrade: boolean
  onDelete: (e: React.MouseEvent<HTMLButtonElement>) => void
  traderType: TraderType
  history?: boolean
  onClick: () => void
}) {
  return (
    <li
      onClick={onClick}
      className="group flex cursor-pointer items-center justify-between rounded-md p-2 hover:bg-white/[0.03]"
    >
      <div className="flex items-start gap-[10px]">
        <div className={cn("bg-foreground/10 size-10 rounded-full")} />

        <div>
          <p>{formatAddress(address)}</p>
          <p className="text-muted-foreground">{formatAddress(address)}</p>
        </div>

        <Badge
          className={cn(
            "bg-foreground/[0.04]!",
            traderType === TraderType.PERPS ? "text-chart-2" : "text-chart-3!"
          )}
        >
          {traderType}
        </Badge>
      </div>

      {history && (
        <button onClick={onDelete} className="group hidden rounded-md p-1 group-hover:block">
          <X size={16} className="stroke-text-muted hover:stroke-destructive shrink-0" />
        </button>
      )}
    </li>
  )
}
export default SearchBar

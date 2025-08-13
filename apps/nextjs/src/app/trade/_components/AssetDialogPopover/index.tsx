import { useMemo, useState } from "react"
import { SearchIcon } from "lucide-react"

import { useHyperliquidAssets } from "../../perps/_hooks"
import { useDebounce } from "@shotgun/hooks"
import { useSpotSearchQuery } from "@shotgun/hooks/spot"
import { useTrendingTokensQuery } from "@shotgun/hooks/trending"

import MainTab from "~/components/MainTab"
import { Input } from "~/components/ui"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "~/components/ui/Dialog"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { TraderType } from "@shotgun/types"
import { TrendingTokenInfo } from "@shotgun/types/trending"

import { solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import PerpsSearchTable from "./PerpsSearchTable"
import SpotSearchTable from "./SpotSearchTable"

type Props = {
  selectedTab: TraderType
  onSelect?: (coin: string) => void
  children?: React.ReactNode
}

export default function AssetDialogPopover({ selectedTab, onSelect, children }: Props) {
  const [isOpen, setIsOpen] = useState(false)

  const [activeTab, setActiveTab] = useState(selectedTab)
  const [searchTerm, setSearchTerm] = useState("")

  const hyperliquidAssets = useHyperliquidAssets()
  const trendingTokensQuery = useTrendingTokensQuery(solanaApiBaseUrl, {
    timeframe: "5m",
    sortBy: "market_cap",
  })

  const [debouncedSearchTerm] = useDebounce(searchTerm, 500)

  const { data: spotSearchData, isLoading: isSpotSearchLoading } = useSpotSearchQuery(
    solanaApiBaseUrl,
    debouncedSearchTerm
  )

  const spotData = useMemo(() => {
    if (!debouncedSearchTerm) {
      return { data: trendingTokensQuery.data, isLoading: trendingTokensQuery.isLoading }
    }

    return { data: spotSearchData, isLoading: isSpotSearchLoading }
  }, [
    debouncedSearchTerm,
    spotSearchData,
    isSpotSearchLoading,
    trendingTokensQuery.data,
    trendingTokensQuery.isLoading,
  ])

  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>{children}</PopoverTrigger>
        <PopoverContent className="w-[900px]" align="start">
          <div className="px-4 pt-4 pb-2">
            <Input
              disabled={activeTab === TraderType.SPOT}
              prefix={<SearchIcon className="size-4" />}
              placeholder={
                activeTab === TraderType.SPOT ? "Temporarily Unavailable" : "Search for Token or CA"
              }
              value={searchTerm}
              inputClassname="placeholder:text-foreground-tertiary"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="w-full border-b">
            <MainTab
              activeTab={activeTab}
              role="trade-search-tab"
              className="w-fit"
              tabs={[
                { value: TraderType.SPOT, label: "Spot" },
                { value: TraderType.PERPS, label: "Perps" },
              ]}
              onChange={(tab) => setActiveTab(tab)}
            />
          </div>

          {activeTab === TraderType.PERPS ? (
            <PerpsSearchTable
              className="h-[400px]"
              data={hyperliquidAssets}
              searchTerm={searchTerm}
              onSelect={onSelect}
              onClose={() => setIsOpen(false)}
            />
          ) : (
            <SpotSearchTable
              className="h-[400px]"
              tableData={spotData.data as TrendingTokenInfo[]}
              isLoading={spotData.isLoading}
              onClose={() => setIsOpen(false)}
            />
          )}
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent width="mobile">
        <DialogTitle className="sr-only">Select Asset</DialogTitle>
        <div className="px-4 pt-12 pb-2">
          <Input
            prefix={<SearchIcon className="size-4" />}
            placeholder="Search for Token or CA"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="w-full border-b">
          <MainTab
            activeTab={activeTab}
            className="w-fit"
            tabs={[
              { value: TraderType.SPOT, label: "Spot" },
              { value: TraderType.PERPS, label: "Perps" },
            ]}
            onChange={(tab) => setActiveTab(tab)}
          />
        </div>

        {activeTab === TraderType.PERPS ? (
          <PerpsSearchTable
            data={hyperliquidAssets}
            searchTerm={searchTerm}
            onSelect={onSelect}
            onClose={() => setIsOpen(false)}
          />
        ) : (
          <SpotSearchTable
            tableData={spotData.data as TrendingTokenInfo[]}
            isLoading={spotData.isLoading}
            onClose={() => setIsOpen(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

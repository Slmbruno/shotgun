import { useMemo, useState } from "react"
import { SearchIcon } from "lucide-react"

import { useHyperliquidAssets } from "../../perps/_hooks"
import { useTrendingTokensQuery } from "@shotgun/hooks/trending"

import MainTab from "~/components/MainTab"
import { Input } from "~/components/ui"
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "~/components/ui/Drawer"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { TraderType } from "@shotgun/types"

import { trenchesApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import PerpsSearchTable from "./PerpsSearchTable"
import SpotSearchTable from "./SpotSearchTable"

type Props = {
  selectedTab: TraderType
  children?: React.ReactNode
}

export default function AssetDialogPopover({ selectedTab, children }: Props) {
  const [isOpen, setIsOpen] = useState(false)

  const [activeTab, setActiveTab] = useState(selectedTab)
  const [searchTerm, setSearchTerm] = useState("")

  const hyperliquidAssets = useHyperliquidAssets()
  const trendingTokensQuery = useTrendingTokensQuery(trenchesApiBaseUrl, {
    timeframe: "5m",
    sortBy: "market_cap",
  })

  // const [debouncedSearchTerm] = useDebounce(searchTerm, 500)

  // const { data: spotSearchData, isLoading: isSpotSearchLoading } = useSpotSearchQuery(
  //   solanaApiBaseUrl,
  //   debouncedSearchTerm
  // )

  const spotData = useMemo(() => {
    // TODO: remove when search is implemented
    // if (!debouncedSearchTerm) {
    return { data: trendingTokensQuery.data, isLoading: trendingTokensQuery.isLoading }
    // }

    // return { data: spotSearchData, isLoading: isSpotSearchLoading }
  }, [trendingTokensQuery.data, trendingTokensQuery.isLoading])

  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>{children}</PopoverTrigger>
        <PopoverContent className="h-[500px] w-[900px]" align="start">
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
              data={hyperliquidAssets}
              searchTerm={searchTerm}
              onClose={() => setIsOpen(false)}
            />
          ) : (
            <SpotSearchTable
              tableData={spotData.data}
              isLoading={spotData.isLoading}
              onClose={() => setIsOpen(false)}
            />
          )}
        </PopoverContent>
      </Popover>
    )
  }

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>
      <DrawerContent className="h-[calc(100dvh-15%)]">
        <DrawerTitle className="sr-only">Select Asset</DrawerTitle>
        <div className="px-4 pt-5 pb-2">
          <Input
            prefix={<SearchIcon className="size-4" />}
            placeholder={
              activeTab === TraderType.SPOT ? "Temporarily Unavailable" : "Search for Token or CA"
            }
            value={searchTerm}
            disabled={activeTab === TraderType.SPOT}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="w-full border-b">
          <MainTab
            activeTab={activeTab}
            role="trade-search-tab-mobile"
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
            onClose={() => setIsOpen(false)}
          />
        ) : (
          <SpotSearchTable
            tableData={spotData.data}
            isLoading={spotData.isLoading}
            onClose={() => setIsOpen(false)}
          />
        )}
      </DrawerContent>
    </Drawer>
  )
}

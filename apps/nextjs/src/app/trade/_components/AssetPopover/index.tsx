import { useMemo, useState } from "react"
import { SearchIcon } from "lucide-react"

import { useTrendingTokensQuery } from "@shotgun/hooks/trending"

import MainTab from "~/components/MainTab"
import { Input } from "~/components/ui"
import { PopoverContent } from "~/components/ui/Popover"

import { TraderType } from "@shotgun/types"

import { solanaApiBaseUrl } from "~/constants"
import { useFavoriteAssets, useHyperliquidMetaQuery } from "../../perps/page.client"
import PerpsSearchTable from "./PerpsSearchTable"
import SpotSearchTable from "./SpotSearchTable"

type Props = {
  selectedTab: TraderType
  onSelect?: (coin: string) => void
  onClose: () => void
}

const AssetsPopoverContent = ({ selectedTab, onSelect, onClose }: Props) => {
  const [activeTab, setActiveTab] = useState(selectedTab)
  const [searchTerm, setSearchTerm] = useState("")

  const [favoriteAssets] = useFavoriteAssets()

  const hyperliquidMetaQuery = useHyperliquidMetaQuery()
  const { data: tableData, isLoading } = useTrendingTokensQuery(solanaApiBaseUrl, "5m")

  const perpsData = useMemo(() => {
    if (!hyperliquidMetaQuery.data) return []

    return hyperliquidMetaQuery.data
      .filter((entry) => {
        return !entry.isDelisted && entry.name.toLowerCase().includes(searchTerm.toLowerCase())
      })
      .map((entry) => ({ ...entry, isFavorite: favoriteAssets.includes(entry.name) }))
      .sort((a, b) => {
        if (a.isFavorite && !b.isFavorite) {
          return -1
        }

        if (!a.isFavorite && b.isFavorite) {
          return 1
        }

        return Number(b.oraclePx) - Number(a.oraclePx)
      })
  }, [favoriteAssets, hyperliquidMetaQuery.data, searchTerm])

  const spotData = useMemo(() => {
    const searchTermLower = searchTerm.toLowerCase()

    if (!searchTermLower) return tableData

    return tableData?.filter((entry) => {
      return (
        entry.metadata.symbol.toLowerCase().includes(searchTermLower) ||
        entry.metadata.name.toLowerCase().includes(searchTermLower) ||
        entry.address.toLowerCase().includes(searchTermLower)
      )
    })
  }, [tableData, searchTerm])

  return (
    <PopoverContent className="w-[830px]" align="start">
      <div className="px-4 pt-4 pb-2">
        <Input
          prefix={<SearchIcon className="size-4" />}
          placeholder="Search for Token or CA"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="border-border w-full border-b">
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
        <PerpsSearchTable data={perpsData} onSelect={onSelect} onClose={onClose} />
      ) : (
        <SpotSearchTable tableData={spotData ?? []} isLoading={isLoading} onClose={onClose} />
      )}
    </PopoverContent>
  )
}

export default AssetsPopoverContent

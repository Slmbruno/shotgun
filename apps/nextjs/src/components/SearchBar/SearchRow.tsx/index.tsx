import React from "react"

import { SearchHistory, SearchHistoryItem } from ".."
import TokenRow from "./TokenRow"
import { TraderRow } from "./TraderRow"

type Props = {
  entry: SearchHistoryItem
  handleOpenChange: () => void
  setHistory: React.Dispatch<React.SetStateAction<SearchHistory>>
  className?: string
}

const SearchRow = ({ entry, handleOpenChange, setHistory, className }: Props) => {
  const item = entry

  if (item.type === "wallet") {
    return (
      <TraderRow
        className={className}
        key={item.data.wallet + item.data.protocol}
        data={item.data}
        onClose={handleOpenChange}
        setHistory={setHistory}
      />
    )
  }

  return (
    <TokenRow
      className={className}
      tokenData={item.data}
      key={item.data.metadata.address}
      setHistory={setHistory}
      onClose={handleOpenChange}
    />
  )
}

export default SearchRow

import React from "react"

import { SearchHistory, SearchHistoryItem } from ".."
import TokenRow from "./TokenRow"
import { TraderRow } from "./TraderRow"

type Props = {
  entry: SearchHistoryItem
  handleOpenChange: () => void
  setHistory: React.Dispatch<React.SetStateAction<SearchHistory>>
}

const SearchRow = ({ entry, handleOpenChange, setHistory }: Props) => {
  const item = entry

  if (item.type === "wallet") {
    return (
      <TraderRow
        key={item.data.wallet + item.data.protocol}
        data={item.data}
        onClose={handleOpenChange}
        setHistory={setHistory}
      />
    )
  }

  return (
    <TokenRow
      tokenData={item.data}
      key={item.data.metadata.address}
      setHistory={setHistory}
      onClose={handleOpenChange}
    />
  )
}

export default SearchRow

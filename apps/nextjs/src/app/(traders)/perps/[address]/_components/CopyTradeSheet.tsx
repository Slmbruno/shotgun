import React from "react"

import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "~/components/ui/Sheet"

import { TraderStats } from "@shotgun/types"
import { Spot } from "@shotgun/types/spot"

import CopyTradeForm from "./CopyTradeForm"

type Props = {
  data?: TraderStats | Spot
  icon?: boolean
  title?: string
  children: React.ReactNode
}

const CopyTradeSheet = ({ data, children, title = "Copy Trader" }: Props) => {
  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="flex w-full flex-col lg:w-3/4">
        <SheetTitle className="flex items-center gap-2 font-bold">{title}</SheetTitle>

        <CopyTradeForm address={data?.wallet_address} />
      </SheetContent>
    </Sheet>
  )
}

export default CopyTradeSheet

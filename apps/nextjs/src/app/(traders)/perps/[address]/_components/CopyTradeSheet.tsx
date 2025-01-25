import React from "react"
import { Zap } from "lucide-react"

import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "~/components/ui/Sheet"

import { TraderStats } from "@shotgun/types"

import { Spot } from "~/app/(traders)/spots/types"
import CopyTradeForm from "./CopyTradeForm"

type Props = {
  data?: TraderStats | Spot
  icon?: boolean
  title?: string
  children: React.ReactNode
}

const CopyTradeSheet = ({ data, children, title = "Copy Trade" }: Props) => {
  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="flex flex-col">
        <SheetTitle className="flex items-center gap-2 bg-white/[0.02] font-bold">
          <Zap size={16} className="fill-[#E4B765] stroke-[#E4B765]" />
          {title}
        </SheetTitle>

        <CopyTradeForm address={data?.wallet_address} />
      </SheetContent>
    </Sheet>
  )
}

export default CopyTradeSheet

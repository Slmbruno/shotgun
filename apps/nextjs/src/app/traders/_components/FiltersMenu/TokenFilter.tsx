import React, { useState } from "react"
import { ChevronUp } from "lucide-react"

import { Image, Input } from "~/components/ui"
import DatePicker from "~/components/ui/DatePicker"

import { PerpToken } from "@shotgun/types/perps"

type Props = {
  token: PerpToken
}

const TokenFilter = ({ token }: Props) => {
  const [expanded, setExpanded] = useState(false)

  return (
    <div>
      <button
        className="flex w-full items-center justify-between px-4 py-2"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <Image src={token.image ?? undefined} alt="" className="size-5 rounded-full" />
          <p>{token.denom}</p>
        </div>

        <ChevronUp className="stroke-foreground-tertiary hover:stroke-white" />
      </button>

      {expanded && (
        <div className="space-y-2">
          <div className="flex w-full items-center justify-between gap-4 pr-4 pl-8">
            <p>Market Cap</p>
            <div className="flex w-[200px] items-center gap-2">
              <Input className="flex-1" suffix="$" placeholder="Min" inputClassname="text-right" />
              <Input className="flex-1" suffix="$" placeholder="Max" inputClassname="text-right" />
            </div>
          </div>

          <div className="flex w-full items-center justify-between gap-4 pr-4 pl-8">
            <p>Amount</p>
            <div className="flex w-[200px] items-center gap-2">
              <Input className="flex-1" suffix="$" placeholder="Min" inputClassname="text-right" />
              <Input className="flex-1" suffix="$" placeholder="Max" inputClassname="text-right" />
            </div>
          </div>

          <div className="flex w-full items-center justify-between gap-4 pr-4 pl-8">
            <p>From</p>
            <DatePicker />
          </div>

          <div className="flex w-full items-center justify-between gap-4 pr-4 pl-8">
            <p>To</p>
            <DatePicker />
          </div>
        </div>
      )}
    </div>
  )
}

export default TokenFilter

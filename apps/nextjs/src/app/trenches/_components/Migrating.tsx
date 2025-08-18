import React from "react"
import { ChevronsRight } from "lucide-react"

import { Image } from "~/components/ui"

import { MarketInfo } from "@shotgun/types/trenches"
import { cn } from "@shotgun/utils"

const Migrating = ({ marketData, className }: { marketData: MarketInfo; className?: string }) => {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Image alt="" src={marketData.image} className="left-0 size-3 shrink-0 rounded-full" />

      <div>
        <ChevronsRight className="size-3 stroke-[url(#grad)]" />

        <svg width="0" height="0">
          <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E2AC4B" />
              <stop offset="50%" stopColor="#E1BA86" />
              <stop offset="100%" stopColor="#B27520" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <Image alt="" src={marketData.graduatedImage} className="size-3 shrink-0 rounded-full" />
    </div>
  )
}

export default Migrating

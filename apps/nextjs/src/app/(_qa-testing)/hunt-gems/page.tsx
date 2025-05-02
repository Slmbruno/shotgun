"use client"

import React, { useState } from "react"
import { Zap } from "lucide-react"

import Gems from "./_components/Gems"
import { Input } from "~/components/ui"

import mockdata from "./mockdata.json"
import { Gem } from "./types"

const HuntGems = () => {
  const [buyAmount, setBuyAmount] = useState(0.1)

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl">Hunt Gems</h1>
          <p className="text-muted-foreground">Real-time feed of new and graduating tokens</p>
        </div>

        <div className="flex w-36 rounded-lg shadow-xs shadow-black/5">
          <span className="border-border bg-background text-muted-foreground -z-10 inline-flex items-center gap-1 rounded-s-lg border px-3 text-sm">
            <Zap className="size-3 fill-yellow-400 stroke-yellow-400" />
            BUY
          </span>

          <Input
            value={buyAmount}
            onChange={(e) => setBuyAmount(Number(e.target.value))}
            className="-ms-px rounded-s-none shadow-none"
            placeholder="0.1"
            type="number"
          />
        </div>
      </div>
      <div className="flex gap-6">
        <Gems title="New Creations" data={mockdata.new.pools as Gem[]} buyAmount={buyAmount} />
        <Gems
          title="Graduating Soon"
          data={mockdata.aboutToGraduate.pools as Gem[]}
          buyAmount={buyAmount}
        />
        <Gems title="Graduated" data={mockdata.graduated.pools as Gem[]} buyAmount={buyAmount} />
      </div>
    </div>
  )
}

export default HuntGems

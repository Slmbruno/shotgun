"use client"

import React from "react"
import { BookmarkX, ChevronDown, Crosshair, List, Volume2 } from "lucide-react"

import Gems from "./_components/Gems"
import { Button } from "~/components/ui"
import WalletsDropdown from "~/components/WalletsDropdown"

import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import mockdata from "./mockdata.json"
import { Gem } from "./types"

const HuntGems = () => {
  return (
    <div className="mx-auto flex size-full flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl">Trenches</h1>

        <div className="flex items-center gap-4">
          <Button variant="outline" className="gap-2">
            <List className="size-4" />
            Display
            <ChevronDown className="size-4" />
          </Button>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon">
              <BookmarkX className="size-4" />
            </Button>

            <Button variant="ghost" size="icon">
              <Volume2 className="size-4" />
            </Button>

            <Button variant="ghost" size="icon">
              <Crosshair className="size-4" />
            </Button>
          </div>

          <WalletsDropdown />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 gap-5">
        <Gems
          title="New Pairs"
          pageKey={TPageKey.TRENCHES_NEW}
          data={mockdata.new.pools as Gem[]}
        />
        <Gems
          title="Graduating"
          pageKey={TPageKey.TRENCHES_GRADUATING}
          data={mockdata.aboutToGraduate.pools as Gem[]}
        />
        <Gems
          title="Graduated"
          pageKey={TPageKey.TRENCHES_GRADUATED}
          data={mockdata.graduated.pools as Gem[]}
        />
      </div>
    </div>
  )
}

export default HuntGems

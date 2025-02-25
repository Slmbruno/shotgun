import React from "react"
import { Filter } from "lucide-react"

import { FeatureEnabled } from "./FeatureEnabled"
import { Button, Input, Separator } from "./ui"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover"

const MinMaxPopver = ({ title }: { title: string }) => {
  return (
    <div className="flex items-center gap-1">
      <p>{title}</p>

      <FeatureEnabled featureFlag="QA_TESTING">
        <Popover>
          <PopoverTrigger>
            <Filter size={12} className="stroke-text-muted hover:stroke-white" />
          </PopoverTrigger>

          <PopoverContent className="p-3">
            <div className="flex items-center gap-2">
              <Input placeholder="Min." value="" />
              <p>to</p>
              <Input placeholder="Max." value="" />
            </div>

            <Separator className="my-2" />

            <div className="flex gap-4">
              <Button size="sm" className="w-full" variant="outline">
                Reset
              </Button>
              <Button size="sm" className="w-full">
                Apply
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </FeatureEnabled>
    </div>
  )
}

export default MinMaxPopver

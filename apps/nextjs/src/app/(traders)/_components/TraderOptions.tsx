import { EllipsisVertical, Eye, OctagonX } from "lucide-react"

import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

const TraderOptions = () => {
  return (
    <FeatureEnabled featureFlag="QA_TESTING">
      <Popover>
        <PopoverTrigger className="p-1">
          <EllipsisVertical size={16} className="stroke-white/30 group-hover:stroke-text" />
        </PopoverTrigger>

        <PopoverContent align="end">
          <button className="flex w-full items-center gap-2 px-3 py-2 hover:bg-white/[0.05]">
            <OctagonX size={16} className="stroke-white/30 group-hover:stroke-text" />
            <p>Blacklist</p>
          </button>
          <button className="flex w-full items-center gap-2 px-3 py-2 hover:bg-white/[0.05]">
            <Eye size={16} className="stroke-white/30 group-hover:stroke-text" />
            <p>Mark as seen</p>
          </button>
        </PopoverContent>
      </Popover>
    </FeatureEnabled>
  )
}

export default TraderOptions

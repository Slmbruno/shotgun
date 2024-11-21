import React from "react"
import { LucideIcon } from "lucide-react"

import { cn } from "~/utils"

type Props = {
  title: string
  children: React.ReactNode
  Icon?: LucideIcon
  className?: string
}

function ExpandableCard({ className = "", title, children, Icon }: Props) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-clip rounded-xl border border-border-secondary bg-white/[0.02]",
        className
      )}
    >
      <header className="flex cursor-pointer items-center justify-between bg-gradient-to-r from-[rgba(255,255,255,0.04)] to-[rgba(255,255,255,0.1)] px-4 py-2 hover:bg-white/5">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="size-4 stroke-[#777E8C]" />}

          {title}
        </div>
      </header>

      <div className="min-h-0 flex-1">{children}</div>
    </div>
  )
}

export default ExpandableCard

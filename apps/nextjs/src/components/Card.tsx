import React from "react"
import { LucideIcon } from "lucide-react"

import { cn } from "@shotgun/utils"

type Props = {
  title: string
  children: React.ReactNode
  Icon?: LucideIcon
  className?: string
}

function Card({ className = "", title, children, Icon }: Props) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-clip rounded-xl border border-white/[0.03] bg-white/[0.03]",
        className
      )}
    >
      <header className="flex items-center justify-between border-b border-white/[0.03] px-4 py-[14px]">
        <div className="flex items-center gap-2">
          {Icon && <Icon className="size-4 stroke-muted-foreground" />}

          <p>{title}</p>
        </div>
      </header>

      <div className="min-h-0 flex-1">{children}</div>
    </div>
  )
}

export default Card

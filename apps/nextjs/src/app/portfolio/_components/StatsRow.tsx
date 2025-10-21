import React from "react"

import { Skeleton } from "~/components/ui"

interface StatsRowProps {
  label: React.ReactNode
  value: React.ReactNode
  isLoading: boolean
}

export const StatsRow = ({ label, value, isLoading }: StatsRowProps) => {
  return (
    <div className="flex flex-col gap-1">
      <div className="text-foreground-tertiary text-xs">{label}</div>

      {isLoading ? <Skeleton className="flex h-5 w-32" /> : value}
    </div>
  )
}

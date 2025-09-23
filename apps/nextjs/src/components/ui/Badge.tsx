import type { VariantProps } from "class-variance-authority"
import * as React from "react"
import { cva } from "class-variance-authority"

import { cn } from "@shotgun/utils"

const badgeVariants = cva(
  "flex items-center justify-center gap-0.5 rounded text-xs font-medium whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        primary: "bg-primary/10 text-primary",
        secondary: "bg-secondary/10 text-foreground-secondary",
        alert: "bg-alert/10 text-alert-foreground",
        positive: "bg-positive/10 text-positive",
        destructive: "bg-destructive/10 text-destructive",
        chart2: "bg-primary/10 text-primary",
        outline: "text-foreground-secondary border",
      },
      size: {
        sm: "px-1.5 py-0.5",
        default: "px-2 py-1",
        lg: "p-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant, size }), className)} {...props} />
}

export { Badge, badgeVariants }

"use client"

import type { VariantProps } from "class-variance-authority"
import React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva } from "class-variance-authority"

import { cn } from "@shotgun/utils"

const buttonVariants = cva(
  "focus-visible:ring-ring ring-offset-background inline-flex items-center justify-center rounded-md font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-hidden disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "from-primary to-primary/80 text-background text-primary-foreground bg-gradient-to-b hover:opacity-90",
        secondary:
          "from-secondary to-secondary/80 text-secondary-foreground bg-gradient-to-b hover:opacity-90",
        "secondary/80":
          "from-secondary to-secondary/80 bg-gradient-to-b opacity-80 hover:opacity-90",
        destructive:
          "from-destructive to-destructive/80 text-primary-foreground bg-gradient-to-b hover:opacity-90",
        outline: "hover:bg-accent border",
        ghost: "hover:bg-foreground/[0.03] text-foreground-secondary",
        link: "underline-offset-4 hover:underline",
        positive: "bg-positive hover:opacity-90",
        alert: "from-alert to-alert/80 bg-gradient-to-b hover:opacity-90",
        execution: "bg-foreground/10 hover:bg-foreground/20",
        filter: "bg-border/50 hover:bg-foreground/10 text-foreground-secondary border",
      },
      size: {
        default: "h-9 gap-2 px-4 py-2",
        xs: "h-7 gap-1 rounded-xs px-3 py-1",
        sm: "h-8 gap-1.5 px-3 py-2",
        lg: "h-12 px-8 py-2",
        icon: "size-9 p-2",
        iconSmall: "size-7 p-1.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = ({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps & React.RefAttributes<HTMLButtonElement>) => {
  const Comp = asChild ? Slot : "button"

  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export default Button
export { buttonVariants }

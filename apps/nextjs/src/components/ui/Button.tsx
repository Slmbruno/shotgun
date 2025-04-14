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
          "bg-[linear-gradient(180deg,#6D89F9_0%,rgba(109,137,249,0.8)_100%),linear-gradient(360deg,rgba(244,244,244,0.02)_0%,rgba(244,244,244,0.04)_100%)] hover:opacity-90",
        secondary:
          "bg-[linear-gradient(180deg,#4E5780_0%,rgba(78,87,128,0.8)_100%)] hover:opacity-90",
        destructive:
          "bg-[linear-gradient(180deg,#E64457_0%,rgba(230,68,87,0.8)_100%)] hover:opacity-90",
        outline: "border-foreground/20 hover:bg-hover-secondary border",
        ghost: "hover:bg-foreground/[0.03]",
        link: "underline-offset-4 hover:underline",
        positive:
          "bg-[linear-gradient(180deg,#31B869_0%,rgba(49,184,105,0.8)_100%)] hover:opacity-90",
      },
      size: {
        default: "h-9 gap-2 px-4 py-2",
        sm: "h-8 px-3 py-2",
        lg: "h-12 px-8 py-2",
        icon: "size-9 p-2",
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

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"

    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    )
  }
)
Button.displayName = "Button"

export default Button
export { buttonVariants }

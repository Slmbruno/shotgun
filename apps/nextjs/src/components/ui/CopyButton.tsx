// Dependencies: pnpm install lucide-react @radix-ui/react-tooltip

"use client"

import React, { MouseEvent, useState } from "react"
import { Check, Copy } from "lucide-react"

import { cn } from "@shotgun/utils"

import { Tooltip, TooltipContent, TooltipTrigger } from "./Tooltip"

type Props = {
  text: string
  size?: number
  className?: string
}

const CopyButton = React.forwardRef<HTMLButtonElement, Props>(
  ({ text, size = 16, className }, ref) => {
    const [copied, setCopied] = useState(false)

    const handleCopy = async (e: MouseEvent<HTMLButtonElement, globalThis.MouseEvent>) => {
      e.stopPropagation()
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }

    return (
      <div className="relative">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              ref={ref}
              onClick={(e) => handleCopy(e)}
              className={cn(
                "focus-visible:outline-ring/70 text-foreground-tertiary hover:text-foreground-tertiary focus-visible:text-foreground flex h-full items-center justify-center rounded-e-lg border border-transparent outline-offset-2 transition-colors focus-visible:outline-2 disabled:pointer-events-none disabled:cursor-not-allowed",
                className
              )}
              aria-label={copied ? "Copied" : "Copy to clipboard"}
              disabled={copied}
            >
              <div
                className={cn(
                  "transition-all",
                  copied ? "scale-100 opacity-100" : "scale-0 opacity-0"
                )}
              >
                <Check
                  className="stroke-emerald-500"
                  size={size}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </div>
              <div
                className={cn(
                  "absolute transition-all",
                  copied ? "scale-0 opacity-0" : "scale-100 opacity-100"
                )}
              >
                <Copy size={size} strokeWidth={2} aria-hidden="true" />
              </div>
            </button>
          </TooltipTrigger>

          <TooltipContent>Copy to clipboard</TooltipContent>
        </Tooltip>
      </div>
    )
  }
)

CopyButton.displayName = "CopyButton"

export default CopyButton

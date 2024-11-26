// Dependencies: pnpm install lucide-react @radix-ui/react-tooltip

"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"

import { cn } from "~/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "./Tooltip"

type Props = {
  text: string
}

const CopyButton = ({ text }: Props) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="relative">
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            onClick={handleCopy}
            className="text-muted-foreground/80 hover:text-foreground focus-visible:text-foreground focus-visible:outline-ring/70 flex h-full w-9 items-center justify-center rounded-e-lg border border-transparent outline-offset-2 transition-colors focus-visible:outline focus-visible:outline-2 disabled:pointer-events-none disabled:cursor-not-allowed"
            aria-label={copied ? "Copied" : "Copy to clipboard"}
            disabled={copied}
          >
            <div
              className={cn(
                "transition-all",
                copied ? "scale-100 opacity-100" : "scale-0 opacity-0"
              )}
            >
              <Check className="stroke-emerald-500" size={16} strokeWidth={2} aria-hidden="true" />
            </div>
            <div
              className={cn(
                "absolute transition-all",
                copied ? "scale-0 opacity-0" : "scale-100 opacity-100"
              )}
            >
              <Copy size={16} strokeWidth={2} aria-hidden="true" />
            </div>
          </button>
        </TooltipTrigger>

        <TooltipContent className="border-input bg-popover text-muted-foreground border px-2 py-1 text-xs">
          Copy to clipboard
        </TooltipContent>
      </Tooltip>
    </div>
  )
}

export default CopyButton

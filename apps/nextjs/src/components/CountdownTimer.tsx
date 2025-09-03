import { Timer } from "lucide-react"

import { cn } from "@shotgun/utils"

import { useCountdownTimerContext } from "~/context/CountdownTimerContext"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/Tooltip"

const CountdownTimer = () => {
  const { timeLeft, isActive, formatTime } = useCountdownTimerContext()

  if (!isActive || timeLeft <= 0) return null

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              "flex cursor-help items-center gap-2 rounded-md bg-orange-500/10 px-3 py-2 text-sm font-medium text-orange-600 dark:text-orange-400"
            )}
          >
            <Timer size={16} />
            <span>{formatTime(timeLeft)}</span>
          </div>
        </TooltipTrigger>

        <TooltipContent>
          <p>
            Deposit and make first trade on Solana before time runs out to unlock additional
            cashback
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export default CountdownTimer

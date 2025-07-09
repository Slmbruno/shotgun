import React from "react"
import { Settings, Zap } from "lucide-react"

import CopyTradeForm from "../[address]/[protocol]/_components/CopyTradeForm"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Button } from "~/components/ui"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "~/components/ui/Sheet"

import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

const FlashBuySheet = () => {
  const flashBuy = useAccountStore((s) => s.flashBuy)
  const { toggleFlashBuy } = useAccountStore((s) => s.actions)
  const isDesktop = useIsDesktop()

  if (isDesktop)
    return (
      <FeatureEnabled featureFlag="QA_TESTING">
        <Sheet>
          <div className="inline-flex -space-x-px divide-x divide-white/5 rounded-lg rtl:space-x-reverse">
            <Button
              size="sm"
              variant="ghost"
              onClick={toggleFlashBuy}
              className={cn(
                "flex gap-2 rounded-none shadow-none first:rounded-s-lg last:rounded-e-lg focus-visible:z-10",
                flashBuy
                  ? "bg-[#E4B765]/5 text-[#E4B765]"
                  : "bg-white/[0.02]! hover:bg-white/[0.04]!"
              )}
            >
              <Zap size={16} className={cn("stroke-[#E4B765]", { "fill-[#E4B765]": flashBuy })} />
              Flash Copy
            </Button>

            <SheetTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "size-8 rounded-none shadow-none first:rounded-s-lg last:rounded-e-lg focus-visible:z-10",
                  flashBuy
                    ? "bg-[#E4B765]/5 text-[#E4B765]"
                    : "bg-white/[0.02]! hover:bg-white/[0.04]!"
                )}
              >
                <Settings size={16} className="shrink-0 stroke-white" />
              </Button>
            </SheetTrigger>
          </div>

          <SheetContent className="flex h-full flex-col">
            <SheetTitle className="flex items-center gap-2 bg-white/[0.02] font-bold">
              <Zap size={16} className="fill-[#E4B765] stroke-[#E4B765]" />
              Flash Buy Settings
            </SheetTitle>

            <CopyTradeForm showAddress={false} />
          </SheetContent>
        </Sheet>
      </FeatureEnabled>
    )

  return (
    <FeatureEnabled featureFlag="QA_TESTING">
      <button onClick={toggleFlashBuy} className={cn("p-2", flashBuy ? "text-[#E4B765]" : "")}>
        <Zap size={16} className={cn("stroke-[#E4B765]", { "fill-[#E4B765]": flashBuy })} />
      </button>
    </FeatureEnabled>
  )
}

export default FlashBuySheet

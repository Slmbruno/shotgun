import React, { useState } from "react"
import * as hl from "@nktkas/hyperliquid"
import { useMutation } from "@tanstack/react-query"
import { ChevronDown, Loader } from "lucide-react"
import { toast } from "sonner"

import { useExchangeClient } from "~/app/trade/perps/_hooks"

import { Slider } from "~/components/ui"
import Button from "~/components/ui/Button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

const LEVERAGE_TICKS_MAP: Record<number, number[]> = {
  3: [1, 2, 3],
  5: [1, 2, 3, 4, 5],
  10: [1, 2, 4, 6, 8, 10],
  20: [1, 5, 10, 15, 20],
  25: [1, 5, 10, 15, 20, 25],
  40: [1, 10, 20, 30, 40],
}

const Content = ({
  leverage,
  maxLeverage,
  assetId,
  leverageType,
  onClose,
}: {
  leverage?: number
  maxLeverage: number
  assetId: number
  leverageType?: hl.WsActiveAssetData["leverage"]["type"]
  onClose: () => void
}) => {
  const [selectedLeverage, setSelectedLeverage] = useState<number | undefined>()

  const exchangeClientQuery = useExchangeClient()

  const updateLeverageMutation = useMutation({
    mutationFn: async (args: hl.UpdateLeverageParameters) => {
      if (!exchangeClientQuery.data) {
        return
      }

      const updateLeverageResponse = exchangeClientQuery.data.updateLeverage(args)

      toast.promise(updateLeverageResponse, {
        loading: "Updating leverage...",
        success: "Leverage updated",
        error: "There was an error adjusting leverage",
      })

      return updateLeverageResponse
    },
    onSuccess: () => onClose(),
  })

  const derivedLeverage = selectedLeverage ?? leverage

  const handleSubmit = () => {
    if (!selectedLeverage) return

    updateLeverageMutation.mutate({
      asset: assetId,
      isCross: leverageType === "cross",
      leverage: selectedLeverage,
    })
  }

  return (
    <form
      className="w-full p-2"
      onSubmit={(e) => {
        e.preventDefault()
        handleSubmit()
      }}
    >
      {derivedLeverage && (
        <div className="relative z-10 mb-6 w-full px-1">
          <Slider
            className="pb-8"
            defaultValue={[derivedLeverage]}
            onValueChange={(v) => setSelectedLeverage(v[0])}
            max={maxLeverage}
            min={1}
            step={Math.max(1, Math.floor(maxLeverage / 50))}
            onKeyDown={(e) => {
              e.preventDefault()
              if (e.key === "Enter") {
                handleSubmit()
              }
            }}
          />
          <div className="absolute inset-0 -z-10 mt-4 flex justify-between px-1">
            {/* TODO: ocd - some ticks might not be perfectly aligned with the slider values */}
            {(LEVERAGE_TICKS_MAP[maxLeverage] ?? [1, maxLeverage]).map((tick) => (
              <div className="text-foreground-tertiary text-xs" key={tick}>
                {tick}x
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-foreground-tertiary mb-5 text-xs">
        Leverage: <span className="text-foreground font-semibold">{derivedLeverage}x</span>
      </p>

      <Button className="w-full" disabled={updateLeverageMutation.isPending || !selectedLeverage}>
        {!selectedLeverage ? (
          "Set Leverage"
        ) : (
          <>Confirm {updateLeverageMutation.isPending && <Loader size={16} />}</>
        )}
      </Button>
    </form>
  )
}

export default function LeverageDialog({
  leverage,
  maxLeverage,
  assetId,
  leverageType,
}: {
  leverage?: number
  maxLeverage: number
  assetId: number
  leverageType?: hl.WsActiveAssetData["leverage"]["type"]
}) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="text-xs" size={"sm"}>
          Leverage <span className="font-semibold">{leverage}x</span>
          <ChevronDown className="h-3 w-3" />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader className="mb-5">
          <DialogTitle>Adjust Leverage</DialogTitle>
          <DialogDescription>
            Adjust your leverage to manage your exposure. Higher leverage increases both potential
            profits and risks.
          </DialogDescription>
        </DialogHeader>
        <Content
          leverage={leverage}
          maxLeverage={maxLeverage}
          assetId={assetId}
          leverageType={leverageType}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

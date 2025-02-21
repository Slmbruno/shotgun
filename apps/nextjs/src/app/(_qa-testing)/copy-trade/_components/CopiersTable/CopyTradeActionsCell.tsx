import React, { useState } from "react"
import { AlertTriangle, Edit, Ellipsis, Pause, Play, X } from "lucide-react"
import { toast } from "sonner"

import CopierSheet from "~/app/(traders)/_components/CopierSheet"
import { Button } from "~/components/ui"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

type Props = {
  edit?: boolean
  address: string
}

const CopyTradeActionsCell = ({ edit = true, address }: Props) => {
  const [isPaused, setIsPaused] = useState(false)
  const [isStopped, setIsStopped] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const renderContent = () => {
    if (isStopped) {
      return (
        <Button
          size="sm"
          variant="outline"
          className="w-full gap-2"
          onClick={() => {
            toast.success("Paused Successfully")
            setIsPaused(!isPaused)
          }}
        >
          <AlertTriangle size={16} className="text-yellow-200" />
          <p className="text-yellow-200">Suspended</p>
        </Button>
      )
    }

    if (isPaused) {
      return (
        <Button
          size="sm"
          variant="outline"
          className="w-full gap-2"
          onClick={() => {
            toast.success("Copy Trade Running Smoothly")
            setIsPaused(!isPaused)
          }}
        >
          <Play size={16} className="stroke-green-200" />
          <p className="text-green-200">Resume</p>
        </Button>
      )
    }

    return (
      <Button
        size="sm"
        variant="outline"
        className="w-full gap-2"
        onClick={() => {
          toast.success("Paused Successfully")
          setIsPaused(!isPaused)
        }}
      >
        <Pause size={16} />
        <p>Pause</p>
      </Button>
    )
  }

  return (
    <div className="flex items-center gap-2">
      {renderContent()}

      <Popover>
        <PopoverTrigger className="rounded-md border border-white/10 p-1.5">
          <Ellipsis className="size-4" />
        </PopoverTrigger>

        <PopoverContent align="end">
          <div className="px-4 py-2">Close all positions</div>
          <div className="px-4 py-2">Pause</div>
          <div className="px-4 py-2">Resume</div>
          <div className="px-4 py-2">Stop</div>
        </PopoverContent>
      </Popover>
    </div>
  )

  return (
    <div className="flex w-full gap-4" onClick={(e) => e.stopPropagation()}>
      {edit && (
        <>
          <Button
            variant="outline"
            className="w-full gap-2"
            size="sm"
            onClick={() => setIsOpen(true)}
          >
            <Edit size={16} />
          </Button>

          <CopierSheet
            isOpen={isOpen}
            onClose={() => setIsOpen(!isOpen)}
            address={address}
            defaultTab="Settings"
          />
        </>
      )}

      <Button
        variant="destructive"
        className="w-full gap-2"
        size="sm"
        onClick={() => setIsStopped(true)}
      >
        <X size={16} />
      </Button>
    </div>
  )
}

export default CopyTradeActionsCell

import React, { useCallback, useRef, useState } from "react"
import { CopyIcon, DownloadIcon, ShareIcon } from "lucide-react"

import Loader from "~/components/Loader"
import { Button, Image } from "~/components/ui"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { PnLImageGenerator } from "./PnLImageGenerator"
import { PnLShareData } from "./types"

const SharePnLDialog = ({ data }: { data: PnLShareData }) => {
  const [isGenerating, setIsGenerating] = useState<boolean>(true)
  const [generatedImageSrc, setGeneratedImageSrc] = useState<string>("")

  const copyImageRef = useRef<() => void>(null)

  const downloadImage = useCallback(() => {
    if (!generatedImageSrc) return

    const link = document.createElement("a")
    link.download = `Shotgun.fun-SharePnL.png`
    link.href = generatedImageSrc
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [generatedImageSrc])

  return (
    <Dialog>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button onClick={(e) => e.stopPropagation()} variant="ghost" size="icon">
              <ShareIcon className="text-foreground-secondary size-4" />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Share PnL</TooltipContent>
      </Tooltip>

      <DialogContent className="max-w-[760px]!">
        <DialogHeader>
          <DialogTitle>Share PnL</DialogTitle>
        </DialogHeader>

        <DialogBody>
          <div className="flex flex-col items-center">
            <PnLImageGenerator
              data={data}
              onImageGenerated={(imageSrc) => {
                setGeneratedImageSrc(imageSrc)
                setIsGenerating(false)
              }}
              onCopyRequested={(copyFn) => (copyImageRef.current = copyFn)}
            />

            {isGenerating || !generatedImageSrc ? (
              <Loader contained />
            ) : (
              <Image
                src={generatedImageSrc}
                alt="PnL Report"
                className="rounded-lg"
                style={{ maxWidth: "100%", height: "auto" }}
              />
            )}
          </div>
        </DialogBody>

        <DialogFooter>
          <Button variant="execution" className="w-full" onClick={downloadImage}>
            <DownloadIcon size={16} />
            Save Image
          </Button>
          <Button variant="execution" className="w-full" onClick={() => copyImageRef.current?.()}>
            <CopyIcon size={16} />
            Copy
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default SharePnLDialog

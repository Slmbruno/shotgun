import React, { useEffect, useRef, useState } from "react"
import * as htmlToImage from "html-to-image"
import { toast } from "sonner"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useAffiliateQuery } from "@shotgun/hooks/affiliates"

import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import SharePnlImage from "./SharePnlImage"
import { PnLShareData } from "./types"

interface PnLImageGeneratorProps {
  data: PnLShareData
  onImageGenerated: (imageSrc: string) => void
  onCopyRequested: (copyFn: () => void) => void
}

export const PnLImageGenerator = ({
  data,
  onImageGenerated,
  onCopyRequested,
}: PnLImageGeneratorProps) => {
  const [bgImageLoaded, setBgImageLoaded] = useState<boolean>(false)

  const pnlContentRef = useRef<HTMLDivElement>(null)

  const authToken = useAccountStore((s) => s.authToken)

  const { formatCurrency } = useCurrencyFormatter()

  const affiliateQuery = useAffiliateQuery(apiBaseUrl, authToken ?? "")

  useEffect(() => {
    const img = new window.Image()
    img.crossOrigin = "anonymous"
    img.onload = () => setBgImageLoaded(true)
    img.onerror = (e) => {
      console.error("Failed to load background image:", e)
      setBgImageLoaded(false)
    }
    img.src = "/sharePnL.png"
  }, [])

  useEffect(() => {
    if (!pnlContentRef.current || !bgImageLoaded || !affiliateQuery.data?.affiliate_code) {
      return
    }

    const generateImage = async () => {
      try {
        const dataUrl = await htmlToImage.toPng(pnlContentRef.current!, {
          cacheBust: true,
          width: 720,
          height: 480,
        })

        onImageGenerated(dataUrl)
      } catch (err) {
        console.error("Error generating PnL image:", err)
        onImageGenerated("")
      }
    }

    void generateImage()
  }, [bgImageLoaded, data, affiliateQuery.data?.affiliate_code, onImageGenerated])

  useEffect(() => {
    const copyImageHandler = () => {
      if (!pnlContentRef.current) return

      const performCopy = async () => {
        try {
          const blob = await htmlToImage.toBlob(pnlContentRef.current!, {
            cacheBust: true,
            width: 720,
            height: 480,
          })

          if (!blob) {
            toast.error("Failed to generate image")
            return
          }

          const item = new ClipboardItem({ "image/png": blob })
          await navigator.clipboard.write([item])
          toast.success("Image copied to clipboard!")
        } catch (err) {
          console.error("Error copying image:", err)
          toast.error("Failed to copy image")
        }
      }

      void performCopy()
    }

    onCopyRequested(copyImageHandler)
  }, [onCopyRequested])

  return (
    <div className="pointer-events-none absolute -top-[9999px] -left-[9999px] hidden">
      <div ref={pnlContentRef} style={{ width: "720px", height: "480px" }}>
        <SharePnlImage
          data={data}
          affiliateCode={affiliateQuery.data?.affiliate_code}
          formatCurrency={formatCurrency}
        />
      </div>
    </div>
  )
}

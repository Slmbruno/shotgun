import React, { useState } from "react"
import { Edit, Zap } from "lucide-react"
import { toast } from "sonner"

import CopierSheet from "~/app/(traders)/_components/CopierSheet"
import CopyTradeSheet from "~/app/(traders)/perps/[address]/[protocol]/_components/CopyTradeSheet"
import { Copier } from "~/app/portfolio/copy-trades/_components/CopiersTable"

import { TraderStats, TraderType } from "@shotgun/types"
import { Spot } from "@shotgun/types/spot"
import { useAccountStore } from "@shotgun/zustand"

export const getTradeType = (data: Spot | TraderStats | Copier): TraderType => {
  if ("type" in data) return data.type

  return "number_buys" in data ? TraderType.SPOT : TraderType.PERPS
}

const CopyTradeCell = ({ data }: { data: Spot | TraderStats }) => {
  const [isCopying, setIsCopying] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const flashBuy = useAccountStore((s) => s.flashBuy)

  const isBeingCopied =
    data.wallet_address === "87MiK49kyEnLjCYtcJxdkd4ceMBRCCVUm6xjHLNEd32x" ||
    data.wallet_address === "GjH1aRtBMdqk9kipNLEpXjgdgoc3inMPZCvWrJ2eGUNP" ||
    data.wallet_address === "7jgYhKgDz4XXnqV645Y8sHPorx1Tft9z3wat9u38z21Y" ||
    data.wallet_address === "0x63643d4dd9adbe65ace96811a9ec1945cfb0f2c4" ||
    data.wallet_address === "0xf3f8b56cbc5671bd91efa0f44eac681f7c75bb13" ||
    data.wallet_address === "0xfab10aa58bf87a3499bd5b603af8c442fc48cbac" ||
    isCopying

  if (flashBuy) {
    if (isBeingCopied)
      return (
        <>
          <button
            onClick={() => setIsOpen(true)}
            className="mx-auto w-20 gap-2 rounded-md border border-white/10 bg-[#C7CDDA]/5 py-[5px] text-center text-[#C7CDDA] hover:bg-[#C7CDDA]/10"
          >
            Edit
          </button>

          <CopierSheet
            isOpen={isOpen}
            type={getTradeType(data)}
            defaultTab="Settings"
            address={data.wallet_address}
            onClose={() => setIsOpen(false)}
          />
        </>
      )

    return (
      <div className="from-positive/30 rounded-md bg-linear-to-b to-[#E4B765]/30 p-px">
        <button
          className="flex w-20 items-center justify-center gap-1 rounded-[5px] bg-[#232735] py-[5px] font-bold text-[#E4B765]"
          onClick={() => {
            setIsCopying(true)
            toast.success(`You are now copy trading ${data.wallet_address}!`)
          }}
        >
          <Zap size={16} className="fill-[#E4B765] stroke-[#E4B765]" /> <p>Copy</p>
        </button>
      </div>
    )
  }

  if (isBeingCopied)
    return (
      <>
        <button
          className="mx-auto flex w-20 items-center justify-center gap-1 rounded-md bg-[#5A5C65]/5 py-[5px] text-center text-[#5A5C65] hover:bg-[#5A5C65]/10"
          onClick={() => setIsOpen(true)}
        >
          <Edit size={12} /> Copying
        </button>

        <CopierSheet
          isOpen={isOpen}
          defaultTab="Settings"
          type={getTradeType(data)}
          address={data.wallet_address}
          onClose={() => setIsOpen(false)}
        />
      </>
    )

  return (
    <CopyTradeSheet data={data}>
      <button className="mx-auto w-20 rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
        Copy
      </button>
    </CopyTradeSheet>
  )
}

export default CopyTradeCell

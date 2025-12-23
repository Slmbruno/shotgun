"use client"

import { useState } from "react"
import Image from "next/image"
import { Paintbrush, X } from "lucide-react"

import { cn } from "@shotgun/utils"

import "@/app/styles/globals.css"

export default function TestCleanDustPage() {
  const [open, setOpen] = useState(true)

  return (
    <div className="dark flex min-h-screen items-center justify-center bg-[#070808] p-8">
      {/* Trigger Button */}
      <button
        onClick={() => setOpen(true)}
        className="rounded-md bg-gradient-to-b from-[#abed5a] to-[#abed5a]/80 px-4 py-2 font-medium text-[#070808]"
      >
        Open Clean Dust Dialog
      </button>

      {/* Dialog Overlay & Content */}
      {open && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 z-50 bg-[#070808]/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          {/* Dialog */}
          <div className="fixed left-1/2 top-1/2 z-50 w-[450px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg border border-[#23252a] bg-[#191b1f] shadow-lg">
            {/* Header */}
            <div className="relative flex items-center border-b border-[#23252a] p-3">
              <p className="text-sm font-medium text-[#fcfcfc]">Clean Dust</p>
              <button
                onClick={() => setOpen(false)}
                className="absolute right-1 top-1 rounded-sm p-2 opacity-70 transition-opacity hover:opacity-100"
              >
                <X className="size-4 stroke-[#838790]" />
              </button>
            </div>

            {/* Content */}
            <div className="flex flex-col items-center">
              {/* Success Illustration */}
              <div className="flex flex-col items-center gap-5 px-4 pb-4 pt-9">
                <div className="flex flex-col items-center gap-5">
                  {/* Icon Circle */}
                  <div className="relative flex size-[104px] items-center justify-center">
                    <div className="absolute inset-0 rounded-full border border-[#23252a] bg-[#1e2124]" />
                    <Paintbrush
                      className="relative z-10 size-[52px] stroke-[#abed5a]"
                      strokeWidth={1.5}
                    />
                  </div>

                  {/* Success Message */}
                  <p className="text-center text-sm text-white">
                    Your small balances were
                    <br />
                    converted successfully!
                  </p>
                </div>

                {/* Balance Card */}
                <div className="flex w-full flex-col items-center justify-center gap-1 rounded-xl bg-[#282932]/50 p-4">
                  <p className="text-xs text-[#cacbd3] opacity-60">
                    Your SOL Wallet Balance
                  </p>
                  <div className="flex items-center gap-1">
                    <Image src="/Solana.svg" alt="SOL" width={16} height={16} />
                    <p className="text-base font-medium text-[#fcfcfc]">0.04</p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="w-full border-t border-[#23252a] p-4">
                <button
                  onClick={() => setOpen(false)}
                  className="h-8 w-full rounded border border-[#23252a] text-xs font-bold text-[#fcfcfc] transition-colors hover:bg-[#fcfcfc]/[0.03]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}


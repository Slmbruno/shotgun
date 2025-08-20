import React from "react"
import { MousePointer2 } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"

import { Cell } from "~/components/tableCells"
import { Image, Separator } from "~/components/ui"

import { cn } from "@shotgun/utils"
import { formatAmount, FormatOptions } from "@shotgun/utils/format"

import { PnLShareData } from "./types"

interface Props {
  data: PnLShareData
  affiliateCode: string | undefined
  formatCurrency: (value: number, options?: FormatOptions) => string
}

const SharePnlImage = ({ data, affiliateCode, formatCurrency }: Props) => {
  console.log(data)
  return (
    <div className="relative flex h-[480px] w-[720px] flex-col overflow-hidden bg-[url('/sharePnL.png')] bg-cover bg-center bg-no-repeat">
      <div className="p-14">
        <div className="rounded-sm bg-gradient-to-b from-white/20 to-transparent p-px">
          <div className="rounded-sm bg-gradient-to-b from-[rgba(194,207,177,0.15)] to-[rgba(72,80,60,0.15)] p-4 backdrop-blur-xs">
            <div className="flex items-center gap-2.5">
              <div className="grid size-12 place-content-center rounded border bg-black">
                <Image
                  src={data.token?.image ?? "/Solana.svg"}
                  alt={data.token?.symbol ?? "SOL"}
                  className="size-8"
                />
              </div>

              <div className="flex flex-col gap-1">
                <p className="text-base font-semibold">
                  {data.token?.denom ?? data.token?.symbol ?? "SOL"}
                </p>
                {data.leverage ? (
                  <div
                    className={cn(
                      "bg-foreground/10 w-fit rounded-md px-2 py-1 text-sm leading-none font-medium",
                      { "text-positive": data.type === "buy" || data.type === "long" },
                      { "text-destructive": data.type === "sell" || data.type === "short" }
                    )}
                  >
                    {formatAmount(data.leverage, { precision: 3 })}x
                  </div>
                ) : (
                  <div className="bg-foreground/10 w-fit rounded-md px-2 py-1 text-sm leading-none font-medium">
                    Token
                  </div>
                )}
              </div>
            </div>

            <p className="mt-4 text-7xl font-bold italic text-shadow-green-600">
              {formatCurrency(data.pnl, { signed: true, precision: 2 })}
            </p>

            <Separator className="mt-4 mb-7 w-2/3" />

            <div className="flex items-center gap-2">
              <div>
                <p className="text-foreground/50 text-lg">ROI</p>
                <Cell value={data.roi} precision={2} className="text-2xl font-medium" percentage />
              </div>

              <Separator orientation="vertical" className="mx-3 h-8" />

              <div>
                <p className="text-foreground/50 text-lg">ENTRY</p>
                <Cell
                  value={data.bought}
                  precision={2}
                  className="text-foreground/80 text-2xl font-medium"
                  colorCoded={false}
                />
              </div>

              <Separator orientation="vertical" className="mx-3 h-8" />

              <div>
                <p className="text-foreground/50 text-lg">EXIT</p>
                <Cell
                  value={data.sold}
                  className="text-foreground/80 text-2xl font-medium"
                  colorCoded={false}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="relative mt-7 ml-auto w-[170px] rounded-lg bg-gradient-to-b from-white/20 to-transparent p-px">
          <div className="flex items-center gap-3 rounded-lg bg-gradient-to-b from-[rgba(194,207,177,0.15)] to-[rgba(72,80,60,0.15)] py-2 pr-3 pl-2 backdrop-blur-md">
            <div className="absolute -top-10 -right-2 shrink-0 rounded-full bg-[#97E930] px-3 py-1 text-xs whitespace-nowrap text-black">
              get 40% cashback
            </div>

            <MousePointer2
              size={24}
              className="absolute -top-5 left-7 size-6 rotate-270 fill-[#97E930]"
            />

            <QRCodeSVG
              bgColor="transparent"
              fgColor="white"
              value={`https://shotgun.fun/@${affiliateCode}`}
              size={50}
              className="shrink-0"
              marginSize={0}
            />
            <p className="text-accent-foreground truncate text-lg">@{affiliateCode}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SharePnlImage

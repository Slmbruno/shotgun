import React from "react"
import Image from "next/image"
import { Wallet } from "lucide-react"
import { useTheme } from "next-themes"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"

import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/Tooltip"

function generateColorFromTextInternal(text: string, isDark: boolean): string {
  let hash = 0

  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash)
  }

  const hue = hash % 360
  const saturation = 65 + (hash % 20)
  const lightness = isDark ? 75 + (hash % 15) : 25 + (hash % 15)

  return `hsl(${hue}, ${saturation}%, ${lightness}%)`
}

export function useGenerateColorFromText(text: string): string {
  const { theme, systemTheme } = useTheme()

  let activeTheme = theme === "system" ? systemTheme : theme
  activeTheme = activeTheme ? activeTheme : "dark"

  const isDark = ["dark", "acl-blue"].includes(activeTheme)

  return generateColorFromTextInternal(text, isDark)
}

type Props = {
  string: string
  size?: number
  className?: string
  simple?: boolean
  hyperliquid?: boolean
}

const Identicon = ({
  string,
  size = 28,
  className,
  simple = false,
  hyperliquid = false,
}: Props) => {
  const color = useGenerateColorFromText(string)

  const { spotWallets } = useWalletDataClient()

  if (simple) {
    return (
      <Tooltip>
        <TooltipTrigger asChild className={cn("shrink-0", className)}>
          <Wallet size={size} stroke={color} className={cn("shrink-0", className)} />
        </TooltipTrigger>
        <TooltipContent>
          <p>
            {spotWallets.find((wallet) => wallet.address === string)?.wallet_name ??
              formatAddress(string, 3)}
          </p>
        </TooltipContent>
      </Tooltip>
    )
  }

  return (
    <div
      style={{ height: size, width: size, color: color }}
      className={cn("relative grid place-content-center rounded border", className)}
    >
      <div style={{ height: size, width: size, backgroundColor: color, opacity: 0.1 }} />

      <Wallet size={size / 2} className="absolute-center z-10" />

      {hyperliquid && (
        <Image
          src="/protocols/HYPERLIQUID-logo.png"
          alt="Hyperliquid"
          width={size / 2}
          height={size / 2}
          style={{
            right: -size / 6,
            bottom: -size / 6,
          }}
          className="absolute rounded-full border"
        />
      )}
    </div>
  )
  // return (
  //   <div
  //     className={cn("relative shrink-0 rounded-full", className)}
  //     style={{ height: size, width: size, backgroundColor: color }}
  //   >
  //     <div className="bg-opacity-20 size-full rounded-full bg-linear-to-b from-white/0 to-white/20 bg-blend-screen" />
  //   </div>
  // )
}

export default Identicon

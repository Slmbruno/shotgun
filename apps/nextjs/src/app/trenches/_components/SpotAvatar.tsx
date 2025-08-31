import { useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"

import { getMarketData } from "~/app/trade/spot/_components/BuySellWidget/BuySellForm"
import { generateColorFromText } from "~/components/Identicon"
import { Image } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Market } from "@shotgun/types/trenches"

import CurveIndicator from "./CurveIndicator"
import { GRADUATED_COLORS } from "./TokenRow"

type Props = {
  token: string
  market: Market
  percent: number
  graduated: boolean
  size?: number
  image: string | undefined
  address: string | undefined
}

export const SpotAvatar = ({
  token,
  market,
  percent,
  image,
  size = 65,
  address,
  graduated,
}: Props) => {
  const marketData = useMemo(() => getMarketData(market), [market])
  const borderSize = 6

  const [isHovered, setIsHovered] = useState(false)
  const [hoverPosition, setHoverPosition] = useState<{ left: number; top: number } | null>(null)
  const avatarRef = useRef<HTMLDivElement>(null)

  const handleMouseEnter = () => {
    if (avatarRef.current) {
      const rect = avatarRef.current.getBoundingClientRect()
      setHoverPosition({
        left: rect.left + borderSize / 2,
        top: rect.bottom + 10,
      })
    }
    setIsHovered(true)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    setHoverPosition(null)
  }

  return (
    <div
      ref={avatarRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <CurveIndicator
        colors={graduated ? GRADUATED_COLORS : marketData.color}
        percent={graduated ? 100 : percent}
        borderSize={borderSize / 2}
        size={size}
        opacity={0.6}
      />

      <Tooltip>
        <TooltipTrigger
          style={{
            width: size / 3.625,
            height: size / 3.625,
          }}
          className="absolute right-0 bottom-0 z-10 shrink-0 rounded-full"
        >
          <div className="relative">
            <Image
              alt=""
              src={graduated ? marketData.graduatedImage : marketData.image}
              style={{ width: size / 3.9, height: size / 3.9 }}
              className="bg-background absolute-center right-0 bottom-0 z-10 size-full shrink-0 rounded-full"
            />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{marketData.label}</p>
        </TooltipContent>
      </Tooltip>

      {image ? (
        <div>
          <Image
            alt=""
            src={image}
            className="absolute-center border-background size-[56px] shrink-0 rounded-full border"
            style={{ width: size - borderSize, height: size - borderSize }}
          />
        </div>
      ) : token.length > 0 ? (
        <div
          style={{ width: size - borderSize, height: size - borderSize }}
          className="absolute-center border-background rounded-full border-2"
        >
          <p className="absolute-center text-foreground-tertiary text-4xl capitalize">
            {token.slice(0, 1)}
          </p>
        </div>
      ) : (
        <div
          style={{
            width: size - borderSize,
            height: size - borderSize,
            backgroundColor: generateColorFromText(address ?? ""),
          }}
          className="absolute-center border-background rounded-full border-2"
        >
          {/* <Image
              alt=""
              src="/Shotgun.Fun_Logomark_40x40.svg"
              className="absolute-center border-background size-[58px] shrink-0 rounded-full border"
              style={{
                width: size - 4,
                height: size - 4,
              }}
            /> */}
        </div>
      )}
      {createPortal(
        isHovered && hoverPosition && image ? (
          <div
            className="bg-background fixed"
            style={{
              left: hoverPosition.left - 5,
              top: hoverPosition.top - 5,
              padding: 5,
            }}
          >
            <Image
              alt=""
              src={image}
              className="h-[200px] w-[200px] border"
              style={{ width: 200, height: 200 }}
            />
          </div>
        ) : null,
        document.body
      )}
    </div>
  )
}

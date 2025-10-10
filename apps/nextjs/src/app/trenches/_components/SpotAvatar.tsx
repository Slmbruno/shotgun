import { useMemo, useRef, useState } from "react"
import { ChefHat, Eye, EyeOff } from "lucide-react"
import { createPortal } from "react-dom"
import { toast } from "sonner"

import { GoogleLens } from "~/components/icons"
import { useGenerateColorFromText } from "~/components/Identicon"
import { Image } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Market } from "@shotgun/types/trenches"
import { useBlacklistStore } from "@shotgun/zustand"

import { getMarketData } from "~/app/trade/spot/utils"
import CurveIndicator from "./CurveIndicator"
import { GRADUATED_COLORS } from "./TokenRow"

const BORDER_SIZE = 6

type Props = {
  token: string
  market: Market
  percent: number
  graduated: boolean
  size?: number
  image: string | undefined
  address: string
  devAddress: string | null
}

export const SpotAvatar = ({
  token,
  market,
  percent,
  image,
  size = 65,
  address,
  graduated,
  devAddress,
}: Props) => {
  const [isHovered, setIsHovered] = useState(false)
  const [hoverPosition, setHoverPosition] = useState<{ left: number; top: number } | null>(null)

  const items = useBlacklistStore((s) => s.items)
  const actions = useBlacklistStore((s) => s.actions)

  const avatarRef = useRef<HTMLDivElement>(null)
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const marketData = useMemo(() => getMarketData(market), [market])
  const backgroundColor = useGenerateColorFromText(address)

  const isHidden = useMemo(
    () => items.some((item) => item.type === "token" && item.value === address),
    [items, address]
  )

  const enterHover = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)

    setIsHovered(true)

    if (avatarRef.current) {
      const rect = avatarRef.current.getBoundingClientRect()

      setHoverPosition({
        left: rect.left + BORDER_SIZE / 2,
        top: rect.bottom + 5,
      })
    }
  }

  const leaveHover = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)

    hoverTimeoutRef.current = setTimeout(() => {
      setIsHovered(false)
      setHoverPosition(null)
    }, 50)
  }

  const handleImageClick = (imageUrl: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    window.open(
      "https://lens.google.com/uploadbyurl?url=".concat(encodeURIComponent(imageUrl)),
      "_blank",
      "noopener,noreferrer"
    )
  }

  const handleClick = (e: React.MouseEvent, type: "token" | "dev") => {
    e.stopPropagation()
    e.preventDefault()

    const tokenItem = {
      value: type === "token" ? address : (devAddress ?? ""),
      type,
      createdAt: Date.now(),
    }

    if (isHidden) {
      actions.removeItem(tokenItem)
    } else {
      actions.addItem(tokenItem)
      toast.success(type === "token" ? "Token has been hidden" : "Dev has been hidden")
    }
  }

  const handleMouseUp = (e: React.MouseEvent) => {
    e.stopPropagation()
    e.preventDefault()
  }

  return (
    <div
      ref={avatarRef}
      onMouseEnter={enterHover}
      onMouseLeave={leaveHover}
      className="relative shrink-0"
      style={{ width: size, height: size }}
      onClick={(e) => e.stopPropagation()}
    >
      <CurveIndicator
        colors={graduated ? GRADUATED_COLORS : marketData.color}
        percent={graduated ? 100 : percent}
        borderSize={BORDER_SIZE / 2}
        size={size}
        opacity={0.6}
      />

      <div className="absolute top-0 left-0 z-10 hidden flex-col gap-2 group-hover:flex">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              onClick={(e) => handleClick(e, "token")}
              onMouseUp={handleMouseUp}
              className="hover:bg-accent hover:text-primary text-foreground-secondary bg-popover grid size-5 place-content-center rounded border"
            >
              {isHidden ? <Eye className="size-3" /> : <EyeOff className="size-3" />}
            </button>
          </TooltipTrigger>
          <TooltipContent sideOffset={10}>{isHidden ? "Show Token" : "Hide Token"}</TooltipContent>
        </Tooltip>

        {devAddress && (
          <Tooltip>
            <TooltipTrigger
              onClick={(e) => handleClick(e, "dev")}
              onMouseUp={handleMouseUp}
              className="hover:bg-accent hover:text-primary text-foreground-secondary bg-popover grid size-5 place-content-center rounded border"
            >
              <ChefHat className="size-3" />
            </TooltipTrigger>
            <TooltipContent sideOffset={10}>Blacklist Dev</TooltipContent>
          </Tooltip>
        )}
      </div>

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
        <div className="cursor-pointer">
          <Image
            alt=""
            src={image}
            className="absolute-center border-background size-[56px] shrink-0 rounded-full border"
            style={{ width: size - BORDER_SIZE, height: size - BORDER_SIZE }}
          />
        </div>
      ) : token.length > 0 ? (
        <div
          style={{ width: size - BORDER_SIZE, height: size - BORDER_SIZE }}
          className="absolute-center border-background rounded-full border-2"
        >
          <p className="absolute-center text-foreground-tertiary text-4xl capitalize">
            {token.slice(0, 1)}
          </p>
        </div>
      ) : (
        <div
          style={{
            width: size - BORDER_SIZE,
            height: size - BORDER_SIZE,
            backgroundColor: backgroundColor,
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
            className="bg-background group fixed z-[9999] cursor-pointer"
            style={{
              left: hoverPosition.left,
              top: hoverPosition.top,
              padding: 5,
            }}
            onClick={handleImageClick(image)}
            onMouseEnter={() => {
              if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
              setIsHovered(true)
            }}
            onMouseLeave={leaveHover}
          >
            <div className="relative">
              <Image
                alt=""
                src={image}
                className="h-[200px] w-[200px] border"
                style={{ width: 200, height: 200 }}
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <GoogleLens />
              </div>
            </div>
          </div>
        ) : null,
        document.body
      )}
    </div>
  )
}

import React, { useRef, useState } from "react"
import { createPortal } from "react-dom"

import { useKolsDataQuery } from "@shotgun/hooks"

import { GoogleLens } from "~/components/icons"
import { Image } from "~/components/ui"

import { apiBaseUrl } from "~/constants"

type Props = {
  address: string
  size?: number
}

const KolAvatar = ({ address, size = 16 }: Props) => {
  const [isHovered, setIsHovered] = useState(false)
  const [hoverPosition, setHoverPosition] = useState<{ left: number; top: number } | null>(null)

  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const avatarRef = useRef<HTMLDivElement>(null)

  const { kols } = useKolsDataQuery(apiBaseUrl)

  if (!kols[address]) return <></>

  const enterHover = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)

    setIsHovered(true)

    if (avatarRef.current) {
      const rect = avatarRef.current.getBoundingClientRect()

      setHoverPosition({
        left: rect.left + 8,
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

  return (
    <div ref={avatarRef} onMouseEnter={enterHover} onMouseLeave={leaveHover} className="shrink-0">
      <Image
        src={kols[address].avatar}
        alt={kols[address].name}
        width={size}
        height={size}
        className="shrink-0 rounded-full"
      />
      {createPortal(
        isHovered && hoverPosition && kols[address].avatar ? (
          <div
            className="bg-background group fixed cursor-pointer"
            style={{
              left: hoverPosition.left,
              top: hoverPosition.top,
              padding: 5,
            }}
            onClick={handleImageClick(kols[address].avatar)}
            onMouseEnter={() => {
              if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
              setIsHovered(true)
            }}
            onMouseLeave={leaveHover}
          >
            <div className="relative">
              <Image
                alt=""
                src={kols[address].avatar}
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

export default KolAvatar

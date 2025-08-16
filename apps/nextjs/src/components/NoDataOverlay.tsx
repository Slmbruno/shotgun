import React from "react"

const NoDataOverlay = ({ message }: { message?: string }) => {
  return (
    <div className="text-foreground-tertiary bg-background/60 absolute inset-0 z-10 grid size-full place-content-center backdrop-blur-[2px]">
      {message ?? "No data found"}
    </div>
  )
}

export default NoDataOverlay

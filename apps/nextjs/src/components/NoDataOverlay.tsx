import React from "react"

const NoDataOverlay = ({ message }: { message?: string }) => {
  return (
    <div className="absolute inset-0 grid size-full place-content-center bg-background/90 text-muted-foreground backdrop-blur-[2px]">
      {message ?? "No data found"}
    </div>
  )
}

export default NoDataOverlay

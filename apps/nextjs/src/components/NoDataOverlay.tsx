import React from "react"

const NoDataOverlay = ({ message }: { message?: string }) => {
  return (
    <div className="text-muted-foreground absolute inset-0 grid size-full place-content-center bg-[#1A1F34]/60 backdrop-blur-[2px]">
      {message ?? "No data found"}
    </div>
  )
}

export default NoDataOverlay

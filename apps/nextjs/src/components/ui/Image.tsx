"use client"

import React from "react"

interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallback?: string
}

const Image = ({ fallback = "/Shotgun.Fun_Logomark_40x40.svg", src, ...restProps }: ImageProps) => {
  return (
    <img
      {...restProps}
      alt=""
      src={src ?? fallback}
      // onError={({ currentTarget }) => {
      //   currentTarget.onerror = null // prevents looping
      //   currentTarget.src = fallback
      // }}
    />
  )
}

export default Image

import React from "react"
import Identicon from "react-identicons"

type Props = {
  string: string
  size: number
  className?: string
}

const Avatar = ({ string, size, className }: Props) => {
  return <Identicon string={string} size={size} className={className} />
}

export default Avatar

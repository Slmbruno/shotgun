import { View } from "react-native"

import { cn } from "@shotgun/utils"

/**
this function seems replicated, this should be in a package
comment in case its picked in the future
 */
function generateColorFromText(text: string): string {
  let hash = 0

  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash)
  }

  return `#${(hash & 0x00ffffff).toString(16).padStart(6, "0")}`
}

type Props = {
  string: string
  size?: number
  className?: string
}

const Identicon = ({ string, size = 28, className }: Props) => {
  const color = generateColorFromText(string)

  return (
    <View
      className={cn("relative shrink-0 rounded-full", className)}
      style={{ height: size, width: size, backgroundColor: color }}
    >
      <View className="bg-opacity-20 size-full rounded-full bg-linear-to-b from-white/0 to-white/20 bg-blend-screen" />
    </View>
  )
}

export default Identicon

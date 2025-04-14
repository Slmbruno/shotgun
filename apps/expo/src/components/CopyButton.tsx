"use client"

import { useState } from "react"
import { Pressable, View } from "react-native"
import * as Clipboard from "expo-clipboard"

import { cn } from "@shotgun/utils"

import { Check } from "~/lib/icons/Check"
import { Copy } from "~/lib/icons/Copy"

type Props = {
  text: string
  size?: number
}

const CopyButton = ({ text, size = 16 }: Props) => {
  const [copied, setCopied] = useState(false)

  const copyToClipboard = async () => {
    await Clipboard.setStringAsync(text)
  }

  const handleCopy = async () => {
    await copyToClipboard()
    setCopied(true)
    setTimeout(() => setCopied(false), 500)
  }

  return (
    <View className="relative">
      <Pressable
        onPress={handleCopy}
        className="focus-visible:outline-ring/70 text-muted-foreground focus-visible:text-text rounded-e-lg border border-transparent outline-offset-2 transition-colors focus-visible:outline focus-visible:outline-2 disabled:pointer-events-none disabled:cursor-not-allowed"
      >
        <View
          className={cn("transition-all", copied ? "scale-100 opacity-100" : "scale-0 opacity-0")}
        >
          <Check className="stroke-emerald-500" size={size} strokeWidth={2} />
        </View>
        <View
          className={cn(
            "absolute transition-all",
            copied ? "scale-0 opacity-0" : "scale-100 opacity-100"
          )}
        >
          <Copy size={size} strokeWidth={2} className="stroke-muted-foreground" />
        </View>
      </Pressable>
    </View>
  )
}

export default CopyButton

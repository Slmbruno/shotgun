import React from "react"
import { Pressable, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Image } from "expo-image"

import { Button } from "~/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover"
import { Text } from "~/components/ui/text"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"

import { envEnabledProtocols } from "~/app/(traders)/perps/[address]/stats"
import { Check } from "~/lib/icons/Check"
import { ChevronDown } from "~/lib/icons/ChevronDown"

type Props = {
  selectedProtocols: ProtocolKeys[]
  setSelectedProtocols: React.Dispatch<React.SetStateAction<ProtocolKeys[]>>
}
const ProtocolsPopover = ({ selectedProtocols, setSelectedProtocols }: Props) => {
  const insets = useSafeAreaInsets()
  const contentInsets = {
    top: insets.top,
    bottom: insets.bottom,
    left: 12,
    right: 12,
  }

  return (
    <View className="flex-1 items-center justify-center p-6">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="h-9 w-full flex-row items-center justify-end rounded-[10px] border border-border px-2"
          >
            {selectedProtocols.map((entry) => (
              <Image
                key={entry}
                alt=""
                style={{ width: 16, height: 16 }}
                source={
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-require-imports
                  require(`~/../assets/images/protocols/GMX_V1-logo.png`)
                }
                className="size-4 rounded-full border border-border"
              />
            ))}

            <ChevronDown className="mx-1 size-4 stroke-text-secondary transition-transform" />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          align="end"
          className="w-[274px] border border-border p-1"
          insets={contentInsets}
        >
          {envEnabledProtocols.map((entry, index) => (
            <Pressable
              key={index}
              className="relative w-full cursor-pointer select-none flex-row items-center rounded-lg py-1.5 pl-2 pr-8 text-xs text-text-secondary outline-hidden hover:bg-hover-secondary hover:text-white lg:text-sm"
              onPress={() =>
                setSelectedProtocols((prev) =>
                  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
                  prev.includes(entry) ? prev.filter((e) => e !== entry) : [...prev, entry]
                )
              }
            >
              <View className="flex-row items-center gap-2">
                <Image
                  alt=""
                  style={{ width: 16, height: 16 }}
                  source={
                    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-require-imports
                    require(`~/../assets/images/protocols/GMX_V1-logo.png`)
                  }
                  className="size-4 rounded-full border border-border"
                />
                <Text className="text-white">{PROTOCOLS[entry].name}</Text>
              </View>

              {selectedProtocols.includes(entry) && (
                <View className="absolute right-2 size-3.5 flex-row items-center justify-center">
                  <Check className="size-4 stroke-primary" />
                </View>
              )}
            </Pressable>
          ))}
        </PopoverContent>
      </Popover>
    </View>
  )
}

export default ProtocolsPopover

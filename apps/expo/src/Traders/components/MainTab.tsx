import { Pressable, View } from "react-native"

import { Text } from "~/components/ui/text"

import { cn } from "@shotgun/utils"

interface Props<T> {
  activeTab: T
  tabs: { value: T; label: string }[]
  onChange: (tab: T) => void
  color?: string
  className?: string
  size?: "small" | "medium" | "large"
}

// TODO
const MainTab = <T extends string | null>({
  tabs,
  activeTab,
  onChange,
  className = "",
}: Props<T>) => {
  return (
    <View className={cn("relative flex-row gap-4 transition-all", className)}>
      {tabs.map((tab, index) => (
        <Pressable
          key={index}
          onPress={() => onChange(tab.value)}
          className={cn(
            "relative cursor-pointer place-content-center whitespace-nowrap py-2 font-semibold",
            activeTab === tab.value ? "pointer-events-none" : "text-[#C7CDDA]"
          )}
        >
          <Text>{tab.label}</Text>

          {activeTab === tab.value && (
            <View
              //   layoutId={role ?? "underline-tab"}
              //   transition={{ duration: 0.3 }}
              className={cn("inset-x-0 bottom-0 z-10 h-0.5 rounded-xs bg-primary")}
            />
          )}
        </Pressable>
      ))}
    </View>
  )
}

export default MainTab

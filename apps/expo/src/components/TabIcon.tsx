import { View } from "react-native"
import { LucideIcon } from "lucide-react-native"

import { cn } from "@shotgun/utils"

import { Text } from "./ui/text"

type TabIconProps = {
  focused: boolean
  Icon: LucideIcon
  title: string
}

const TabIcon = ({ focused, Icon, title }: TabIconProps) => (
  <View className="mt-3 flex-1 items-center">
    <View>
      <Icon className={cn("size-6", focused ? "stroke-primary" : "stroke-text-secondary")} />
    </View>
    <Text
      className={cn(
        "mt-1 w-full text-center text-xs",
        focused ? "text-primary" : "text-text-secondary"
      )}
    >
      {title}
    </Text>
  </View>
)

export default TabIcon

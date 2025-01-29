import { View } from "react-native"
import { Tabs } from "expo-router"
import { LucideIcon } from "lucide-react-native"

import { Text } from "~/components/ui/text"

import { cn } from "@shotgun/utils"

import { Book } from "~/lib/icons/Book"
import { BookOpen } from "~/lib/icons/BookOpen"
import { User } from "~/lib/icons/Icons"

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

type Tab = {
  name: string
  title: string
  Icon: LucideIcon
}

const tabs: Tab[] = [
  { name: "[traderAddress]", title: "Stats", Icon: User },
  { name: "open-orders", title: "Open Orders", Icon: BookOpen },
  { name: "history", title: "History", Icon: Book },
]

const TabsLayout = () => {
  return (
    <Tabs
      screenOptions={{
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: "#0F1321",
          position: "absolute",
          minHeight: 70,
          borderTopColor: "#0F1321",
        },
      }}
    >
      {tabs.map((tab, index) => (
        <Tabs.Screen
          name={tab.name}
          key={index}
          options={{
            title: tab.title,
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <TabIcon Icon={tab.Icon} title={tab.title} focused={focused} />
            ),
          }}
        />
      ))}
    </Tabs>
  )
}

export default TabsLayout

import { BlurView } from "expo-blur"
import { Tabs } from "expo-router"
import { LucideIcon } from "lucide-react-native"

import TabIcon from "~/components/TabIcon"

import { Target, User } from "~/lib/icons/Icons"

type Tab = {
  name: string
  title: string
  Icon: LucideIcon
}

const tabs: Tab[] = [
  { name: "index", title: "Spots", Icon: User },
  { name: "copiers", title: "Copiers", Icon: Target },
]

const TabsLayout = () => {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarBackground: () => (
          <BlurView intensity={10} style={{ flex: 1, backgroundColor: "#0F1321D9" }} />
        ),
        tabBarStyle: {
          backgroundColor: "transparent",
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          elevation: 0,
          borderTopWidth: 0,
        },
      }}
    >
      {tabs.map((tab, index) => (
        <Tabs.Screen
          name={tab.name}
          key={index}
          options={{
            title: tab.title,
            tabBarIcon: ({ focused }) => (
              <TabIcon Icon={tab.Icon} title={tab.title} focused={focused} />
            ),
          }}
        />
      ))}

      <Tabs.Screen
        name={"[spotAddress]"}
        options={{
          href: null,
          headerShown: false,
        }}
      />
    </Tabs>
  )
}

export default TabsLayout

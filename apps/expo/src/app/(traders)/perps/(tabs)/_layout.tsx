import { Stack } from "expo-router"

// type Tab = {
//   name: string
//   title: string
//   Icon: LucideIcon
// }

// const tabs: Tab[] = [
//   { name: "index", title: "Perps", Icon: User },
//   { name: "insights", title: "Insights", Icon: Target },
// ]

const TabsLayout = () => {
  return (
    <Stack screenOptions={{ headerShown: false }} />
    // <Tabs
    //   screenOptions={{
    //     headerShown: false,
    //     tabBarShowLabel: false,
    //     tabBarBackground: () => (
    //       <BlurView intensity={10} style={{ flex: 1, backgroundColor: "#0F1321D9" }} />
    //     ),
    //     tabBarStyle: {
    //       backgroundColor: "transparent",
    //       position: "absolute",
    //       bottom: 0,
    //       left: 0,
    //       right: 0,
    //       elevation: 0,
    //       borderTopWidth: 0,
    //     },
    //   }}
    // >
    //   {tabs.map((tab, index) => (
    //     <Tabs.Screen
    //       name={tab.name}
    //       key={index}
    //       options={{
    //         title: tab.title,
    //         tabBarIcon: ({ focused }) => (
    //           <TabIcon Icon={tab.Icon} title={tab.title} focused={focused} />
    //         ),
    //       }}
    //     />
    //   ))}

    //   <Tabs.Screen
    //     name={"[address]"}
    //     options={{
    //       href: null,
    //       headerShown: false,
    //     }}
    //   />
    // </Tabs>
  )
}

export default TabsLayout

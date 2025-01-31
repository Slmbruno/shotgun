import { Drawer } from "expo-router/drawer"
import { useReactQueryDevTools } from "@dev-plugins/react-query"
import { QueryClient } from "@tanstack/react-query"

import Header from "~/components/Header"

const queryClient = new QueryClient({})

export default function RootLayout() {
  useReactQueryDevTools(queryClient)

  return (
    <Drawer
      screenOptions={{
        headerTransparent: true,
        header: ({ navigation }) => <Header navigation={navigation} />,
      }}
    >
      <Drawer.Screen
        name="perps"
        options={{
          drawerLabel: "Perps",
          title: "Perps",
        }}
      />
      <Drawer.Screen
        name="spots"
        options={{
          drawerLabel: "Spots",
          title: "Spots",
        }}
      />
    </Drawer>
  )
}

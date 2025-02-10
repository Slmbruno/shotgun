import "../../global.css"

import { StatusBar } from "react-native"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { Stack } from "expo-router"
import { useReactQueryDevTools } from "@dev-plugins/react-query"
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet"
import { PortalHost } from "@rn-primitives/portal"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

const queryClient = new QueryClient({})

export default function RootLayout() {
  useReactQueryDevTools(queryClient)

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView>
        <StatusBar backgroundColor="#61dafb" barStyle="light-content" />
        <BottomSheetModalProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </BottomSheetModalProvider>
      </GestureHandlerRootView>
      <PortalHost />
    </QueryClientProvider>
  )
}

import React from "react"
import { View } from "react-native"
import { Link, Stack } from "expo-router"

const NotFoundScreen = () => {
  return (
    <>
      <Stack.Screen options={{ title: "Oops! Not Found" }} />
      <View className="flex-1 items-center justify-center bg-[#25292e]">
        <Link href="/(traders)/perps/(tabs)" className="text-xl underline">
          Go back to Home screen!
        </Link>
      </View>
    </>
  )
}

export default NotFoundScreen

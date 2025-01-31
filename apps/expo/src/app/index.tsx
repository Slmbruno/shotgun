import React from "react"
import { ScrollView, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Link } from "expo-router"

const index = () => {
  return (
    <SafeAreaView className="h-full bg-background">
      <ScrollView contentContainerClassName="h-full">
        <View className="my-auto items-center">
          <Text className="text-5xl font-bold text-white">
            SHOTGUN.<Text className="text-green-400">FUN</Text>
          </Text>

          <Link
            replace
            href="/(traders)/perps/(tabs)"
            className="hover mt-20 animate-pulse rounded-2xl border border-green-300 bg-white/10 p-4"
          >
            <Text className="text-xl font-semibold text-white">Join now!</Text>
          </Link>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default index

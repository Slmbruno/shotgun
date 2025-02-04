import React from "react"
import { Text, View } from "react-native"

import { ReferralSeriesData } from "~/app/(traders)/referrals"

type Props = {
  data: ReferralSeriesData[]
}

const ReferralsChart = ({ data }: Props) => {
  return (
    <View>
      <Text>ReferralsChart</Text>
      <Text>{JSON.stringify(data)}</Text>
    </View>
  )
}

export default ReferralsChart

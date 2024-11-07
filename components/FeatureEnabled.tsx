import { ReactNode } from "react"

import { FEATURE_FlAGS, FeatureFlagName } from "~/constants/featureFlags"

type Props = {
  children: ReactNode
  featureFlag: FeatureFlagName
}

const FeatureEnabled = ({ children, featureFlag }: Props) => {
  return FEATURE_FlAGS[featureFlag] ? children : null
}

export default FeatureEnabled

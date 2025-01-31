import { ReactNode } from "react"

import { canViewFeature, FeatureFlagName } from "~/lib/featureFlags"

type Props = {
  featureFlag: FeatureFlagName
  children: ReactNode
}
export function FeatureEnabled({ featureFlag, children }: Props) {
  return canViewFeature(featureFlag /* getUser() */) ? children : null
}

export type FeatureFlagName = keyof typeof FEATURE_FlAGS

export const FEATURE_FlAGS = {
  DISABLED_FEATURE: process.env.NEXT_PUBLIC_DISABLED_FEATURE,
}

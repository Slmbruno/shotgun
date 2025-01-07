export type FeatureFlagName = keyof typeof FEATURE_FlAGS

export const FEATURE_FlAGS = {
  DEV_ENV: process.env.NEXT_PUBLIC_DEV_ENV,
  DISABLED_PAGE: process.env.NEXT_PUBLIC_DISABLED_PAGE,
} as const

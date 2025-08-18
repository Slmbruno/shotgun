import { env } from "~/env"

export const apiBaseUrl = env.NEXT_PUBLIC_API_URL
export const solanaApiBaseUrl = env.NEXT_PUBLIC_API_URL + env.NEXT_PUBLIC_SOLANA_API_PATH
export const trenchesApiBaseUrl = env.NEXT_PUBLIC_API_URL + env.NEXT_PUBLIC_TRENCHES_API_PATH
export const perpsApiBaseUrl = env.NEXT_PUBLIC_API_URL + env.NEXT_PUBLIC_PERPS_API_PATH
export const spotApiBaseUrl = env.NEXT_PUBLIC_API_URL + env.NEXT_PUBLIC_SPOT_API_PATH
export const executionApiBaseUrl = env.NEXT_PUBLIC_API_URL + env.NEXT_PUBLIC_EXECUTION_API_PATH

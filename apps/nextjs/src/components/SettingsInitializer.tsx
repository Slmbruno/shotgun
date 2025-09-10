"use client"

import React, { useEffect } from "react"

import {
  useAccountStore,
  useBlacklistStore,
  usePerpsStore,
  useSettingsStore,
  useSpotStore,
} from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"

const SettingsInitializer = ({ children }: { children: React.ReactNode }) => {
  const authToken = useAccountStore((s) => s.authToken)

  const isInitialized = useSettingsStore((s) => s.isInitialized)
  const isInitializedSpot = useSpotStore((s) => s.isInitialized)
  const isInitializedPerps = usePerpsStore((s) => s.isInitialized)
  const isInitializedAccount = useAccountStore((s) => s.isInitialized)
  const isInitializedBlacklist = useBlacklistStore((s) => s.isInitialized)

  const { initializeSettings: initializeSettings } = useSettingsStore((s) => s.actions)
  const { initializeSettings: initializePerpsSettings } = usePerpsStore((s) => s.actions)
  const { initializeSettings: initializeSpotSettings } = useSpotStore((s) => s.actions)
  const { initializeAccountStore } = useAccountStore((s) => s.actions)
  const { initializeBlacklistStore } = useBlacklistStore((s) => s.actions)

  useEffect(() => {
    if (!isInitialized) {
      void initializeSettings(apiBaseUrl, authToken)
    }
  }, [authToken, initializeSettings, isInitialized])

  useEffect(() => {
    if (!isInitializedSpot) {
      void initializeSpotSettings(apiBaseUrl, authToken)
    }
  }, [authToken, initializeSpotSettings, isInitializedSpot])

  useEffect(() => {
    if (!isInitializedPerps) {
      void initializePerpsSettings(apiBaseUrl, authToken)
    }
  }, [authToken, initializePerpsSettings, isInitializedPerps])

  useEffect(() => {
    if (!isInitializedAccount) {
      void initializeAccountStore(apiBaseUrl, authToken)
    }
  }, [authToken, initializeAccountStore, isInitializedAccount])

  useEffect(() => {
    if (!isInitializedBlacklist) {
      void initializeBlacklistStore(apiBaseUrl, authToken)
    }
  }, [authToken, initializeBlacklistStore, isInitializedBlacklist])

  return <>{children}</>
}

export default SettingsInitializer

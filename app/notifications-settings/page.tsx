"use client"

import React from "react"

import { Switch, TabSwitch } from "../../components/ui"

import ManagePriceAlertsDialog from "./ManagePriceAlertsDialog"

const SettingsToggle = ({ label }: { label: string }) => (
  <div className="flex justify-between">
    <p>{label}</p>
    <Switch className="h-fit" onClick={() => {}} />
  </div>
)

const NotificationsSettings = () => {
  return (
    <div
      className="mx-auto flex size-full flex-col py-10 text-destructive-focus"
      style={{ maxWidth: 1330 }}
    >
      <section className="flex flex-col gap-4 border-b border-border-background p-4">
        <div className="flex justify-between">
          <p className="text-base font-semibold">Price Movements</p>
          <button className="text-primary-light">Activate All</button>
        </div>

        <div className="flex justify-between">
          <div>
            <p className="mb-1">Price Alerts</p>
            <ManagePriceAlertsDialog />
          </div>
          <Switch className="h-fit" onClick={() => {}} />
        </div>

        <SettingsToggle label="Wathclist movement" />

        <TabSwitch
          className="w-fit"
          activeTab="5%"
          onChange={() => {}}
          tabs={[
            { label: "5%", value: "5%" },
            { label: "8%", value: "8%" },
            { label: "8%", value: "8%" },
          ]}
        />
      </section>

      <section className="flex flex-col gap-4 border-b border-border-background p-4">
        <div className="flex justify-between">
          <p className="text-base font-semibold">Favorite Traders Movements</p>
          <button className="text-primary-light">Activate All</button>
        </div>

        <SettingsToggle label="Open" />
        <SettingsToggle label="Closed" />
        <SettingsToggle label="Modified" />
        <SettingsToggle label="Liquidated" />
        <SettingsToggle label="About to be Liquidated" />

        <div>
          <TabSwitch
            activeTab="5%"
            className="w-fit"
            onChange={() => {}}
            tabs={[
              { label: "5%", value: "5%" },
              { label: "8%", value: "8%" },
              { label: "8%", value: "8%" },
            ]}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4 border-b border-border-background p-4">
        <div className="flex justify-between">
          <p className="text-base font-semibold">{`Traders I'm Copying Movements`}</p>
          <button className="text-primary-light">Activate All</button>
        </div>

        <SettingsToggle label="Open" />
        <SettingsToggle label="Closed" />
        <SettingsToggle label="Modified" />
        <SettingsToggle label="Liquidated" />
        <SettingsToggle label="About to be Liquidated" />

        <div>
          <TabSwitch
            activeTab="5%"
            className="w-fit"
            onChange={() => {}}
            tabs={[
              { label: "5%", value: "5%" },
              { label: "8%", value: "8%" },
              { label: "8%", value: "8%" },
            ]}
          />
        </div>
      </section>

      <section className="flex flex-col gap-4 border-b border-border-background p-4">
        <div className="flex justify-between">
          <p className="text-base font-semibold">System</p>
          <button className="text-primary-light">Activate All</button>
        </div>

        <SettingsToggle label="Announcements" />
        <SettingsToggle label="New Features" />
        <SettingsToggle label="User proposals status changed" />
        <SettingsToggle label="Affiliate payout issued" />
        <SettingsToggle label="About to be Liquidated" />
      </section>

      <section className="flex flex-col gap-4 border-b border-border-background p-4">
        <div className="flex justify-between">
          <p className="text-base font-semibold">Channels</p>
          <button className="text-primary-light">Activate All</button>
        </div>

        <SettingsToggle label="Webapp" />
        <SettingsToggle label="Browser Push" />
        <SettingsToggle label="Telegram" />
        <SettingsToggle label="Others" />
      </section>

      <section className="flex items-center justify-between p-4">
        <p className="text-text-secondary">
          By unlinking FarnelX to your telegram account you’ll stop receiving notifications through
          telegram.
        </p>
        <button className="rounded-[10px] border border-destructive-light px-4 py-2 text-destructive-light">
          Unlink
        </button>
      </section>
    </div>
  )
}

export default NotificationsSettings

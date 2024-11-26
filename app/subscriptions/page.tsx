"use client"

import React, { useState } from "react"
import { CheckCircle } from "lucide-react"

import { useCurrencyFormatter } from "~/hooks"

import { Button, TabSwitch } from "~/components/ui"

const SubscriptionCard = ({ children }: { children: React.ReactNode }) => (
  <section className="flex flex-1 flex-col justify-between rounded-2xl bg-white/[0.02] p-6 transition-all ease-in-out hover:scale-105">
    {children}
  </section>
)

const SubscriptionsPage = () => {
  const [activeTab, setActiveTab] = useState("Monthly")

  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="relative mx-auto flex size-full max-w-container flex-col justify-between">
      <div>
        <h1 className="mt-12 text-center text-3xl">Choose the right plan for you!</h1>

        <div className="mt-8 flex justify-center">
          <TabSwitch
            size="large"
            className="w-fit"
            activeTab={activeTab}
            onChange={() => setActiveTab((prev) => (prev === "Monthly" ? "Annually" : "Monthly"))}
            tabs={[
              { label: "Monthly", value: "Monthly" },
              { label: "Annually", value: "Annually" },
            ]}
          />
        </div>
      </div>
      <div className="absolute mx-auto grid size-full max-w-container grid-cols-4 place-content-center gap-5 p-6">
        <SubscriptionCard>
          <div className="h-full">
            <h1 className="mb-5 text-center text-lg">Basic</h1>
            <h2 className="mb-8 text-4xl font-bold">{formatCurrency(0)}</h2>

            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 stroke-primary" /> <span>Data range 7d</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 stroke-primary" /> <span>Alert Traders Signal</span>
              </div>
            </div>
          </div>

          <Button className="mt-8 w-full !bg-gradient-to-r from-[rgba(100,123,247,1)] to-[rgba(62,192,220,1)]">
            Upgrade
          </Button>
        </SubscriptionCard>

        <SubscriptionCard>
          <div className="h-full">
            <h1 className="mb-5 text-center text-lg">Standard</h1> <span></span>
            <h2 className="mb-8 text-4xl font-bold">
              {formatCurrency(activeTab === "Monthly" ? 14.99 : 159.99)}
            </h2>
            <Button variant="outline" className="mb-5">
              Free Trial
            </Button>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 stroke-primary" /> <span>Data range 15d</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 stroke-primary" /> <span>Alert Traders Signal</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 stroke-primary" /> <span>Copy Trading</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 stroke-primary" /> <span>1 CEX account</span>
              </div>
            </div>
          </div>
          <Button className="mt-8 w-full !bg-gradient-to-r from-[rgba(100,123,247,1)] to-[rgba(62,192,220,1)]">
            Upgrade
          </Button>
        </SubscriptionCard>

        <section className="relative mx-4 flex flex-1 scale-110 flex-col rounded-2xl bg-gradient-to-r from-[rgba(100,123,247,1)] to-[rgba(62,192,220,1)] p-0.5 transition-all hover:scale-125">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-lg bg-gradient-to-r from-[rgba(100,123,247,1)] to-[rgba(62,192,220,1)] px-2 py-1">
            Best Value!
          </div>

          <div className="flex size-full flex-col justify-between rounded-2xl bg-[#11182C] p-6">
            <div className="h-full">
              <h1 className="mb-5 text-center text-lg">Premium</h1>
              <h2 className="mb-8 text-4xl font-bold">
                {formatCurrency(activeTab === "Monthly" ? 39.99 : 420)}
              </h2>
              <Button variant="outline" className="mb-5">
                Free Trial
              </Button>

              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="size-4 stroke-primary" /> <span>Data range 30d</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="size-4 stroke-primary" />{" "}
                  <span>Alert Traders Signal</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="size-4 stroke-primary" /> <span>Copy size</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="size-4 stroke-primary" /> <span>5 CEX account</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="size-4 stroke-primary" /> <span>Copy Trading</span>
                </div>
              </div>
            </div>

            <Button className="mt-8 w-full !bg-gradient-to-r from-[rgba(100,123,247,1)] to-[rgba(62,192,220,1)]">
              Upgrade
            </Button>
          </div>
        </section>

        <SubscriptionCard>
          <div className="h-full">
            <h1 className="mb-5 text-center text-lg">DegenX</h1>
            <h2 className="mb-8 text-4xl font-bold">
              {formatCurrency(activeTab === "Monthly" ? 99.99 : 1099.99)}
            </h2>
            <Button variant="outline" className="mb-5">
              Free Trial
            </Button>

            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 stroke-primary" /> <span>Data range 60d</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 stroke-primary" /> <span>Alert Traders Signal</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 stroke-primary" /> <span>Copy size</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 stroke-primary" /> <span>Copy Trading</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 stroke-primary" /> <span>20 CEX account</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="size-4 stroke-primary" />{" "}
                <span>Integrated Telegram Bot</span>
              </div>
            </div>
          </div>

          <Button className="mt-8 w-full !bg-gradient-to-r from-[rgba(100,123,247,1)] to-[rgba(62,192,220,1)]">
            Upgrade
          </Button>
        </SubscriptionCard>
      </div>
      <p className="mb-8 text-center text-text-muted">
        * The service does not support refunds. Please consider carefully before making a purchase
      </p>
    </div>
  )
}

export default SubscriptionsPage

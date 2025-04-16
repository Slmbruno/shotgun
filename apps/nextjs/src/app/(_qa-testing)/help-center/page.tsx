"use client"

import React, { useState } from "react"
import { Search } from "lucide-react"

import { Card, CardHeader, CardTitle } from "~/components/Card"
import { Button, Input, Separator } from "~/components/ui"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/Accordion"

import { SOCIAL_LINKS } from "@shotgun/constants/socials"

const Page = () => {
  const [input, setInput] = useState("")

  return (
    <div className="max-w-container mx-auto size-full place-content-center">
      <div className="grid w-full place-content-center text-center">
        <h1 className="mb-5 text-2xl">How can we help?</h1>

        <div className="bg-primary flex-1 rounded-[14px] p-0.5">
          <Input
            prefix={<Search />}
            inputSize="large"
            className="bg-background w-96 text-red-500"
            placeholder="Type a question,topic or issue"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
      </div>

      <section className="mt-28 flex flex-col gap-8">
        <h2 className="ml-4 text-xl">F.A.Q</h2>
        <Card>
          <CardHeader>
            <CardTitle>Account and Billing</CardTitle>
          </CardHeader>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger>Account Settings</AccordionTrigger>
              <AccordionContent className="flex flex-col gap-2 p-4 text-red-500">
                <a className="underline">How to change your plan</a>
                <a className="underline">How to cancel your subscription</a>
                <a className="underline">How to change or reset your password</a>
                <a className="underline">How to keep your account secure</a>
              </AccordionContent>
            </AccordionItem>
            <Separator />
            <AccordionItem value="item-2">
              <AccordionTrigger>Paying for Shotgun</AccordionTrigger>
              <AccordionContent className="flex flex-col gap-2 p-4 text-red-500">
                <a className="underline">Billings and Payments</a>
                <a className="underline">How to remove payment methods from your account</a>
                <a className="underline">How to find your billing date</a>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Privacy and Security</CardTitle>
          </CardHeader>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger>Account Settings</AccordionTrigger>
              <AccordionContent className="flex flex-col gap-2 p-4 text-red-500">
                <a className="underline">How to change your plan</a>
                <a className="underline">How to cancel your subscription</a>
                <a className="underline">How to change or reset your password</a>
                <a className="underline">How to keep your account secure</a>
              </AccordionContent>
            </AccordionItem>
            <Separator />
            <AccordionItem value="item-2">
              <AccordionTrigger>Paying for Shotgun</AccordionTrigger>
              <AccordionContent className="flex flex-col gap-2 p-4 text-red-500">
                <a className="underline">Billings and Payments</a>
                <a className="underline">How to remove payment methods from your account</a>
                <a className="underline">How to find your billing date</a>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Card>
      </section>

      <div className="mt-24 grid place-content-center">
        <p className="mb-5 text-center text-base">Need more help?</p>

        <Button asChild className="w-44">
          <a href={SOCIAL_LINKS.TELEGRAM} target="_blank" rel="noopener noreferrer">
            Contact Us!
          </a>
        </Button>
      </div>
    </div>
  )
}

export default Page

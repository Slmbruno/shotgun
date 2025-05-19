import { useState } from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowRight, CheckCircle, XCircle } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import useWaitingListMutation from "~/app/hooks/useWaitingListMutation"

import Button from "../ui/Button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/Dialog"
import { Form, FormControl, FormField, FormItem, FormLabel } from "../ui/Form"
import Input from "../ui/Input"

const formSchema = z.object({
  email: z.string().email("Invalid email address"),
})

const WaitlistDialog = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState<"success" | "error" | "duplicated" | null>(null)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  })

  const { isSubmitted, errors } = form.formState

  const waitingListMutation = useWaitingListMutation()

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setIsLoading(true)

      const data = await waitingListMutation.mutateAsync(values.email)

      setStatus(data.status as "success" | "error" | "duplicated")

      form.reset()
    } catch (error) {
      setStatus("error")

      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog
      onOpenChange={(open) => {
        if (open) {
          form.reset()
          setStatus(null)
        }
      }}
    >
      <DialogTrigger asChild>
        {/* <Link
            target="_blank"
            href="https://app.shotgun.fun"
            className="group relative inline-flex h-10 items-center justify-start gap-2 overflow-hidden rounded-md bg-[#FAFAFA0D] px-4 py-2"
          >
            <span className="bg-primary absolute top-0 left-0 -mt-1 h-48 w-56 -translate-x-56 -translate-y-24 opacity-100 transition-all duration-500 ease-in-out group-hover:-translate-x-8"></span>
            <span className="text-foreground relative w-full text-left text-sm font-semibold transition-colors duration-200 ease-in-out group-hover:text-[#090909]">
              JOIN THE WAITLIST
            </span>
            <ArrowRight className="stroke-primary relative size-5 group-hover:stroke-[#090909]" />

            <span className="absolute inset-0 rounded-full"></span>
          </Link> */}

        <button className="group relative inline-flex h-10 w-fit cursor-pointer items-center justify-start gap-2 overflow-hidden rounded-md bg-[#FAFAFA0D] px-4 py-2">
          <span className="bg-primary absolute top-0 -left-2 -mt-1 h-48 w-60 -translate-x-60 -translate-y-24 opacity-100 transition-all duration-500 ease-in-out group-hover:-translate-x-8"></span>
          <span className="text-foreground relative w-full text-left text-sm font-semibold transition-colors duration-200 ease-in-out group-hover:text-[#090909]">
            JOIN THE WAITLIST
          </span>

          <ArrowRight className="stroke-primary relative size-5 group-hover:stroke-[#090909]" />

          <span className="absolute inset-0 rounded-full"></span>
        </button>
      </DialogTrigger>

      <DialogContent className="h-[480px] px-14">
        <div className="mx-auto flex flex-col items-center justify-center">
          {status === "success" ? (
            <DialogHeader>
              <CheckCircle className="stroke-primary mx-auto mb-3 size-12" />
              <DialogTitle className="text-primary">You're locked and loaded.</DialogTitle>
              <DialogDescription>
                In the meantime, keep an eye on @shotgundotfun for more updates and leaks.
              </DialogDescription>
            </DialogHeader>
          ) : status === "duplicated" ? (
            <DialogHeader>
              <XCircle className="stroke-alert-foreground mx-auto mb-3 size-12" />
              <DialogTitle className="text-alert-foreground">You’re already locked in.</DialogTitle>
              <DialogDescription>
                Now keep your sights on @shotgundotfun, we’ll let you know when it’s go time.
              </DialogDescription>
            </DialogHeader>
          ) : isSubmitted && errors.email ? (
            <DialogHeader>
              <XCircle className="stroke-destructive-foreground mx-auto mb-3 size-12" />
              <DialogTitle className="text-destructive-foreground">
                Ghost emails don't get invites.
              </DialogTitle>
              <DialogDescription>Use a valid email, we promise not to spam you.</DialogDescription>
            </DialogHeader>
          ) : (
            <DialogHeader>
              <DialogTitle className="text-primary">Join the waitlist</DialogTitle>
              <DialogDescription>
                Enter your email below to get early access and updates before anyone else.
              </DialogDescription>
            </DialogHeader>
          )}

          {status !== "success" && status !== "duplicated" ? (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="mt-9 w-full">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="!text-muted-foreground">Email</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className="mt-2 !h-15"
                          value={field.value || ""}
                          placeholder="example@example.com"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <div className="flex w-full justify-center">
                  <Button
                    type="submit"
                    size="lg"
                    className="mt-9 gap-2 text-black"
                    disabled={isLoading}
                  >
                    {isLoading ? "Submitting..." : "Submit"}
                    <ArrowRight className="relative size-4 stroke-black" />
                  </Button>
                </div>
              </form>
            </Form>
          ) : (
            <DialogFooter>
              <Link
                target="_blank"
                href="https://x.com/shotgundotfun"
                className="bg-foreground mt-10 cursor-pointer rounded-full px-8 py-2 !text-black"
              >
                FOLLOW US ON X
              </Link>
            </DialogFooter>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default WaitlistDialog

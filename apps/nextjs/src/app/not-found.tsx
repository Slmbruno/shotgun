import Link from "next/link"

import { buttonVariants } from "~/components/ui/Button"

export default function NotFound() {
  return (
    <div className="grid h-full place-content-center text-center">
      <h1 className="mt-6 text-7xl">Ooops!</h1>
      <h1 className="text-muted-foreground mt-2 mb-8">(404)</h1>
      <p className="mb-8">Seems like we couldn&apos;t find what you are looking for ...</p>
      <Link href="/" className={buttonVariants({ variant: "default" })}>
        Return to Homepage
      </Link>
    </div>
  )
}

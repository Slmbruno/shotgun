import Link from "next/link"

import { Button } from "~/components/ui"

export default function NotFound() {
  return (
    <div className="grid min-w-0 flex-1 place-content-center text-center">
      <h1 className="mt-6 text-6xl">Ooops!</h1>
      <h1 className="text-foreground-tertiary mt-2 mb-8">(404)</h1>
      <p className="mb-8">Seems like we couldn&apos;t find what you are looking for ...</p>

      <Button asChild>
        <Link href="/">Return to Homepage</Link>
      </Button>
    </div>
  )
}

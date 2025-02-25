import Link from "next/link"

import { Button } from "../components/ui"

export default function NotFound() {
  return (
    <div className="grid h-full place-content-center text-center">
      <h1 className="mt-6 text-7xl">Ooops!</h1>
      <h1 className="mb-8 mt-2 text-muted-foreground">(404)</h1>
      <p className="mb-8">Seems like we couldn&apos;t find what you are looking for ...</p>
      <Button asChild>
        <Link href="/">Return to Homepage</Link>
      </Button>
    </div>
  )
}

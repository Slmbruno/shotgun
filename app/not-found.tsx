import Link from "next/link"

import { Button } from "../components/ui"

export default function NotFound() {
  return (
    <div className="grid h-full place-content-center text-center">
      <h1 className="mb-8 mt-6 text-7xl">404</h1>
      <Button asChild>
        <Link href="/">Return to Homepage</Link>
      </Button>
    </div>
  )
}

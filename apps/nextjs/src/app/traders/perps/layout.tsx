import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Shotgun.fun | Perps Trading",
  description: "Trade perpetual futures on Shotgun.fun",
  openGraph: {
    title: "Shotgun.fun | Perps Trading",
    description: "Trade perpetual futures on Shotgun.fun",
  },
}

export default function PerpsLayout({ children }: { children: React.ReactNode }) {
  return children
}

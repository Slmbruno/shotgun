import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Shotgun.fun | Spot Trading",
  description: "Discover and trade spot markets on Shotgun.fun",
  openGraph: {
    title: "Shotgun.fun | Spot Trading",
    description: "Discover and trade spot markets on Shotgun.fun",
  },
}

export default function SpotLayout({ children }: { children: React.ReactNode }) {
  return children
}

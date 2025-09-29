"use client"

import { useKolsDataQuery } from "@shotgun/hooks"

import { apiBaseUrl } from "~/constants"

export default function KolsPage() {
  const { kols } = useKolsDataQuery(apiBaseUrl)

  return (
    <div className="container mx-auto p-6">
      <h1 className="mb-6 text-3xl font-bold">KOLs Data</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Object.values(kols).map((kol, index) => (
          <div key={index} className="rounded-lg border p-4 shadow-md">
            <div className="mb-4 flex items-center gap-4">
              <img
                src={kol.avatar}
                alt={kol.name}
                className="h-16 w-16 rounded-full object-cover"
              />
              <div>
                <h2 className="text-xl font-semibold">{kol.name}</h2>
                <p className="text-sm text-gray-600">@{kol.twitter}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div>
                <span className="font-medium">Main Wallet:</span>
                <p className="font-mono text-sm break-all">{kol.mainWallet}</p>
              </div>

              <div>
                <span className="font-medium">All Wallets ({kol.wallets.length}):</span>
                <div className="space-y-1">
                  {kol.wallets.map((wallet, walletIndex) => (
                    <p
                      key={walletIndex}
                      className="rounded bg-gray-100 p-1 font-mono text-sm break-all text-gray-800"
                    >
                      {wallet}
                    </p>
                  ))}
                </div>
              </div>

              {kol.telegram && (
                <div>
                  <span className="font-medium">Telegram:</span>
                  <p className="text-sm">@{kol.telegram}</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

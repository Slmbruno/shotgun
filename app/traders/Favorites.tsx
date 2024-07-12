import React from 'react'
import { Plus } from 'lucide-react'
import useFavoritesList from './hooks/favorites/useFavoritesList'
import { useSettingsStore } from '../../stores'

const Indicator = () => (
  <div className="absolute left-0 top-1/2 h-9 w-1 -translate-y-1/2 rounded-r-md bg-primary" />
)

const Favorites = () => {
  const wallet = useSettingsStore((s) => s.wallet)

  const { data } = useFavoritesList(wallet?.address || '')

  console.log(data)

  return (
    <div className="flex h-full w-full flex-col">
      <button
        disabled
        className="flex items-center gap-3 px-3 py-4 text-primary disabled:opacity-50"
      >
        <Plus size={20} />
        <p>Add List</p>
      </button>

      {data?.map((entry) => (
        <button
          key={entry.id}
          className="relative flex flex-col border-y border-border-secondary bg-gradient-to-r from-[rgba(217,251,205,0.05)] to-[rgba(23,26,43,0.05)] px-4 py-3"
        >
          <Indicator />

          <p>
            {entry.name} <span className="text-text-muted">Perps</span>
          </p>
          <p className="text-text-secondary">{entry.list_users.length} Traders</p>
        </button>
      ))}
    </div>
  )
}

export default Favorites

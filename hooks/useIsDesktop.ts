import { useEffect, useState } from 'react'

const useIsDesktop = () => {
  const [width, setWidth] = useState<number>(window.innerWidth)

  useEffect(() => {
    function handleWindowSizeChange() {
      setWidth(window.innerWidth)
    }

    window.addEventListener('resize', handleWindowSizeChange)

    return () => {
      window.removeEventListener('resize', handleWindowSizeChange)
    }
  }, [])

  const isDesktop = width > 1024 // tailwind lg: def

  return isDesktop
}

export default useIsDesktop

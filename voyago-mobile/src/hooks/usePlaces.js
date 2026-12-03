import { useEffect, useState } from 'react'
import { fetchWiki } from '../lib/wiki'

// Rezultat { [titlu]: { img, lat, lon } }, completat pe măsură ce sosesc răspunsurile.
export default function usePlaces(titles) {
  const [places, setPlaces] = useState({})
  const key = titles.join('|')

  useEffect(() => {
    let cancelled = false
    for (const title of key ? key.split('|') : []) {
      fetchWiki(title).then((w) => {
        if (!cancelled && w) {
          setPlaces((p) => ({ ...p, [title]: { img: w.img || '', lat: w.lat ?? null, lon: w.lon ?? null } }))
        }
      })
    }
    return () => {
      cancelled = true
    }
  }, [key])

  return places
}

import { useEffect, useState } from 'react'
import { readStorage, removeStorage, writeStorage } from '../lib/storage'

// Ca useState, dar valoarea se păstrează în AsyncStorage.
// Returnează și `loaded`: false cât timp se citește valoarea salvată.
export default function useStoredState(key, initialValue) {
  const [value, setValue] = useState(initialValue)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    readStorage(key, initialValue).then((saved) => {
      if (!cancelled) {
        setValue(saved)
        setLoaded(true)
      }
    })
    return () => {
      cancelled = true
    }
    // initialValue e doar valoarea de start; nu vrem să recitim la fiecare randare
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    if (!loaded) return
    if (value === null || value === undefined) removeStorage(key)
    else writeStorage(key, value)
  }, [key, value, loaded])

  return [value, setValue, loaded]
}

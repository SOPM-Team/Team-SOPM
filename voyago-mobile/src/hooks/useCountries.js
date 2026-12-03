import { useEffect, useState } from 'react'
import { CODES, FALLBACK } from '../data/countries'

const API = 'https://restcountries.com/v3.1'
const FIELDS = 'name,cca2,capital,flags,population,currencies,translations'

async function fetchCountries(url) {
  const r = await fetch(url)
  if (!r.ok) throw new Error('HTTP ' + r.status)
  const data = await r.json()
  const list = CODES.map((c) => data.find((x) => x.cca2 === c)).filter(Boolean)
  if (list.length < CODES.length) throw new Error('Răspuns incomplet')
  return list
}

// status: 'loading' | 'success' | 'fallback'
export default function useCountries() {
  const [countries, setCountries] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let cancelled = false
    async function load() {
      const base = `${API}/alpha?codes=${CODES.join(',')}`
      for (const url of [`${base}&fields=${FIELDS}`, base]) {
        try {
          const list = await fetchCountries(url)
          if (cancelled) return
          setCountries(list)
          setStatus('success')
          return
        } catch (e) {
          console.warn('REST Countries a eșuat:', e.message)
        }
      }
      if (!cancelled) {
        setCountries(FALLBACK)
        setStatus('fallback')
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  return { countries, status }
}

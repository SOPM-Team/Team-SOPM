import { useEffect, useRef, useState } from 'react'

let loader
// încarcă scriptul Google Maps o singură dată
function loadGoogleMaps() {
  if (window.google?.maps) return Promise.resolve(window.google.maps)
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      const key = import.meta.env.VITE_GOOGLE_MAPS_KEY
      if (!key) return reject(new Error('Lipsește VITE_GOOGLE_MAPS_KEY'))
      window.initVoyagoMap = () => resolve(window.google.maps)
      const s = document.createElement('script')
      s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&callback=initVoyagoMap&loading=async`
      s.onerror = () => reject(new Error('Scriptul Google Maps nu s-a încărcat'))
      document.head.append(s)
    })
  }
  return loader
}

function popupContent(marker) {
  const box = document.createElement('div')
  const title = document.createElement('b')
  title.textContent = marker.name
  box.append(title, document.createElement('br'), document.createTextNode(marker.label))
  return box
}

// Harta Google. `center` = {lat, lon} (țara), `markers` = [{ name, label, lat, lon }]
export default function PoiMap({ center, markers }) {
  const elRef = useRef(null)
  const mapRef = useRef(null)
  const pinsRef = useRef([])
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    // Google apelează funcția asta dacă respinge cheia
    window.gm_authFailure = () => setError('Google a respins cheia API')
    loadGoogleMaps()
      .then((maps) => {
        if (!active) return
        mapRef.current = new maps.Map(elRef.current, { center: { lat: 48, lng: 12 }, zoom: 4 })
        setReady(true)
      })
      .catch((e) => active && setError(e.message))
    return () => { active = false }
  }, [])

  // fără marcaje încă: centrăm pe reperul țării
  useEffect(() => {
    if (!ready || !center || markers.length) return
    mapRef.current.setCenter({ lat: center.lat, lng: center.lon })
    mapRef.current.setZoom(5)
  }, [ready, center, markers.length])

  // desenăm marcajele atracțiilor
  useEffect(() => {
    if (!ready) return
    const { maps } = window.google
    const map = mapRef.current
    const info = new maps.InfoWindow()
    const bounds = new maps.LatLngBounds()
    pinsRef.current = markers.map((m) => {
      const position = { lat: m.lat, lng: m.lon }
      const pin = new maps.Marker({
        map,
        position,
        title: m.name,
        icon: { path: maps.SymbolPath.CIRCLE, scale: 9, fillColor: '#E4572E', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 2 },
      })
      pin.addListener('click', () => {
        info.setContent(popupContent(m))
        info.open({ map, anchor: pin })
      })
      bounds.extend(position)
      return pin
    })
    if (markers.length === 1) {
      map.setCenter(bounds.getCenter())
      map.setZoom(13)
    } else if (markers.length) {
      map.fitBounds(bounds, 40)
    }
    return () => {
      info.close()
      pinsRef.current.forEach((p) => p.setMap(null))
    }
  }, [ready, markers])

  return (
    <>
      {error && <p className="muted" role="alert">Harta nu poate fi afișată: {error}.</p>}
      <div ref={elRef} className="map" role="region" aria-label="Harta punctelor de interes" />
    </>
  )
}

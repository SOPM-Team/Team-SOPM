// Poză + coordonate dintr-un articol Wikipedia. Cache în memorie (se resetează la repornirea aplicației).
const cache = new Map()

export async function fetchWiki(title) {
  if (cache.has(title)) return cache.get(title)
  try {
    const url =
      'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1' +
      `&titles=${encodeURIComponent(title)}&prop=pageimages|coordinates&piprop=thumbnail&pithumbsize=800&colimit=1`
    const data = await (await fetch(url)).json()
    const page = Object.values(data.query?.pages || {})[0]
    const value =
      page && !('missing' in page)
        ? { img: page.thumbnail?.source || '', lat: page.coordinates?.[0]?.lat, lon: page.coordinates?.[0]?.lon }
        : null
    cache.set(title, value)
    return value
  } catch {
    return null
  }
}

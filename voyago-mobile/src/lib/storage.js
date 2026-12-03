import AsyncStorage from '@react-native-async-storage/async-storage'

// Echivalentul lui localStorage pe telefon. Atenție: toate funcțiile sunt ASINCRONE.
export async function readStorage(key, fallback = null) {
  try {
    const raw = await AsyncStorage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw) ?? fallback
  } catch {
    return fallback
  }
}

export async function writeStorage(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignorat: aplicația merge mai departe fără persistență */
  }
}

export async function removeStorage(key) {
  try {
    await AsyncStorage.removeItem(key)
  } catch {
    /* ignorat */
  }
}

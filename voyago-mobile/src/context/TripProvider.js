import { createContext, useContext, useMemo } from 'react'
import useStoredState from '../hooks/useStoredState'
import { toSavedCountry } from '../data/countries'

const TripContext = createContext(null)
export const useTrip = () => useContext(TripContext)

// Starea călătoriei, partajată între ecrane. Aceleași chei ca pe site, dar în AsyncStorage.
export default function TripProvider({ children }) {
  const [country, setCountry, l1] = useStoredState('selectedCountry', null)
  const [pois, setPois, l2] = useStoredState('selectedPOIs', [])
  const [budget, setBudget, l3] = useStoredState('budgetInputs', {})
  const [bookings, setBookings, l4] = useStoredState('bookings', [])
  const ready = l1 && l2 && l3 && l4

  const value = useMemo(
    () => ({
      ready,
      country,
      pois,
      budget,
      bookings,
      setPois,
      setBudget,
      chooseCountry(c) {
        setCountry(toSavedCountry(c))
        setPois([])
      },
      addBooking: (b) => setBookings((current) => [...current, b]),
      deleteBooking: (id) => setBookings((current) => current.filter((b) => b.id !== id)),
    }),
    [ready, country, pois, budget, bookings, setCountry, setPois, setBudget, setBookings],
  )

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>
}

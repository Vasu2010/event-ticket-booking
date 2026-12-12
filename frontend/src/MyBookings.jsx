
import { useEffect, useState } from 'react'

const API = 'http://127.0.0.1:8000'

function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelLoading, setCancelLoading] = useState(null)
  const [message, setMessage] = useState('')

  async function fetchBookings() {
    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('token')

      if (!token) {
        throw new Error('Please log in to view your bookings.')
      }

      const bookingResponse = await fetch(`${API}/api/bookings/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const bookingData = await bookingResponse.json().catch(() => ({}))

      if (bookingResponse.status === 401) {
        throw new Error('Your session has expired. Please log in again.')
      }

      if (!bookingResponse.ok) {
        throw new Error(
          bookingData.detail || 'Unable to load your bookings.'
        )
      }

      const bookingList = Array.isArray(bookingData) ? bookingData : []
      setBookings(bookingList)

      // Load upcoming events first.
      const eventResponse = await fetch(`${API}/api/events/`)
      let eventList = []

      if (eventResponse.ok) {
        const eventData = await eventResponse.json()
        eventList = Array.isArray(eventData) ? eventData : []
      }

      // Also load individual event details for bookings whose events
      // are no longer included in the upcoming-events list.
      const missingEventIds = [
        ...new Set(
          bookingList
            .map((booking) => booking.event_id)
            .filter(
              (eventId) =>
                !eventList.some((event) => event.id === eventId)
            )
        ),
      ]

      const missingEvents = await Promise.all(
        missingEventIds.map(async (eventId) => {
          try {
            const response = await fetch(`${API}/api/events/${eventId}`)

            if (!response.ok) return null

            return await response.json()
          } catch {
            return null
          }
        })
      )

      setEvents([
        ...eventList,
        ...missingEvents.filter(Boolean),
      ])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  async function cancelBooking(bookingId) {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    )

    if (!confirmed) return

    setCancelLoading(bookingId)
    setMessage('')
    setError('')

    try {
      const token = localStorage.getItem('token')

      if (!token) {
        throw new Error('Please log in again to cancel your booking.')
      }

      const response = await fetch(
        `${API}/api/bookings/${bookingId}/cancel`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json().catch(() => ({}))

      if (response.status === 401) {
        throw new Error('Your session has expired. Please log in again.')
      }

      if (!response.ok) {
        throw new Error(
          data.detail || 'Unable to cancel this booking.'
        )
      }

      setMessage('Your booking has been cancelled successfully!')

      await fetchBookings()
    } catch (err) {
      setError(err.message)
    } finally {
      setCancelLoading(null)
    }
  }

  function getEvent(eventId) {
    return events.find((event) => event.id === eventId)
  }

  function canCancelBooking(event, booking) {
    if (!event?.date || booking.status?.toLowerCase() !== 'confirmed') {
      return false
    }

    const eventDate = new Date(event.date)

    return (
      !Number.isNaN(eventDate.getTime()) &&
      eventDate.getTime() > Date.now()
    )
  }

  function exploreEvents() {
    window.dispatchEvent(new Event('explore-events'))
  }

  function formatEventDate(date) {
    if (!date) return 'Date unavailable'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable'
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    })
  }

  return (
    <section className="min-h-screen bg-[#faf8f5] px-6 py-16 lg:px-10">
      <div className="mx-auto max-w-6xl">

        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a18acb]">
              YOUR COLLECTION
            </p>

            <h1 className="mt-4 font-serif text-5xl italic text-[#302b35]">
              My Bookings.
            </h1>

            <p className="mt-4 text-sm text-stone-500">
              All your experiences, together in one place.
            </p>
          </div>

          <div className="rounded-2xl border border-[#e5d9ef] bg-[#f1eafa] px-5 py-4">
            <p className="text-xs text-[#8973ad]">
              TOTAL BOOKINGS
            </p>

            <p className="mt-1 text-2xl font-semibold text-[#66547e]">
              {bookings.length}
            </p>
          </div>
        </div>

        {message && (
          <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-5 text-sm text-green-700">
            {message}
          </div>
        )}

        {loading && (
          <div className="mt-16 py-12 text-center text-stone-500">
            Loading your experiences...
          </div>
        )}

        {error && (
          <div className="mt-10 rounded-2xl bg-rose-50 p-6 text-rose-600">
            <p>{error}</p>

            <button
              onClick={fetchBookings}
              className="mt-3 underline"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div className="mt-12 rounded-[2rem] border border-stone-200 bg-white px-6 py-20 text-center shadow-sm">
            <div className="text-5xl">🎟️</div>

            <h2 className="mt-6 font-serif text-3xl italic">
              Your story starts here.
            </h2>

            <p className="mt-3 text-sm text-stone-400">
              You haven't booked any experiences yet.
            </p>

            <button
              onClick={exploreEvents}
              className="mt-8 rounded-full bg-[#a994d6] px-8 py-4 text-sm font-semibold text-white transition hover:bg-[#9279c4]"
            >
              Explore events ↗
            </button>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && (
          <div className="mt-12 space-y-6">
            {bookings.map((booking) => {
              const event = getEvent(booking.event_id)

              const isCancelled =
                booking.status?.toLowerCase() === 'cancelled'

              const canCancel = canCancelBooking(event, booking)

              return (
                <article
                  key={booking.id}
                  className="overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-sm transition hover:shadow-lg"
                >
                  <div className="grid md:grid-cols-[260px_1fr]">

                    <div className="relative min-h-52 bg-[#eae3f2]">
                      {event ? (
                        <img
                          src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900"
                          alt={event.name}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full min-h-52 items-center justify-center text-5xl">
                          🎟️
                        </div>
                      )}
                    </div>

                    <div className="p-6 sm:p-8">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#a18acb]">
                          BOOKING #{booking.id}
                        </p>

                        <span
                          className={`rounded-full px-4 py-2 text-xs font-semibold capitalize ${
                            isCancelled
                              ? 'bg-rose-50 text-rose-600'
                              : 'bg-[#e9f3e9] text-[#527d55]'
                          }`}
                        >
                          {booking.status || 'Confirmed'}
                        </span>
                      </div>

                      <h2 className="mt-4 font-serif text-3xl text-[#302b35]">
                        {event
                          ? event.name
                          : `Event #${booking.event_id}`}
                      </h2>

                      <p className="mt-3 text-sm text-stone-500">
                        {event
                          ? `${event.venue} · ${formatEventDate(event.date)}`
                          : 'Event details unavailable'}
                      </p>

                      <div className="mt-7 grid grid-cols-2 gap-5 border-t border-stone-100 pt-6 sm:grid-cols-3">
                        <div>
                          <p className="text-xs text-stone-400">
                            Tickets
                          </p>

                          <p className="mt-2 font-semibold">
                            {booking.tickets}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-stone-400">
                            Total amount
                          </p>

                          <p className="mt-2 font-semibold">
                            ₹{Number(booking.total_price).toLocaleString('en-IN')}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-stone-400">
                            Booking date
                          </p>

                          <p className="mt-2 text-sm font-semibold">
                            {booking.booking_time
                              ? new Date(
                                  booking.booking_time
                                ).toLocaleDateString('en-IN')
                              : 'N/A'}
                          </p>
                        </div>
                      </div>

                      {!isCancelled && canCancel && (
                        <div className="mt-7 border-t border-stone-100 pt-6">
                          <button
                            onClick={() => cancelBooking(booking.id)}
                            disabled={cancelLoading !== null}
                            className="rounded-full border border-rose-200 bg-rose-50 px-6 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {cancelLoading === booking.id
                              ? 'Cancelling...'
                              : 'Cancel Booking'}
                          </button>
                        </div>
                      )}

                      {!isCancelled && event && !canCancel && (
                        <p className="mt-7 border-t border-stone-100 pt-6 text-sm text-stone-400">
                          Cancellation is no longer available for this event.
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <div className="mt-12 text-center">
          <button
            onClick={exploreEvents}
            className="rounded-full border border-stone-300 bg-white px-7 py-3 text-sm font-semibold text-stone-600 transition hover:border-[#a994d6] hover:text-[#9279c4]"
          >
            ← Explore more events
          </button>
        </div>

      </div>
    </section>
  )
}

export default MyBookings

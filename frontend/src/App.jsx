
import { useEffect, useMemo, useState } from 'react'
import Login from './Login'
import MyBookings from './MyBookings'
import AdminDashboard from './AdminDashboard'

const API = 'http://127.0.0.1:8000'

const eventImages = [
  'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=1000',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1000',
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000',
]

function getEventImage(event, index) {
  const category = (event.category || '').toLowerCase()

  if (category.includes('tech') || category.includes('ai')) {
    return eventImages[3]
  }

  if (category.includes('music') || category.includes('concert')) {
    return eventImages[1]
  }

  if (category.includes('art') || category.includes('design')) {
    return 'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=1000'
  }

  return eventImages[index % eventImages.length]
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function isEventStarted(event) {
  return new Date(event.date).getTime() <= Date.now()
}

function App() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showLogin, setShowLogin] = useState(false)
  const [showBookings, setShowBookings] = useState(false)

  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem('token'))
  )

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null
    } catch {
      return null
    }
  })

  const [showAdminDashboard, setShowAdminDashboard] = useState(false)
  const isAdmin = currentUser?.role === 'admin'

  const [message, setMessage] = useState('')

  // Search and advanced filters
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  const [selectedEvent, setSelectedEvent] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [bookingLoading, setBookingLoading] = useState(false)

  async function fetchEvents() {
    try {
      const response = await fetch(`${API}/api/events/`)

      if (!response.ok) {
        throw new Error('Unable to load events. Please try again.')
      }

      const data = await response.json()
      setEvents(data)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  useEffect(() => {
    function handleExploreEvents() {
      setShowBookings(false)
      setShowAdminDashboard(false)

      setTimeout(() => {
        document.getElementById('events')?.scrollIntoView({
          behavior: 'smooth',
        })
      }, 150)
    }

    window.addEventListener('explore-events', handleExploreEvents)

    return () => {
      window.removeEventListener('explore-events', handleExploreEvents)
    }
  }, [])

  const categories = useMemo(() => {
    return [
      'All',
      ...new Set(events.map((event) => event.category)),
    ]
  }, [events])

  // Search + Advanced Filters
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const searchText = search.trim().toLowerCase()

      const eventName = (event.name || '').toLowerCase()
      const eventVenue = (event.venue || '').toLowerCase()
      const eventCategory = (event.category || '').toLowerCase()

      const matchesSearch =
        !searchText ||
        eventName.includes(searchText) ||
        eventVenue.includes(searchText) ||
        eventCategory.includes(searchText)

      const matchesCategory =
        activeCategory === 'All' ||
        event.category === activeCategory

      const eventDate = String(event.date).slice(0, 10)

      const matchesStartDate =
        !startDate || eventDate >= startDate

      const matchesEndDate =
        !endDate || eventDate <= endDate

      const price = Number(event.ticket_price)

      const matchesMinPrice =
        minPrice === '' || price >= Number(minPrice)

      const matchesMaxPrice =
        maxPrice === '' || price <= Number(maxPrice)

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStartDate &&
        matchesEndDate &&
        matchesMinPrice &&
        matchesMaxPrice
      )
    })
  }, [
    events,
    search,
    activeCategory,
    startDate,
    endDate,
    minPrice,
    maxPrice,
  ])

  function clearFilters() {
    setSearch('')
    setActiveCategory('All')
    setStartDate('')
    setEndDate('')
    setMinPrice('')
    setMaxPrice('')
  }

  function handleLoginSuccess(user) {
    setIsLoggedIn(true)
    setCurrentUser(user)
    setShowLogin(false)
    setShowBookings(false)
    setShowAdminDashboard(false)
    setMessage('Welcome back! You are successfully logged in.')
  }

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    setIsLoggedIn(false)
    setCurrentUser(null)
    setShowBookings(false)
    setShowAdminDashboard(false)

    setMessage('You have been logged out.')
  }

  function openBooking(event) {
    if (isEventStarted(event)) {
      setMessage('Booking is closed because this event has already started.')
      return
    }

    if (event.seats_available <= 0) {
      setMessage('Sorry, this event is sold out.')
      return
    }

    if (!localStorage.getItem('token')) {
      setShowLogin(true)
      setMessage('Please login before booking your tickets.')
      return
    }

    setSelectedEvent(event)
    setQuantity(1)
  }

  async function confirmBooking() {
    const token = localStorage.getItem('token')

    if (!token || !selectedEvent) return

    setBookingLoading(true)

    try {
      const response = await fetch(`${API}/api/bookings/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          event_id: selectedEvent.id,
          tickets: quantity,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string'
            ? data.detail
            : JSON.stringify(data.detail || data)
        )
      }

      setSelectedEvent(null)
      setMessage('Your tickets are booked successfully!')
      await fetchEvents()
    } catch (err) {
      setMessage(`Booking failed: ${err.message}`)
    } finally {
      setBookingLoading(false)
    }
  }

  if (showLogin) {
    return (
      <div className="relative min-h-screen bg-[#faf8f5]">
        <button
          onClick={() => setShowLogin(false)}
          className="absolute left-5 top-5 z-20 rounded-full border border-stone-200 bg-white px-5 py-3 text-sm font-medium text-stone-700 shadow-sm transition hover:bg-stone-100"
        >
          ← Back to Evently
        </button>

        <Login onLoginSuccess={handleLoginSuccess} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#302b35]">

      {/* NAVIGATION */}
      <nav className="sticky top-0 z-40 border-b border-stone-200/70 bg-[#faf8f5]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-5 sm:px-5 lg:px-10">

          <button
            onClick={() => {
              setShowBookings(false)
              setShowAdminDashboard(false)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className="shrink-0 text-2xl font-black tracking-tight sm:text-3xl"
          >
            evently<span className="text-[#a994d6]">.</span>
          </button>

          <div className="flex items-center gap-3 whitespace-nowrap text-[11px] font-medium text-stone-500 sm:gap-4 sm:text-xs lg:gap-9 lg:text-sm">

            <button
              onClick={() => {
                setShowBookings(false)
                setShowAdminDashboard(false)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className={
                !showBookings && !showAdminDashboard
                  ? 'text-[#302b35]'
                  : 'transition hover:text-[#9479c5]'
              }
            >
              Home
            </button>

            <button
              onClick={() => {
                setShowBookings(false)
                setShowAdminDashboard(false)

                setTimeout(() => {
                  document.getElementById('events')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }, 100)
              }}
              className="transition hover:text-[#9479c5]"
            >
              Discover
            </button>

            {isLoggedIn && (
              <button
                onClick={() => {
                  setShowBookings(true)
                  setShowAdminDashboard(false)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className={
                  showBookings
                    ? 'font-bold text-[#9279c4]'
                    : 'transition hover:text-[#9479c5]'
                }
              >
                My Bookings
              </button>
            )}

            {isLoggedIn && isAdmin && (
              <button
                onClick={() => {
                  setShowBookings(false)
                  setShowAdminDashboard(true)
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                className={
                  showAdminDashboard
                    ? 'font-bold text-[#9279c4]'
                    : 'transition hover:text-[#9479c5]'
                }
              >
                Admin Dashboard
              </button>
            )}

            <button
              onClick={() => {
                setShowBookings(false)
                setShowAdminDashboard(false)

                setTimeout(() => {
                  document.getElementById('about')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }, 100)
              }}
              className="transition hover:text-[#9479c5]"
            >
              About
            </button>
          </div>

          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="shrink-0 rounded-full border border-stone-300 bg-white px-3 py-2.5 text-xs font-semibold transition hover:border-rose-300 hover:bg-rose-50 sm:px-5 sm:text-sm"
            >
              Logout
            </button>
          ) : (
            <button
              onClick={() => setShowLogin(true)}
              className="shrink-0 rounded-full bg-[#a994d6] px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-purple-200 transition hover:bg-[#9279c4] sm:px-6 sm:text-sm"
            >
              Sign in ↗
            </button>
          )}
        </div>
      </nav>

      {/* NOTIFICATION */}
      {message && (
        <div className="relative z-20 mx-auto mt-5 max-w-7xl px-6 lg:px-10">
          <div className="rounded-2xl border border-[#d9cde9] bg-[#eee8f6] px-5 py-4 text-sm text-[#66547e]">
            {message}
            <button
              onClick={() => setMessage('')}
              className="float-right font-semibold"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* PAGE CONTENT */}
      {showAdminDashboard && isLoggedIn && isAdmin ? (
        <AdminDashboard
          events={events}
          onRefresh={fetchEvents}
          onMessage={setMessage}
        />
      ) : showBookings && isLoggedIn ? (
        <MyBookings />
      ) : (
        <>
          <main>

            {/* HERO */}
            <section className="mx-auto max-w-7xl px-6 pb-20 pt-16 lg:px-10 lg:pb-28 lg:pt-24">
              <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">

                <div>
                  <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#e5d9ef] bg-[#f1eafa] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#9279c4]">
                    <span className="h-2 w-2 rounded-full bg-[#a994d6]" />
                    Discover something beautiful
                  </div>

                  <h1 className="max-w-2xl text-5xl font-semibold leading-[1.12] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
                    Life is made of
                    <span className="block font-serif italic font-normal text-[#a994d6]">
                      moments.
                    </span>
                    Make yours
                    <span className="block">unforgettable.</span>
                  </h1>

                  <p className="mt-7 max-w-lg text-base leading-8 text-stone-500 sm:text-lg">
                    Find experiences that inspire you. From creative
                    gatherings to unforgettable celebrations, your next
                    favourite memory begins here.
                  </p>

                  <div className="mt-10 flex flex-wrap items-center gap-4">
                    <button
                      onClick={() => {
                        document.getElementById('events')?.scrollIntoView({
                          behavior: 'smooth',
                        })
                      }}
                      className="rounded-full bg-[#302b35] px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-stone-300 transition hover:-translate-y-1 hover:bg-[#51465e]"
                    >
                      Explore experiences ↗
                    </button>

                    <span className="text-sm text-stone-400">
                      Find your next favourite moment.
                    </span>
                  </div>

                  <div className="mt-14 flex gap-10 border-t border-stone-200 pt-7">
                    <div>
                      <p className="text-2xl font-semibold">{events.length}+</p>
                      <p className="mt-1 text-xs tracking-wide text-stone-400">EVENTS</p>
                    </div>

                    <div>
                      <p className="text-2xl font-semibold">01</p>
                      <p className="mt-1 text-xs tracking-wide text-stone-400">DESTINATION</p>
                    </div>

                    <div>
                      <p className="text-2xl font-semibold">∞</p>
                      <p className="mt-1 text-xs tracking-wide text-stone-400">MEMORIES</p>
                    </div>
                  </div>
                </div>

                <div className="relative mx-auto w-full max-w-xl">
                  <div className="absolute -right-5 -top-7 h-32 w-32 rounded-full bg-[#eadff5] blur-2xl" />
                  <div className="absolute -bottom-8 -left-7 h-40 w-40 rounded-full bg-[#f0dce0] blur-3xl" />

                  <div className="relative grid grid-cols-5 gap-3">
                    <div className="col-span-3 overflow-hidden rounded-[2rem] shadow-xl shadow-stone-300/50">
                      <img
                        src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000"
                        alt="Live event celebration"
                        className="h-80 w-full object-cover sm:h-[420px]"
                      />
                    </div>

                    <div className="col-span-2 flex flex-col gap-3 pt-12">
                      <div className="overflow-hidden rounded-[1.6rem]">
                        <img
                          src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=700"
                          alt="Music event"
                          className="h-44 w-full object-cover sm:h-56"
                        />
                      </div>

                      <div className="rounded-[1.6rem] bg-[#e9e0f2] p-5 sm:p-6">
                        <span className="text-2xl">✳</span>
                        <p className="mt-4 font-serif text-xl italic text-[#645278]">
                          Collect moments, not things.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="absolute -bottom-7 left-4 rounded-2xl border border-white bg-white/95 px-5 py-4 shadow-xl shadow-stone-300/40 sm:left-8">
                    <p className="text-xs font-medium text-stone-400">
                      YOUR NEXT ADVENTURE
                    </p>
                    <p className="mt-1 font-semibold">
                      Starts right here ✨
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* EVENTS */}
            <section id="events" className="border-t border-stone-200/70 bg-[#f4f0ec]">
              <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-28">

                <div className="flex flex-col justify-between gap-7 md:flex-row md:items-end">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#a18acb]">
                      THE COLLECTION
                    </p>

                    <h2 className="mt-4 font-serif text-4xl italic sm:text-5xl">
                      Find your next experience.
                    </h2>

                    <p className="mt-4 max-w-lg text-sm leading-7 text-stone-500">
                      Thoughtfully gathered events, made for moments worth remembering.
                    </p>
                  </div>

                  <div className="w-full md:max-w-sm">
                    <div className="flex items-center rounded-full border border-stone-200 bg-white px-5 py-3.5 shadow-sm focus-within:border-[#b9a4df]">
                      <span className="mr-3 text-stone-400">⌕</span>

                      <input
                        type="text"
                        placeholder="Search events or locations..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-transparent text-sm outline-none placeholder:text-stone-400"
                      />
                    </div>
                  </div>
                </div>

                {/* CATEGORY FILTERS */}
                <div className="mt-10 flex flex-wrap gap-3">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setActiveCategory(category)}
                      className={`rounded-full px-6 py-2.5 text-sm font-medium transition ${
                        activeCategory === category
                          ? 'bg-[#302b35] text-white shadow-md'
                          : 'border border-stone-200 bg-white text-stone-500 hover:border-[#b9a4df] hover:text-[#9279c4]'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                {/* ADVANCED FILTERS */}
                <div className="mt-7 rounded-[1.8rem] border border-stone-200 bg-white p-6 shadow-sm sm:p-8">

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a18acb]">
                        REFINE YOUR SEARCH
                      </p>
                      <h3 className="mt-2 font-serif text-2xl italic">
                        Advanced filters
                      </h3>
                    </div>

                    <button
                      onClick={clearFilters}
                      className="rounded-full border border-stone-200 px-5 py-2.5 text-xs font-semibold text-stone-500 transition hover:border-[#b9a4df] hover:bg-[#f5f0fa] hover:text-[#9279c4]"
                    >
                      Clear all filters ↺
                    </button>
                  </div>

                  <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

                    {/* START DATE */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-stone-500">
                        FROM DATE
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        max={endDate || undefined}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full rounded-xl border border-stone-200 bg-[#faf8f5] px-4 py-3 text-sm text-stone-600 outline-none transition focus:border-[#b9a4df]"
                      />
                    </div>

                    {/* END DATE */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-stone-500">
                        TO DATE
                      </label>
                      <input
                        type="date"
                        value={endDate}
                        min={startDate || undefined}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full rounded-xl border border-stone-200 bg-[#faf8f5] px-4 py-3 text-sm text-stone-600 outline-none transition focus:border-[#b9a4df]"
                      />
                    </div>

                    {/* MINIMUM PRICE */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-stone-500">
                        MINIMUM PRICE (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        placeholder="e.g. 100"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        className="w-full rounded-xl border border-stone-200 bg-[#faf8f5] px-4 py-3 text-sm text-stone-600 outline-none transition focus:border-[#b9a4df]"
                      />
                    </div>

                    {/* MAXIMUM PRICE */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-stone-500">
                        MAXIMUM PRICE (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        placeholder="e.g. 2000"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="w-full rounded-xl border border-stone-200 bg-[#faf8f5] px-4 py-3 text-sm text-stone-600 outline-none transition focus:border-[#b9a4df]"
                      />
                    </div>
                  </div>
                </div>

                {/* RESULTS COUNT */}
                {!loading && !error && (
                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-stone-500">
                      Showing <span className="font-bold text-[#302b35]">{filteredEvents.length}</span> of{' '}
                      <span className="font-bold text-[#302b35]">{events.length}</span> events
                    </p>

                    {(search || activeCategory !== 'All' || startDate || endDate || minPrice || maxPrice) && (
                      <span className="rounded-full bg-[#eee8f6] px-4 py-2 text-xs font-semibold text-[#705b91]">
                        Filters applied
                      </span>
                    )}
                  </div>
                )}

                {loading && (
                  <div className="py-20 text-center text-stone-500">
                    Finding beautiful experiences for you...
                  </div>
                )}

                {error && (
                  <div className="mt-10 rounded-2xl bg-rose-50 p-6 text-center text-rose-600">
                    {error}
                    <button
                      onClick={fetchEvents}
                      className="ml-3 underline"
                    >
                      Try again
                    </button>
                  </div>
                )}

                {!loading && !error && filteredEvents.length === 0 && (
                  <div className="mt-12 rounded-3xl border border-stone-200 bg-white px-6 py-20 text-center">
                    <div className="text-4xl">✳</div>
                    <h3 className="mt-5 font-serif text-3xl italic">
                      Nothing here just yet.
                    </h3>
                    <p className="mt-3 text-sm text-stone-400">
                      Try another search or adjust your filters.
                    </p>

                    <button
                      onClick={clearFilters}
                      className="mt-6 rounded-full bg-[#302b35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#51465e]"
                    >
                      Clear all filters
                    </button>
                  </div>
                )}

                {/* EVENT CARDS */}
                <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredEvents.map((event, index) => {
                    const eventStarted = isEventStarted(event)
                    const soldOut = event.seats_available <= 0

                    return (
                      <article
                        key={event.id}
                        className="group overflow-hidden rounded-[1.8rem] border border-stone-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-stone-300/40"
                      >
                        <div className="relative h-60 overflow-hidden">
                          <img
                            src={getEventImage(event, index)}
                            alt={event.name}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          />

                          <div className="absolute left-5 top-5 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-[#67577d] backdrop-blur">
                            {event.category}
                          </div>

                          <div className="absolute bottom-4 right-4 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#302b35] shadow-lg">
                            {formatDate(event.date)}
                          </div>
                        </div>

                        <div className="p-6 sm:p-7">
                          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#a18acb]">
                            AN EXPERIENCE TO REMEMBER
                          </p>

                          <h3 className="mt-3 font-serif text-2xl leading-snug">
                            {event.name}
                          </h3>

                          <div className="mt-5 flex items-center justify-between text-sm text-stone-500">
                            <span>⌖ {event.venue}</span>
                            <span>{event.seats_available} seats left</span>
                          </div>

                          <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-5">
                            <div>
                              <p className="text-xs text-stone-400">Starting from</p>
                              <p className="mt-1 text-2xl font-semibold">
                                ₹{event.ticket_price}
                              </p>
                            </div>

                            <button
                              onClick={() => openBooking(event)}
                              disabled={soldOut || eventStarted}
                              className="rounded-full bg-[#eae3f2] px-6 py-3 text-sm font-semibold text-[#705b91] transition hover:bg-[#a994d6] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {eventStarted
                                ? 'Event started'
                                : soldOut
                                  ? 'Sold out'
                                  : 'Book now ↗'}
                            </button>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              </div>
            </section>

            {/* ABOUT */}
            <section id="about" className="mx-auto max-w-7xl px-6 py-20 lg:px-10 lg:py-28">
              <div className="rounded-[2rem] bg-[#eae3f2] px-8 py-16 text-center sm:px-16">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8973ad]">
                  A LITTLE MORE THAN TICKETS
                </p>

                <h2 className="mx-auto mt-5 max-w-3xl font-serif text-4xl italic leading-tight sm:text-5xl">
                  Because the best stories begin when you show up.
                </h2>

                <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[#776a87]">
                  Evently brings people and experiences together.
                  Discover something new, meet your people and make every
                  occasion count.
                </p>

                <button
                  onClick={() => {
                    document.getElementById('events')?.scrollIntoView({
                      behavior: 'smooth',
                    })
                  }}
                  className="mt-9 rounded-full bg-[#302b35] px-8 py-4 text-sm font-semibold text-white transition hover:bg-[#51465e]"
                >
                  Discover events ↗
                </button>
              </div>
            </section>
          </main>

          {/* FOOTER */}
          <footer className="border-t border-stone-200 bg-[#f4f0ec]">
            <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-6 py-9 sm:flex-row sm:items-center lg:px-10">
              <p className="text-2xl font-black tracking-tight">
                evently<span className="text-[#a994d6]">.</span>
              </p>

              <p className="text-sm text-stone-400">
                Made for moments worth remembering. © 2026 Evently.
              </p>
            </div>
          </footer>
        </>
      )}

      {/* BOOKING MODAL */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#24202b]/50 px-5 py-8 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedEvent(null)
            }
          }}
        >
          <div className="w-full max-w-md rounded-[2rem] bg-[#faf8f5] p-7 shadow-2xl sm:p-9">

            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#a18acb]">
                YOUR EXPERIENCE
              </p>

              <button
                onClick={() => setSelectedEvent(null)}
                className="rounded-full bg-white px-3 py-2 text-stone-500 hover:bg-stone-100"
              >
                ✕
              </button>
            </div>

            <h3 className="mt-5 font-serif text-3xl">
              {selectedEvent.name}
            </h3>

            <p className="mt-3 text-sm text-stone-500">
              {formatDate(selectedEvent.date)} · {selectedEvent.venue}
            </p>

            <div className="mt-8 flex items-center justify-between rounded-2xl bg-white p-5">
              <div>
                <p className="text-sm font-semibold">Tickets</p>
                <p className="mt-1 text-xs text-stone-400">
                  Select your quantity
                </p>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-9 w-9 rounded-full border border-stone-200 text-lg"
                >
                  −
                </button>

                <span className="min-w-5 text-center font-semibold">
                  {quantity}
                </span>

                <button
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(selectedEvent.seats_available, q + 1)
                    )
                  }
                  disabled={quantity >= selectedEvent.seats_available}
                  className="h-9 w-9 rounded-full border border-stone-200 text-lg disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mt-6 flex justify-between border-t border-stone-200 pt-5">
              <span className="text-sm text-stone-500">Total amount</span>
              <span className="text-2xl font-semibold">
                ₹{(selectedEvent.ticket_price * quantity).toFixed(2)}
              </span>
            </div>

            <button
              onClick={confirmBooking}
              disabled={bookingLoading}
              className="mt-7 w-full rounded-full bg-[#a994d6] py-4 text-sm font-bold text-white shadow-lg shadow-purple-200 transition hover:bg-[#9279c4] disabled:opacity-50"
            >
              {bookingLoading ? 'Confirming...' : 'Confirm booking ↗'}
            </button>

            <p className="mt-4 text-center text-xs text-stone-400">
              Your booking will be confirmed after successful submission.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default App

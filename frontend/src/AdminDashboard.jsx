
import { useState } from 'react'

const API = 'http://127.0.0.1:8000'

const emptyForm = {
  code: '',
  name: '',
  venue: '',
  category: '',
  date: '',
  ticket_price: '',
  seats_available: '',
}

function AdminDashboard({ events = [], onRefresh, onMessage }) {
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [selectedEvent, setSelectedEvent] = useState('')
  const [additionalSeats, setAdditionalSeats] = useState('')
  const [loading, setLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState(null)

  const token = localStorage.getItem('token')

  function updateField(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
  }

  function editEvent(event) {
    setEditingId(event.id)

    setForm({
      code: event.code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      date: new Date(event.date).toISOString().slice(0, 16),
      ticket_price: String(event.ticket_price),
      seats_available: String(event.seats_available),
    })

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function submitEvent(event) {
    event.preventDefault()

    if (!token) {
      onMessage?.('Please log in again.')
      return
    }

    setLoading(true)

    try {
      const payload = {
        ...form,
        date: new Date(form.date).toISOString(),
        ticket_price: Number(form.ticket_price),
        seats_available: Number(form.seats_available),
      }

      const response = await fetch(
        editingId
          ? `${API}/api/events/${editingId}`
          : `${API}/api/events/`,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to save event.')
      }

      onMessage?.(
        editingId
          ? 'Event updated successfully!'
          : 'Event created successfully!'
      )

      resetForm()
      await onRefresh?.()
    } catch (error) {
      onMessage?.(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function deleteEvent(eventId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this event?'
    )

    if (!confirmed) return

    setActionLoading(eventId)

    try {
      const response = await fetch(
        `${API}/api/events/${eventId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to delete event.')
      }

      onMessage?.('Event deleted successfully!')
      await onRefresh?.()
    } catch (error) {
      onMessage?.(error.message)
    } finally {
      setActionLoading(null)
    }
  }

  async function addSeats(event) {
    event.preventDefault()

    if (!selectedEvent || Number(additionalSeats) <= 0) {
      onMessage?.('Select an event and enter a valid seat quantity.')
      return
    }

    setActionLoading('seats')

    try {
      const response = await fetch(
        `${API}/api/events/${selectedEvent}/add-seats`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            seats: Number(additionalSeats),
          }),
        }
      )

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to add seats.')
      }

      setAdditionalSeats('')
      setSelectedEvent('')

      onMessage?.('Seats added successfully!')
      await onRefresh?.()
    } catch (error) {
      onMessage?.(error.message)
    } finally {
      setActionLoading(null)
    }
  }

  const fields = [
    { name: 'code', label: 'Event Code', type: 'text' },
    { name: 'name', label: 'Event Name', type: 'text' },
    { name: 'venue', label: 'Venue', type: 'text' },
    { name: 'category', label: 'Category', type: 'text' },
    { name: 'date', label: 'Date & Time', type: 'datetime-local' },
    { name: 'ticket_price', label: 'Ticket Price (₹)', type: 'number' },
    { name: 'seats_available', label: 'Available Seats', type: 'number' },
  ]

  return (
    <main className="min-h-screen bg-[#faf8f5] px-5 py-12 text-[#302b35] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#a18acb]">
            EVENTLY MANAGEMENT
          </p>

          <h1 className="mt-4 font-serif text-4xl italic sm:text-5xl">
            Admin Dashboard
          </h1>

          <p className="mt-4 text-sm text-stone-500">
            Manage your events, update details and add available seats.
          </p>
        </div>

        {/* CREATE / UPDATE EVENT */}
        <section className="mb-12 rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm sm:p-9">
          <div className="mb-8 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#a18acb]">
                EVENT MANAGEMENT
              </p>

              <h2 className="mt-2 font-serif text-2xl">
                {editingId ? 'Update event' : 'Create a new event'}
              </h2>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full border border-stone-200 px-4 py-2 text-sm hover:bg-stone-50"
              >
                Cancel edit
              </button>
            )}
          </div>

          <form onSubmit={submitEvent}>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {fields.map((field) => (
                <label
                  key={field.name}
                  className="block text-sm font-medium text-stone-600"
                >
                  {field.label}

                  <input
                    required
                    name={field.name}
                    type={field.type}
                    min={
                      field.name === 'ticket_price' ||
                      field.name === 'seats_available'
                        ? 0
                        : undefined
                    }
                    step={
                      field.name === 'ticket_price'
                        ? '0.01'
                        : field.name === 'seats_available'
                          ? '1'
                          : undefined
                    }
                    value={form[field.name]}
                    onChange={updateField}
                    className="mt-2 w-full rounded-xl border border-stone-200 bg-[#faf8f5] px-4 py-3 outline-none transition focus:border-[#a994d6]"
                  />
                </label>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-8 rounded-full bg-[#302b35] px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-[#51465e] disabled:opacity-50"
            >
              {loading
                ? 'Saving...'
                : editingId
                  ? 'Update event'
                  : 'Create event ↗'}
            </button>
          </form>
        </section>

        {/* ADD SEATS */}
        <section className="mb-12 rounded-[2rem] border border-stone-200 bg-white p-6 shadow-sm sm:p-9">
          <p className="text-xs font-bold uppercase tracking-widest text-[#a18acb]">
            CAPACITY MANAGEMENT
          </p>

          <h2 className="mt-2 font-serif text-2xl">
            Add available seats
          </h2>

          <form
            onSubmit={addSeats}
            className="mt-6 flex flex-col gap-4 sm:flex-row"
          >
            <select
              required
              value={selectedEvent}
              onChange={(event) => setSelectedEvent(event.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-stone-200 bg-[#faf8f5] px-4 py-3 outline-none focus:border-[#a994d6]"
            >
              <option value="">Select an event</option>

              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name}
                </option>
              ))}
            </select>

            <input
              required
              type="number"
              min="1"
              step="1"
              placeholder="Number of seats"
              value={additionalSeats}
              onChange={(event) => setAdditionalSeats(event.target.value)}
              className="rounded-xl border border-stone-200 bg-[#faf8f5] px-4 py-3 outline-none focus:border-[#a994d6] sm:w-52"
            />

            <button
              type="submit"
              disabled={actionLoading === 'seats'}
              className="rounded-full bg-[#a994d6] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#9279c4] disabled:opacity-50"
            >
              {actionLoading === 'seats' ? 'Adding...' : 'Add seats'}
            </button>
          </form>
        </section>

        {/* EXISTING EVENTS */}
        <section>
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[#a18acb]">
              YOUR COLLECTION
            </p>

            <h2 className="mt-2 font-serif text-3xl italic">
              Manage existing events
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article
                key={event.id}
                className="rounded-[1.5rem] border border-stone-200 bg-white p-6 shadow-sm"
              >
                <p className="text-xs font-bold uppercase tracking-widest text-[#a18acb]">
                  {event.code}
                </p>

                <h3 className="mt-3 font-serif text-2xl">
                  {event.name}
                </h3>

                <p className="mt-3 text-sm text-stone-500">
                  {event.venue} · {event.category}
                </p>

                <div className="mt-5 flex justify-between border-t border-stone-100 pt-4 text-sm">
                  <span className="text-stone-500">
                    Available seats
                  </span>

                  <strong>{event.seats_available}</strong>
                </div>

                <div className="mt-5 flex gap-3">
                  <button
                    type="button"
                    onClick={() => editEvent(event)}
                    className="flex-1 rounded-full bg-[#eae3f2] px-4 py-2.5 text-sm font-semibold text-[#705b91] hover:bg-[#ded2ed]"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteEvent(event.id)}
                    disabled={actionLoading === event.id}
                    className="flex-1 rounded-full bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-100 disabled:opacity-50"
                  >
                    {actionLoading === event.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </article>
            ))}
          </div>

          {events.length === 0 && (
            <p className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
              No events available to manage.
            </p>
          )}
        </section>

      </div>
    </main>
  )
}

export default AdminDashboard

import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function CustomerDashboard({ user }) {
  const [bookings, setBookings] = useState([])
  const [providers, setProviders] = useState([])
  const [form, setForm] = useState({ provider_id: '', category: 'Electrician', date: '', time_slot: '10:00 AM', address: '', notes: '' })
  const set = (k, v) => setForm({ ...form, [k]: v })

  const load = async () => {
    if (!user) return
    const { data } = await supabase.from('bookings').select('*, providers(category)').eq('customer_id', user.id).order('created_at', { ascending: false })
    setBookings(data || [])
    const { data: prov } = await supabase.from('providers').select('*, profiles(full_name)').eq('status', 'approved')
    setProviders(prov || [])
  }

  useEffect(() => {
    load()
    const channel = supabase.channel('bookings-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => load())
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [user])

  const book = async (e) => {
    e.preventDefault()
    if (!user) return alert('Pehle login karo')
    const tracking = 'SH-' + Date.now().toString().slice(-6)
    const { error } = await supabase.from('bookings').insert({
      customer_id: user.id,
      provider_id: form.provider_id,
      category: form.category,
      booking_date: form.date,
      time_slot: form.time_slot,
      address: form.address,
      notes: form.notes,
      status: 'Pending',
      tracking_number: tracking
    })
    if (error) return alert(error.message)
    await supabase.from('notifications').insert({ user_id: providers.find(p => p.id === form.provider_id)?.user_id, message: `New booking ${tracking} - ${form.category}`, type: 'booking' })
    alert('Booking ho gayi! Tracking: ' + tracking)
    load()
  }

  const cancel = async (id) => {
    await supabase.from('bookings').update({ status: 'Cancelled' }).eq('id', id)
    load()
  }

  return (
    <>
      <h2>My Bookings - Customer</h2>
      <div className="card">
        <h3>New Booking</h3>
        <form onSubmit={book}>
          <select onChange={e => set('provider_id', e.target.value)} required>
            <option value="">Provider choose karo</option>
            {providers.map(p => <option key={p.id} value={p.id}>{p.profiles?.full_name} - {p.category} - {p.areas}</option>)}
          </select>
          <select onChange={e => set('category', e.target.value)}>
            <option>Electrician</option><option>Plumber</option><option>Tutor</option><option>Beautician</option><option>Cleaner</option>
          </select>
          <input type="date" onChange={e => set('date', e.target.value)} required />
          <select onChange={e => set('time_slot', e.target.value)}><option>10:00 AM</option><option>02:00 PM</option><option>05:00 PM</option></select>
          <textarea placeholder="Full Address - North Karachi, Sector 5D..." onChange={e => set('address', e.target.value)} required />
          <textarea placeholder="Notes" onChange={e => set('notes', e.target.value)} />
          <button>Confirm Booking</button>
        </form>
      </div>

      <div className="grid">
        {bookings.map(b => (
          <div key={b.id} className="card">
            <b>{b.tracking_number}</b> <span className={`badge ${b.status}`}>{b.status}</span>
            <p>{b.category} • {b.booking_date} • {b.time_slot}</p>
            <p>{b.address}</p>
            {b.status === 'Pending' && <button className="secondary" onClick={() => cancel(b.id)}>Cancel</button>}
          </div>
        ))}
      </div>
    </>
  )
}
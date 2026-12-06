import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function AdminDashboard() {
  const [pending, setPending] = useState([])
  const [bookings, setBookings] = useState([])

  const load = async () => {
    const { data: p } = await supabase.from('providers').select('*, profiles(full_name)').eq('status', 'pending')
    setPending(p || [])
    const { data: b } = await supabase.from('bookings').select('*').order('created_at', { ascending: false })
    setBookings(b || [])
  }
  useEffect(() => { load() }, [])

  const approve = async (id, status) => {
    await supabase.from('providers').update({ status }).eq('id', id)
    load()
  }

  const byCategory = {}
  bookings.forEach(b => { byCategory[b.category] = (byCategory[b.category] || 0) + 1 })

  return (
    <>
      <h2>Admin Dashboard</h2>
      <div className="flex">
        <div className="card"><h3>Total Bookings</h3><h2>{bookings.length}</h2></div>
        <div className="card"><h3>Pending</h3><h2>{bookings.filter(b => b.status === 'Pending').length}</h2></div>
        <div className="card"><h3>Completed</h3><h2>{bookings.filter(b => b.status === 'Completed').length}</h2></div>
      </div>

      <div className="card">
        <h3>Bookings by Category</h3>
        {Object.entries(byCategory).map(([cat, count]) => <p key={cat}>{cat}: {count} bookings</p>)}
      </div>

      <h3>Pending Providers - Approve / Reject</h3>
      {pending.map(p => (
        <div key={p.id} className="card flex">
          <span>{p.profiles?.full_name} - {p.category} - {p.areas}</span>
          <button onClick={() => approve(p.id, 'approved')}>Approve</button>
          <button className="secondary" onClick={() => approve(p.id, 'rejected')}>Reject</button>
        </div>
      ))}
      {pending.length === 0 && <p>Koi pending provider nahi hai.</p>}

      <h3>All Bookings</h3>
      {bookings.map(b => (
        <div key={b.id} className="card"><b>{b.tracking_number}</b> - {b.category} - {b.booking_date} - <span className={`badge ${b.status}`}>{b.status}</span></div>
      ))}
    </>
  )
}
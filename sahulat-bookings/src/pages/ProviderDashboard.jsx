import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function ProviderDashboard({ user }) {
  const [jobs, setJobs] = useState([])
  const [myProvider, setMyProvider] = useState(null)

  const load = async () => {
    if (!user) return
    const { data: prov } = await supabase.from('providers').select('*').eq('user_id', user.id).single()
    setMyProvider(prov)
    if (!prov) return
    const { data } = await supabase.from('bookings').select('*').eq('provider_id', prov.id).order('created_at', { ascending: false })
    setJobs(data || [])
  }

  useEffect(() => {
    load()
    const channel = supabase.channel('provider-jobs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => load())
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [user])

  const updateStatus = async (booking, status) => {
    await supabase.from('bookings').update({ status }).eq('id', booking.id)
    await supabase.from('notifications').insert({ user_id: booking.customer_id, message: `Your booking ${booking.tracking_number} is now ${status}`, type: 'status' })
    load()
  }

  if (!myProvider) return <p>Provider profile nahi mila. Signup dobara karo.</p>
  if (myProvider.status !== 'approved') return <div className="card"><h2>Pending Approval</h2><p>Tumhara account Admin ke approval ka wait kar raha hai. Approved hone ke baad jobs yahan dikhengi.</p></div>

  return (
    <>
      <h2>My Jobs - Provider</h2>
      <p>{myProvider.category} • {myProvider.areas} • Rs {myProvider.price_min}-{myProvider.price_max}</p>
      <div className="grid">
        {jobs.map(j => (
          <div key={j.id} className="card">
            <b>{j.tracking_number}</b> <span className={`badge ${j.status}`}>{j.status}</span>
            <p>{j.category} • {j.booking_date} • {j.time_slot}</p>
            <p>{j.address} • {j.notes}</p>
            <div className="flex">
              {j.status === 'Pending' && <><button onClick={() => updateStatus(j, 'Accepted')}>Accept</button><button className="secondary" onClick={() => updateStatus(j, 'Rejected')}>Reject</button></>}
              {j.status === 'Accepted' && <button onClick={() => updateStatus(j, 'In Progress')}>Start Job</button>}
              {j.status === 'In Progress' && <button onClick={() => updateStatus(j, 'Completed')}>Mark Completed</button>}
            </div>
          </div>
        ))}
      </div>
      {jobs.length === 0 && <p>Abhi koi job nahi hai.</p>}
    </>
  )
}
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import CustomerDashboard from './pages/CustomerDashboard'
import ProviderDashboard from './pages/ProviderDashboard'
import AdminDashboard from './pages/AdminDashboard'

export default function App() {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user || null))
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user || null)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!user) { setProfile(null); return }
    supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => setProfile(data))
  }, [user])

  const logout = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <>
      <div className="navbar">
        <Link to="/" style={{ fontSize: '20px' }}>🌿 Sahulat</Link>
        <div>
          <Link to="/">Home</Link>
          {!user && <><Link to="/login">Login</Link><Link to="/signup">Signup</Link></>}
          {profile?.role === 'customer' && <Link to="/customer">My Bookings</Link>}
          {profile?.role === 'provider' && <Link to="/provider">My Jobs</Link>}
          {profile?.role === 'admin' && <Link to="/admin">Admin</Link>}
          {user && <button className="secondary" onClick={logout} style={{ marginLeft: 12 }}>Logout</button>}
        </div>
      </div>
      <div className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/customer" element={<CustomerDashboard user={user} />} />
          <Route path="/provider" element={<ProviderDashboard user={user} />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </>
  )
}
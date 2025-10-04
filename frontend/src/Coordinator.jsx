import React from 'react'

export default function Coordinator({ profile }){
  const [events, setEvents] = React.useState([])
  const [registered, setRegistered] = React.useState([])
  const [msg, setMsg] = React.useState(null)

  React.useEffect(()=>{
    const token = localStorage.getItem('token')
    fetch('/api/events', { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()).then(setEvents).catch(()=>setEvents([]))
    fetch('/api/events/registered', { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()).then(setRegistered).catch(()=>setRegistered([]))
  }, [])

  const register = async (id) =>{
    const token = localStorage.getItem('token')
    const res = await fetch(`/api/events/${id}/register`, { method:'POST', headers: { Authorization:`Bearer ${token}` } })
    const body = await res.json()
    if(res.ok) setMsg({type:'success', text: body.message})
    else setMsg({type:'error', text: body.error})
    const token2 = localStorage.getItem('token')
    fetch('/api/events/registered', { headers: { Authorization: `Bearer ${token2}` } }).then(r=>r.json()).then(setRegistered).catch(()=>setRegistered([]))
    fetch('/api/events', { headers: { Authorization: `Bearer ${token2}` } }).then(r=>r.json()).then(setEvents).catch(()=>setEvents([]))
  }
  const unregister = async (id) =>{
    const token = localStorage.getItem('token')
    const res = await fetch(`/api/events/${id}/unregister`, { method:'POST', headers: { Authorization:`Bearer ${token}` } })
    const body = await res.json()
    if(res.ok) setMsg({type:'success', text: body.message})
    else setMsg({type:'error', text: body.error})
    const token2 = localStorage.getItem('token')
    fetch('/api/events/registered', { headers: { Authorization: `Bearer ${token2}` } }).then(r=>r.json()).then(setRegistered).catch(()=>setRegistered([]))
    fetch('/api/events', { headers: { Authorization: `Bearer ${token2}` } }).then(r=>r.json()).then(setEvents).catch(()=>setEvents([]))
  }
  return (
    <div>
      <h2>Coordinator Dashboard</h2>
      <p>Welcome, {profile.username} (Coordinator)</p>
      <p>Use this page to manage assigned events and coordinate registrations.</p>
      {msg && <div className={`msg ${msg.type}`}>{msg.text}</div>}
      <h3>Your registered events</h3>
      <ul>
        {registered && registered.length ? registered.map(ev => (
          <li key={ev._id} className="card">
            <h4>{ev.title}</h4>
            <p>{ev.description}</p>
            <p><strong>When:</strong> {ev.date ? (new Date(ev.date)).toLocaleString() : 'TBD'}</p>
            <p><strong>Where:</strong> {ev.location || 'TBD'}</p>
          </li>
        )) : <li className="muted">You have not registered for any events.</li>}
      </ul>

      <h3>All events</h3>
      <ul>
        {events.map(ev=> (
          <li key={ev._id} className="card">
            <h4>{ev.title}</h4>
            <p>{ev.description}</p>
            <p><strong>When:</strong> {ev.date ? (new Date(ev.date)).toLocaleString() : 'TBD'}</p>
            <p><strong>Where:</strong> {ev.location || 'TBD'}</p>
            {registered.some(r=> r._id === ev._id) ? (
              <button onClick={()=> unregister(ev._id)}>Unregister</button>
            ) : (
              <button onClick={()=> register(ev._id)}>Register</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

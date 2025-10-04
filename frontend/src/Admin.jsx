import React from 'react'

export default function Admin({ profile, refresh }){
  const [title, setTitle] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [location, setLocation] = React.useState('')
  const [date, setDate] = React.useState('')
  const [msg, setMsg] = React.useState(null)
  const [events, setEvents] = React.useState([])
  const [registrations, setRegistrations] = React.useState([])

  const load = async () =>{
    const token = localStorage.getItem('token')
    fetch('/api/events', { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()).then(setEvents).catch(()=>setEvents([]))
    fetch('/api/events/registrations', { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()).then(setRegistrations).catch(()=>setRegistrations([]))
  }

  React.useEffect(()=>{ load() }, [])

  const create = async (e) =>{
    e.preventDefault()
    const token = localStorage.getItem('token')
    const res = await fetch('/api/events', { method: 'POST', headers: { 'Content-Type':'application/json', Authorization:`Bearer ${token}` }, body: JSON.stringify({ title, description, location, date }) })
    const body = await res.json()
    if(res.ok){ 
      setMsg({type:'success', text:'Event created'}); 
      setTitle(''); setDescription(''); setLocation(''); setDate('')
      if(typeof refresh === 'function') refresh()
    } else setMsg({type:'error', text: body.error || 'Error'})
  }
  return (
    <div>
      <h2>Admin Dashboard</h2>
      <p>Welcome, {profile.username} (Admin)</p>
      <p>Use this page to create and manage events, and manage users.</p>

      <form onSubmit={create} className="card">
        <h3>Create Event</h3>
        {msg && <div className={`msg ${msg.type}`}>{msg.text}</div>}
        <label>Title<input value={title} onChange={e=> setTitle(e.target.value)} /></label>
        <label>Description<input value={description} onChange={e=> setDescription(e.target.value)} /></label>
        <label>Location<input value={location} onChange={e=> setLocation(e.target.value)} /></label>
        <label>Date<input type="date" value={date} onChange={e=> setDate(e.target.value)} /></label>
        <button type="submit">Create</button>
      </form>
      <div style={{marginTop:20}}>
        <h3>All Events</h3>
        <ul>
          {events.map(ev=> (
            <li key={ev._id} className="card">
              <h4>{ev.title}</h4>
              <p>{ev.description}</p>
              <p><strong>When:</strong> {ev.date ? (new Date(ev.date)).toLocaleString() : 'TBD'}</p>
              <p><strong>Where:</strong> {ev.location || 'TBD'}</p>
              <button onClick={async ()=>{
                const token = localStorage.getItem('token')
                const res = await fetch(`/api/events/${ev._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
                const body = await res.json()
                if(res.ok){ setMsg({type:'success', text: body.message}); load() }
                else setMsg({type:'error', text: body.error || 'Failed'})
              }}>Delete event</button>
            </li>
          ))}
        </ul>

        <h3>Registrations</h3>
        <ul>
          {registrations && registrations.length ? registrations.map(ev => (
            <li key={ev.id} className="card">
              <h4>{ev.title}</h4>
              <p>Students: {ev.students.length} • Coordinators: {ev.coordinators.length}</p>
              <div style={{display:'flex', gap:12}}>
                <div style={{flex:1}}>
                  <h4>Students</h4>
                  <ul>
                    {ev.students.map(u => (
                      <li key={u._id} style={{display:'flex', justifyContent:'space-between'}}>
                        <span>{u.username} ({u.email || 'no-email'})</span>
                        <button onClick={async ()=>{
                          const token = localStorage.getItem('token')
                          const res = await fetch(`/api/events/${ev.id}/registrations/${u._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
                          const body = await res.json()
                          if(res.ok){ setMsg({type:'success', text: body.message}); load() }
                          else setMsg({type:'error', text: body.error || 'Failed'})
                        }}>Remove</button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div style={{flex:1}}>
                  <h4>Coordinators</h4>
                  <ul>
                    {ev.coordinators.map(u => (
                      <li key={u._id} style={{display:'flex', justifyContent:'space-between'}}>
                        <span>{u.username} ({u.email || 'no-email'})</span>
                        <button onClick={async ()=>{
                          const token = localStorage.getItem('token')
                          const res = await fetch(`/api/events/${ev.id}/registrations/${u._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
                          const body = await res.json()
                          if(res.ok){ setMsg({type:'success', text: body.message}); load() }
                          else setMsg({type:'error', text: body.error || 'Failed'})
                        }}>Remove</button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          )) : <li className="muted">No registrations yet.</li>}
        </ul>
      </div>
    </div>
  )
}

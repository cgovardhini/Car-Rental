// ═══════════════════════════════════════════════
//  VeloRent — admin.js
// ═══════════════════════════════════════════════

function AdminPage() {
  const { token, toast } = useApp();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [cars, setCars] = useState([]);
  const [users, setUsers] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addCarModal, setAddCarModal] = useState(false);
  const [newCar, setNewCar] = useState({ car_name:'', fuel_type:'PETROL', capacity:5, price:1000, car_img:'car.jpg', available:'Y' });

  const load = async () => {
    setLoading(true);
    try {
      const [s, b, c, u, f] = await Promise.all([
        apiFetch('/stats',        {}, token),
        apiFetch('/bookings/all', {}, token),
        apiFetch('/cars',         {}, token),
        apiFetch('/users',        {}, token),
        apiFetch('/feedback',     {}, token),
      ]);
      setStats(s); setBookings(b); setCars(c); setUsers(u); setFeedbacks(f);
    } catch (e) { toast(e.message, 'error'); }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const approve   = async id => { try { await apiFetch(`/bookings/${id}/approve`, { method:'PATCH' }, token); toast('Approved!','success'); load(); } catch(e){ toast(e.message,'error'); } };
  const returnCar = async id => { try { await apiFetch(`/bookings/${id}/return`,  { method:'PATCH' }, token); toast('Marked returned!','success'); load(); } catch(e){ toast(e.message,'error'); } };
  const deleteCar = async id => { if(!confirm('Delete this car?')) return; try { await apiFetch(`/cars/${id}`, { method:'DELETE' }, token); toast('Deleted!','success'); load(); } catch(e){ toast(e.message,'error'); } };
  const deleteUser= async em => { if(!confirm('Delete this user?')) return; try { await apiFetch(`/users/${encodeURIComponent(em)}`, { method:'DELETE' }, token); toast('Deleted!','success'); load(); } catch(e){ toast(e.message,'error'); } };
  const addCar    = async e  => {
    e.preventDefault();
    try {
      await apiFetch('/cars', { method:'POST', body: JSON.stringify({ ...newCar, capacity:parseInt(newCar.capacity), price:parseInt(newCar.price) }) }, token);
      toast('Car added!','success'); setAddCarModal(false); load();
    } catch(e){ toast(e.message,'error'); }
  };

  const navItems = [
    { id:'overview',  icon:'📊', label:'Overview'  },
    { id:'bookings',  icon:'📋', label:'Bookings'  },
    { id:'fleet',     icon:'🚗', label:'Fleet'     },
    { id:'users',     icon:'👥', label:'Users'     },
    { id:'feedback',  icon:'💬', label:'Feedback'  },
  ];

  return (
    <div className="page">
      <div className="admin-layout">
        {/* Sidebar */}
        <aside className="sidebar">
          <div style={{fontFamily:'var(--font-display)',fontWeight:900,fontSize:13,padding:'0 14px',marginBottom:20,color:'var(--accent)',letterSpacing:'0.06em',textTransform:'uppercase'}}>
            Admin Panel
          </div>
          {navItems.map(item => (
            <button key={item.id} className={`sidebar-link ${tab===item.id?'active':''}`} onClick={() => setTab(item.id)}>
              <span className="sidebar-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </aside>

        {/* Content */}
        <main className="admin-content">
          {loading ? (
            <div className="loader"><div className="spinner"/></div>
          ) : (
            <>
              {/* ─── Overview ─── */}
              {tab === 'overview' && stats && (
                <>
                  <div className="page-header">
                    <h1>Dashboard Overview</h1>
                    <p>Welcome back, Administrator.</p>
                  </div>
                  <div className="stats-grid">
                    {[
                      ['💰','Total Revenue',   '₹'+stats.total_revenue?.toLocaleString()],
                      ['📋','Total Bookings',  stats.total_bookings],
                      ['👥','Registered Users',stats.total_users],
                      ['🚗','Fleet Size',      stats.total_cars],
                      ['⏳','Pending Review',  stats.pending_bookings],
                    ].map(([icon,label,val]) => (
                      <div className="stat-card" key={label}>
                        <span className="stat-card-icon">{icon}</span>
                        <div className="stat-card-val">{val}</div>
                        <div className="stat-card-lab">{label}</div>
                      </div>
                    ))}
                  </div>

                  <div style={{fontFamily:'var(--font-display)',fontSize:18,fontWeight:800,marginBottom:16}}>Recent Bookings</div>
                  <div className="table-wrap">
                    <table>
                      <thead><tr>
                        <th>ID</th><th>Car</th><th>Customer</th><th>Dates</th><th>Amount</th><th>Status</th>
                      </tr></thead>
                      <tbody>
                        {bookings.slice(0,6).map(b => (
                          <tr key={b.book_id}>
                            <td style={{color:'var(--muted)',fontWeight:600}}>#{b.book_id}</td>
                            <td style={{fontWeight:700}}>{b.car_name}</td>
                            <td style={{fontSize:13,color:'var(--muted)'}}>{b.email}</td>
                            <td style={{fontSize:12}}>{b.book_date} → {b.return_date}</td>
                            <td style={{fontFamily:'var(--font-display)',fontWeight:800,color:'var(--accent)'}}>₹{b.price?.toLocaleString()}</td>
                            <td><StatusBadge status={b.book_status}/></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* ─── Bookings ─── */}
              {tab === 'bookings' && (
                <>
                  <div className="page-header"><h1>All Bookings</h1><p>Manage and track every rental.</p></div>
                  <div className="table-wrap">
                    <table>
                      <thead><tr>
                        <th>ID</th><th>Car</th><th>Email</th><th>Pickup</th><th>Dates</th><th>Days</th><th>Total</th><th>Status</th><th>Actions</th>
                      </tr></thead>
                      <tbody>
                        {bookings.map(b => (
                          <tr key={b.book_id}>
                            <td style={{color:'var(--muted)',fontWeight:600}}>#{b.book_id}</td>
                            <td style={{fontWeight:700}}>{b.car_name}</td>
                            <td style={{fontSize:12,color:'var(--muted)'}}>{b.email}</td>
                            <td style={{fontSize:13}}>{b.book_place}</td>
                            <td style={{fontSize:12}}>{b.book_date}<br/><span style={{color:'var(--muted)'}}>{b.return_date}</span></td>
                            <td style={{textAlign:'center',fontWeight:600}}>{b.duration}</td>
                            <td style={{fontFamily:'var(--font-display)',fontWeight:800,color:'var(--accent)'}}>₹{b.price?.toLocaleString()}</td>
                            <td><StatusBadge status={b.book_status}/></td>
                            <td>
                              <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
                                {b.book_status === 'UNDER PROCESSING' && (
                                  <button className="btn btn-success btn-sm" onClick={() => approve(b.book_id)}>✓ Approve</button>
                                )}
                                {b.book_status === 'APPROVED' && (
                                  <button className="btn btn-secondary btn-sm" onClick={() => returnCar(b.book_id)}>↩ Return</button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* ─── Fleet ─── */}
              {tab === 'fleet' && (
                <>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:24,flexWrap:'wrap',gap:12}}>
                    <div className="page-header" style={{margin:0}}><h1>Fleet Management</h1><p>Add, view, and manage your vehicles.</p></div>
                    <button className="btn btn-primary" onClick={() => setAddCarModal(true)}>+ Add Vehicle</button>
                  </div>
                  <div className="table-wrap">
                    <table>
                      <thead><tr>
                        <th>ID</th><th>Name</th><th>Fuel</th><th>Seats</th><th>Price/day</th><th>Status</th><th>Actions</th>
                      </tr></thead>
                      <tbody>
                        {cars.map(c => (
                          <tr key={c.car_id}>
                            <td style={{color:'var(--muted)'}}>{c.car_id}</td>
                            <td style={{fontWeight:800,display:'flex',alignItems:'center',gap:8}}>
                              <span>{carEmoji(c.car_name)}</span>{c.car_name}
                            </td>
                            <td>{c.fuel_type}</td>
                            <td>{c.capacity}</td>
                            <td style={{fontFamily:'var(--font-display)',fontWeight:800,color:'var(--accent)'}}>₹{c.price?.toLocaleString()}</td>
                            <td>
                              {c.available === 'Y'
                                ? <span className="badge badge-success">Available</span>
                                : <span className="badge badge-danger">Unavailable</span>}
                            </td>
                            <td>
                              <button className="btn btn-danger btn-sm" onClick={() => deleteCar(c.car_id)}>Delete</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* ─── Users ─── */}
              {tab === 'users' && (
                <>
                  <div className="page-header"><h1>Users</h1><p>All registered customer accounts.</p></div>
                  <div className="table-wrap">
                    <table>
                      <thead><tr>
                        <th>Name</th><th>Email</th><th>Phone</th><th>License</th><th>Gender</th><th>Actions</th>
                      </tr></thead>
                      <tbody>
                        {users.map(u => (
                          <tr key={u.email}>
                            <td style={{fontWeight:700}}>{u.fname} {u.lname}</td>
                            <td style={{fontSize:13,color:'var(--muted)'}}>{u.email}</td>
                            <td>{u.phone}</td>
                            <td style={{fontSize:13}}>{u.lic_num}</td>
                            <td style={{textTransform:'capitalize'}}>{u.gender}</td>
                            <td><button className="btn btn-danger btn-sm" onClick={() => deleteUser(u.email)}>Delete</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* ─── Feedback ─── */}
              {tab === 'feedback' && (
                <>
                  <div className="page-header"><h1>Customer Feedback</h1><p>What customers are saying about us.</p></div>
                  {feedbacks.length === 0 ? (
                    <div className="empty">
                      <span className="empty-icon">💬</span>
                      <div className="empty-title">No feedback yet</div>
                      <div className="empty-sub">Customer reviews will appear here once submitted.</div>
                    </div>
                  ) : (
                    <div style={{display:'flex',flexDirection:'column',gap:14}}>
                      {feedbacks.map(f => (
                        <div className="card" key={f.fed_id} style={{padding:20}}>
                          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
                            <div style={{display:'flex',alignItems:'center',gap:10}}>
                              <div style={{width:34,height:34,borderRadius:'50%',background:'var(--grad-accent)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:800,fontSize:13,boxShadow:'var(--shadow-btn)',flexShrink:0}}>
                                {f.email?.[0]?.toUpperCase()}
                              </div>
                              <div>
                                <div style={{fontSize:13,fontWeight:700,color:'var(--accent)'}}>{f.email}</div>
                                <div style={{fontSize:11,color:'var(--muted)'}}>Feedback #{f.fed_id}</div>
                              </div>
                            </div>
                          </div>
                          <p style={{fontSize:14,color:'var(--text2)',lineHeight:1.65,paddingLeft:44}}>{f.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </main>
      </div>

      {/* ─── Add Car Modal ─── */}
      {addCarModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setAddCarModal(false)}>
          <div className="modal">
            <button className="modal-close" onClick={() => setAddCarModal(false)}>×</button>
            <div style={{fontFamily:'var(--font-display)',fontSize:24,fontWeight:900,marginBottom:24}}>Add New Vehicle</div>
            <form onSubmit={addCar}>
              <div className="form-group">
                <label className="form-label">Car Name</label>
                <input className="form-input" placeholder="e.g. TESLA MODEL 3" value={newCar.car_name} onChange={e => setNewCar(p=>({...p,car_name:e.target.value}))} required/>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Fuel Type</label>
                  <select className="form-input" value={newCar.fuel_type} onChange={e => setNewCar(p=>({...p,fuel_type:e.target.value}))}>
                    <option>PETROL</option><option>DIESEL</option><option>ELECTRIC</option><option>GAS</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Seating Capacity</label>
                  <input className="form-input" type="number" min="1" max="15" value={newCar.capacity} onChange={e => setNewCar(p=>({...p,capacity:e.target.value}))} required/>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Price per Day (₹)</label>
                <input className="form-input" type="number" min="100" value={newCar.price} onChange={e => setNewCar(p=>({...p,price:e.target.value}))} required/>
              </div>
              <div className="form-group">
                <label className="form-label">Image Filename</label>
                <input className="form-input" placeholder="e.g. tesla.jpg" value={newCar.car_img} onChange={e => setNewCar(p=>({...p,car_img:e.target.value}))} required/>
              </div>
              <div style={{display:'flex',gap:12,marginTop:8}}>
                <button className="btn btn-primary" type="submit" style={{flex:1,justifyContent:'center'}}>Add Vehicle</button>
                <button className="btn btn-secondary" type="button" onClick={() => setAddCarModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
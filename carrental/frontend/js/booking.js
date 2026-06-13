// ═══════════════════════════════════════════════
//  VeloRent — booking.js
// ═══════════════════════════════════════════════

function BookingPage({ car, setPage, setPaymentBooking }) {
  const { token, toast } = useApp();
  const [form, setForm] = useState({
    book_place:'', book_date:'', duration:1, phone_number:'', destination:'', return_date:''
  });
  const [loading, setLoading] = useState(false);

  if (!car) { setPage('cars'); return null; }

  const set = k => e => {
    const val = e.target.value;
    setForm(p => {
      const upd = { ...p, [k]: val };
      if ((k === 'book_date' || k === 'duration') && upd.book_date && upd.duration) {
        const d = new Date(upd.book_date);
        d.setDate(d.getDate() + parseInt(upd.duration));
        upd.return_date = d.toISOString().split('T')[0];
      }
      return upd;
    });
  };

  const price = car.price * (parseInt(form.duration) || 1);
  const today = new Date().toISOString().split('T')[0];

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiFetch('/bookings', {
        method: 'POST',
        body: JSON.stringify({ ...form, car_id: car.car_id, duration: parseInt(form.duration) })
      }, token);
      toast('Booking created! Proceed to payment.', 'success');
      setPaymentBooking({ book_id: data.book_id, price: data.price, car });
      setPage('payment');
    } catch (err) { toast(err.message, 'error'); }
    setLoading(false);
  };

  return (
    <div className="booking-page">
      <div className="page-header">
        <button className="btn btn-secondary btn-sm" onClick={() => setPage('cars')} style={{marginBottom:16}}>← Back to Fleet</button>
        <h1>Book Your Car</h1>
        <p>Fill in the details below to complete your reservation.</p>
      </div>

      <div className="booking-grid">
        {/* Form */}
        <form onSubmit={submit}>
          <div className="card" style={{padding:28,marginBottom:20}}>
            <div style={{fontFamily:'var(--font-display)',fontWeight:800,fontSize:17,marginBottom:20,display:'flex',alignItems:'center',gap:10}}>
              <span style={{background:'var(--grad-accent)',color:'#fff',width:28,height:28,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,boxShadow:'var(--shadow-btn)',flexShrink:0}}>1</span>
              Trip Details
            </div>
            <div className="form-group">
              <label className="form-label">Pickup Location</label>
              <input className="form-input" placeholder="e.g. Chennai Central" value={form.book_place} onChange={set('book_place')} required/>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Booking Date</label>
                <input className="form-input" type="date" min={today} value={form.book_date} onChange={set('book_date')} required/>
              </div>
              <div className="form-group">
                <label className="form-label">Duration (days)</label>
                <input className="form-input" type="number" min="1" max="30" value={form.duration} onChange={set('duration')} required/>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Return Date (auto-calculated)</label>
              <input className="form-input" type="date" value={form.return_date} readOnly style={{opacity:0.65,cursor:'not-allowed'}}/>
            </div>
            <div className="form-group">
              <label className="form-label">Contact Phone</label>
              <input className="form-input" type="tel" maxLength={10} placeholder="9876543210" value={form.phone_number} onChange={set('phone_number')} required/>
            </div>
            <div className="form-group" style={{marginBottom:0}}>
              <label className="form-label">Destination</label>
              <input className="form-input" placeholder="e.g. Coimbatore" value={form.destination} onChange={set('destination')} required/>
            </div>
          </div>
          <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',padding:'16px',fontSize:'16px'}} disabled={loading}>
            {loading ? 'Creating Booking…' : `Confirm & Pay ₹${price.toLocaleString()} →`}
          </button>
        </form>

        {/* Summary */}
        <div>
          <div className="booking-summary">
            <div style={{fontFamily:'var(--font-display)',fontWeight:800,fontSize:15,marginBottom:20}}>Booking Summary</div>
            <div className="summary-car">
              <div className="summary-car-img">
                {(CAR_EMOJIS?.[car.car_name?.toUpperCase()] || '🚗')}
              </div>
              <div>
                <div style={{fontFamily:'var(--font-display)',fontWeight:900,fontSize:17}}>{car.car_name}</div>
                <div style={{fontSize:12,color:'var(--muted)',marginTop:3}}>{car.fuel_type} · {car.capacity} seats</div>
              </div>
            </div>
            {[
              ['Rate per day', `₹${car.price.toLocaleString()}`],
              ['Duration', `${form.duration} day${form.duration != 1 ? 's' : ''}`],
              ['Pickup', form.book_place || '—'],
              ['Destination', form.destination || '—'],
              ['Return date', form.return_date || '—'],
            ].map(([l, v]) => (
              <div className="summary-row" key={l}>
                <span style={{color:'var(--muted)',fontSize:13}}>{l}</span>
                <span style={{fontWeight:600,fontSize:13}}>{v}</span>
              </div>
            ))}
            <div className="summary-total">
              <span className="summary-total-label">Total</span>
              <span className="summary-total-val">₹{price.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
//  VeloRent — payment section (same file)
// ═══════════════════════════════════════════════

function PaymentPage({ booking, setPage }) {
  const { token, toast } = useApp();
  const [method, setMethod] = useState('card');
  const [form, setForm] = useState({ card_no:'', exp_date:'', cvv:'', upi_id:'' });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  if (!booking) { setPage('cars'); return null; }
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetch('/payment', {
        method: 'POST',
        body: JSON.stringify({ book_id: booking.book_id, payment_method: method, ...form })
      }, token);
      setDone(true);
      toast('Payment successful! 🎉', 'success');
    } catch (err) { toast(err.message, 'error'); }
    setLoading(false);
  };

  if (done) return (
    <div className="page success-page">
      <div className="success-card card">
        <div className="success-icon">🎉</div>
        <h1 style={{fontSize:30,fontWeight:900,marginBottom:12}}>Booking Confirmed!</h1>
        <p style={{color:'var(--muted)',marginBottom:28,lineHeight:1.6,fontSize:15}}>
          Your <strong>{booking.car?.car_name}</strong> is reserved. We'll be in touch with further details shortly.
        </p>
        <div style={{background:'var(--grad-surface)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'16px 20px',marginBottom:28,boxShadow:'var(--shadow-inset)'}}>
          <div className="summary-row" style={{padding:'8px 0'}}>
            <span style={{color:'var(--muted)',fontSize:13}}>Booking ID</span>
            <span style={{fontWeight:700}}>#{booking.book_id}</span>
          </div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'8px 0 0'}}>
            <span style={{color:'var(--muted)',fontSize:13}}>Amount Paid</span>
            <span style={{fontFamily:'var(--font-display)',fontSize:22,fontWeight:900,color:'var(--accent)'}}>₹{booking.price?.toLocaleString()}</span>
          </div>
        </div>
        <button className="btn btn-primary" style={{width:'100%',justifyContent:'center'}} onClick={() => setPage('mybookings')}>
          View My Bookings →
        </button>
      </div>
    </div>
  );

  return (
    <div className="page payment-page">
      <div>
        <button className="btn btn-secondary btn-sm" style={{marginBottom:24}} onClick={() => setPage('cars')}>← Cancel</button>
        <div className="payment-card card">
          <div style={{marginBottom:24}}>
            <div style={{fontFamily:'var(--font-display)',fontSize:24,fontWeight:900,marginBottom:6}}>Payment</div>
            <div style={{color:'var(--muted)',fontSize:14}}>
              Amount due: <span style={{color:'var(--accent)',fontWeight:800,fontFamily:'var(--font-display)',fontSize:18}}>₹{booking.price?.toLocaleString()}</span>
            </div>
          </div>

          <div className="payment-methods">
            {[['card','💳','Card'],['upi','📱','UPI'],['cash','💵','Cash']].map(([m,i,l]) => (
              <div key={m} className={`pay-method ${method===m?'active':''}`} onClick={() => setMethod(m)}>
                <span className="pay-icon">{i}</span>{l}
              </div>
            ))}
          </div>

          <form onSubmit={submit}>
            {method === 'card' && <>
              <div className="form-group">
                <label className="form-label">Card Number</label>
                <input className="form-input" placeholder="1234 5678 9012 3456" maxLength={16} value={form.card_no} onChange={set('card_no')} required/>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Expiry Date</label>
                  <input className="form-input" placeholder="MM/YY" maxLength={5} value={form.exp_date} onChange={set('exp_date')} required/>
                </div>
                <div className="form-group">
                  <label className="form-label">CVV</label>
                  <input className="form-input" type="password" placeholder="•••" maxLength={3} value={form.cvv} onChange={set('cvv')} required/>
                </div>
              </div>
            </>}
            {method === 'upi' && (
              <div className="form-group">
                <label className="form-label">UPI ID</label>
                <input className="form-input" placeholder="yourname@paytm" value={form.upi_id} onChange={set('upi_id')} required/>
              </div>
            )}
            {method === 'cash' && (
              <div style={{background:'var(--grad-surface)',border:'1px solid var(--border)',borderRadius:'var(--radius-sm)',padding:16,marginBottom:20,fontSize:14,color:'var(--muted)',lineHeight:1.6,boxShadow:'var(--shadow-inset)'}}>
                💵 Please have <strong style={{color:'var(--text)'}}>₹{booking.price?.toLocaleString()}</strong> ready at the time of vehicle pickup. Our staff will collect the payment.
              </div>
            )}
            <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',padding:16,fontSize:15}} disabled={loading}>
              {loading ? 'Processing…' : `Pay ₹${booking.price?.toLocaleString()} →`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
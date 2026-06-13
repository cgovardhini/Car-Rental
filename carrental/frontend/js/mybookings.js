// ═══════════════════════════════════════════════
//  VeloRent — mybookings.js
// ═══════════════════════════════════════════════

function MyBookingsPage({ setPage }) {
  const { token, toast } = useApp();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    apiFetch('/bookings/my', {}, token)
      .then(setBookings)
      .catch(e => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const cancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await apiFetch(`/bookings/${id}`, { method: 'DELETE' }, token);
      toast('Booking cancelled', 'success');
      load();
    } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="page">
      <div className="section" style={{maxWidth:960,margin:'0 auto'}}>
        <div className="page-header">
          <h1>My Bookings</h1>
          <p>Track and manage all your rentals in one place.</p>
        </div>

        {loading ? (
          <div className="loader"><div className="spinner"/></div>
        ) : bookings.length === 0 ? (
          <div className="empty">
            <span className="empty-icon">🗓️</span>
            <div className="empty-title">No bookings yet</div>
            <div className="empty-sub">Browse our fleet and book your first premium vehicle!</div>
            <button className="btn btn-primary" style={{marginTop:24}} onClick={() => setPage('cars')}>
              Browse Fleet →
            </button>
          </div>
        ) : (
          <div style={{display:'flex',flexDirection:'column',gap:16}}>
            {bookings.map(b => (
              <div className="booking-item" key={b.book_id}>
                <div className="booking-item-icon">
                  {carEmoji(b.car_name)}
                </div>
                <div className="booking-item-meta">
                  <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:8,flexWrap:'wrap'}}>
                    <div className="booking-item-name">{b.car_name}</div>
                    <StatusBadge status={b.book_status}/>
                  </div>
                  <div className="booking-item-details">
                    <span className="booking-item-detail">📍 {b.book_place} → {b.destination}</span>
                    <span className="booking-item-detail">📅 {b.book_date} — {b.return_date}</span>
                    <span className="booking-item-detail">⏱ {b.duration} day{b.duration !== 1 ? 's' : ''}</span>
                    <span className="booking-item-detail">📞 {b.phone_number}</span>
                  </div>
                </div>
                <div className="booking-item-price-col">
                  <div className="booking-item-price">₹{b.price?.toLocaleString()}</div>
                  <div className="booking-item-id">Booking #{b.book_id}</div>
                  {b.book_status === 'UNDER PROCESSING' && (
                    <button className="btn btn-danger btn-sm" style={{marginTop:12}} onClick={() => cancel(b.book_id)}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
//  VeloRent — feedback.js
// ═══════════════════════════════════════════════

function FeedbackPage() {
  const { token, toast } = useApp();
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [rating, setRating] = useState(5);

  const submit = async e => {
    e.preventDefault();
    if (!comment.trim()) return;
    setLoading(true);
    try {
      await apiFetch('/feedback', {
        method: 'POST',
        body: JSON.stringify({ comment: `[${rating}★] ${comment}` })
      }, token);
      toast('Feedback submitted. Thank you!', 'success');
      setDone(true);
    } catch (err) { toast(err.message, 'error'); }
    setLoading(false);
  };

  return (
    <div className="page feedback-page">
      {done ? (
        <div style={{textAlign:'center',maxWidth:400}}>
          <div style={{fontSize:72,marginBottom:20}}>🙏</div>
          <h1 style={{fontSize:32,fontWeight:900,marginBottom:12}}>Thank You!</h1>
          <p style={{color:'var(--muted)',lineHeight:1.6}}>
            Your feedback is incredibly valuable. It helps us build a better experience for everyone.
          </p>
        </div>
      ) : (
        <div className="feedback-card card">
          <div style={{marginBottom:28}}>
            <div style={{fontSize:36,marginBottom:12}}>💬</div>
            <div style={{fontFamily:'var(--font-display)',fontSize:26,fontWeight:900,marginBottom:8}}>Share Your Experience</div>
            <p style={{color:'var(--muted)',fontSize:14,lineHeight:1.6}}>
              We'd love to hear about your rental experience. Your honest feedback helps us improve.
            </p>
          </div>

          <div className="form-group">
            <label className="form-label">Your Rating</label>
            <div style={{display:'flex',gap:8,marginBottom:4}}>
              {[1,2,3,4,5].map(r => (
                <button
                  key={r} type="button"
                  onClick={() => setRating(r)}
                  style={{
                    fontSize:28, background:'none', border:'none', cursor:'pointer',
                    filter: r <= rating ? 'none' : 'grayscale(100%) opacity(0.3)',
                    transition:'all 0.1s', transform: r <= rating ? 'scale(1.1)' : 'scale(1)'
                  }}
                >⭐</button>
              ))}
            </div>
          </div>

          <form onSubmit={submit}>
            <div className="form-group">
              <label className="form-label">Your Feedback</label>
              <textarea
                className="form-input" rows={5}
                placeholder="Tell us about your experience — what went well, what could be improved…"
                value={comment} onChange={e => setComment(e.target.value)}
                required
              />
            </div>
            <button
              className="btn btn-primary"
              style={{width:'100%',justifyContent:'center',padding:14}}
              disabled={loading || !comment.trim()}
            >
              {loading ? 'Submitting…' : 'Submit Feedback →'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
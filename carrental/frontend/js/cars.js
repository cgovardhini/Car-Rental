// ═══════════════════════════════════════════════
//  VeloRent — cars.js
//  Browse fleet page
// ═══════════════════════════════════════════════

const CAR_EMOJIS = {
  FERRARI:'🏎️', LAMBORGHINI:'🚗', PORSCHE:'🚘', SWIFT:'🚙',
  TESLA:'⚡', BMW:'🚘', AUDI:'🚗', MERCEDES:'🚙', DEFAULT:'🚗'
};
function carEmoji(name) { return CAR_EMOJIS[name?.toUpperCase()] || CAR_EMOJIS.DEFAULT; }

function CarsPage({ setPage, setBookingCar }) {
  const { token, toast } = useApp();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    apiFetch('/cars', {}, token)
      .then(setCars)
      .catch(e => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = cars.filter(c => {
    const matchFilter = filter === 'all' || (filter === 'available' ? c.available === 'Y' : c.available !== 'Y');
    const matchSearch = !search || c.car_name.toLowerCase().includes(search.toLowerCase()) || c.fuel_type.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div className="page">
      <div className="section" style={{maxWidth:1240,margin:'0 auto'}}>
        <div className="section-header">
          <div>
            <h1 className="section-title">Our Fleet</h1>
            <p className="section-sub">Browse our handpicked collection of premium vehicles.</p>
          </div>
          <div style={{display:'flex',gap:12,alignItems:'center',flexWrap:'wrap'}}>
            <input
              className="form-input" style={{width:220,margin:0}}
              placeholder="🔍 Search cars…"
              value={search} onChange={e => setSearch(e.target.value)}
            />
            <div className="tabs" style={{margin:0}}>
              {['all','available','unavailable'].map(f => (
                <button key={f} className={`tab ${filter===f?'active':''}`} onClick={() => setFilter(f)}>
                  {f === 'all' ? 'All' : f === 'available' ? '✓ Available' : '✕ Taken'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loader"><div className="spinner"/></div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            <span className="empty-icon">🚗</span>
            <div className="empty-title">No cars found</div>
            <div className="empty-sub">Try adjusting your search or filter.</div>
          </div>
        ) : (
          <div className="cars-grid">
            {filtered.map(car => (
              <div className="car-card" key={car.car_id}>
                <div className="car-card-img">
                  <div className="car-card-img-inner">{carEmoji(car.car_name)}</div>
                  <div className="car-card-avail">
                    {car.available === 'Y'
                      ? <span className="badge badge-success">● Available</span>
                      : <span className="badge badge-danger">● Taken</span>}
                  </div>
                </div>
                <div className="car-card-body">
                  <div className="car-card-name">{car.car_name}</div>
                  <div className="car-specs">
                    <span className="spec">⛽ {car.fuel_type}</span>
                    <span className="spec">👥 {car.capacity} seats</span>
                  </div>
                  <div className="car-card-footer">
                    <div className="car-price">₹{car.price.toLocaleString()} <small>/day</small></div>
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={car.available !== 'Y'}
                      onClick={() => { setBookingCar(car); setPage('booking'); }}
                    >
                      {car.available === 'Y' ? 'Book Now' : 'Unavailable'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
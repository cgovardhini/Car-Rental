// ═══════════════════════════════════════════════
//  VeloRent — home.js
// ═══════════════════════════════════════════════

function HomePage({ setPage }) {
  const { user } = useApp();

  const features = [
    { icon: '⚡', title: 'Instant Booking', desc: 'Reserve your car in under 2 minutes. No forms, no waiting, no friction.' },
    { icon: '🛡️', title: 'Fully Insured', desc: 'Every vehicle comes with comprehensive coverage. Drive worry-free.' },
    { icon: '📍', title: 'Pickup Anywhere', desc: 'Flexible city-wide pickup and drop-off locations at your convenience.' },
    { icon: '💳', title: 'Easy Payments', desc: 'Card, UPI, or cash — pay the way you prefer, every time.' },
    { icon: '🔑', title: 'Premium Fleet', desc: 'Supercars, SUVs, hatchbacks — handpicked and impeccably maintained.' },
    { icon: '📞', title: '24/7 Support', desc: 'Real humans available around the clock. We\'re always here for you.' },
  ];

  return (
    <div className="page">
      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-bg-orb hero-bg-orb-1"/>
        <div className="hero-bg-orb hero-bg-orb-2"/>
        <div className="hero-grid"/>

        <div className="hero-content">
          <div className="hero-tag">
            <span className="hero-tag-dot"/>
            Premium Car Rental
          </div>
          <h1 className="hero-title">
            Drive Your<br/>
            <span className="hero-title-em">Dream Car</span><br/>
            Today.
          </h1>
          <p className="hero-sub">
            Experience luxury on four wheels. Curated fleet, instant booking,
            zero hassle — the premium rental experience you deserve.
          </p>
          <div className="hero-cta">
            <button className="btn btn-primary btn-lg" onClick={() => setPage(user ? 'cars' : 'register')}>
              {user ? 'Browse Fleet →' : 'Start for Free →'}
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => setPage(user ? 'mybookings' : 'login')}>
              {user ? 'My Bookings' : 'Sign In'}
            </button>
          </div>
          <div className="hero-stats">
            {[['200+','Cars Available'],['15k+','Happy Customers'],['4.9★','Average Rating'],['5yr','In Business']].map(([v,l]) => (
              <div className="hero-stat" key={l}>
                <div className="hero-stat-val">{v}</div>
                <div className="hero-stat-lab">{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* floating card */}
        <div className="hero-float">
          <div className="hero-car-card">
            <div className="hero-car-emoji-wrap">🏎️</div>
            <div className="hero-car-info">
              <div>
                <div className="hero-car-name">Ferrari F8</div>
                <div className="hero-car-sub">5 Seats · Petrol · Available Now</div>
              </div>
              <div className="hero-car-price">
                <div className="hero-car-price-val">₹5,000</div>
                <div className="hero-car-price-sub">per day</div>
              </div>
            </div>
            <div className="hero-car-specs">
              {[['2.9s','0–100'],['340','km/h'],['3.9L','V8']].map(([v,l]) => (
                <div className="hero-car-spec" key={l}>
                  <div className="hero-car-spec-val">{v}</div>
                  <div className="hero-car-spec-lab">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="section" style={{background:'var(--bg2)',borderTop:'1px solid var(--border)',borderBottom:'1px solid var(--border)'}}>
        <div style={{maxWidth:1200,margin:'0 auto'}}>
          <div className="section-header">
            <div>
              <h2 className="section-title">Why Choose VeloRent</h2>
              <p className="section-sub">Everything you need for an unforgettable drive.</p>
            </div>
          </div>
          <div className="features-grid">
            {features.map(f => (
              <div className="feature-card" key={f.title}>
                <div className="feature-icon">{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA band ── */}
      <section className="section" style={{textAlign:'center'}}>
        <div style={{maxWidth:560,margin:'0 auto'}}>
          <h2 className="section-title" style={{marginBottom:16}}>Ready to hit the road?</h2>
          <p style={{color:'var(--muted)',marginBottom:32,fontSize:16,lineHeight:1.6}}>
            Join thousands of happy drivers. Create your free account and book your first car in minutes.
          </p>
          <button className="btn btn-primary btn-lg" onClick={() => setPage(user ? 'cars' : 'register')}>
            {user ? 'Browse the Fleet →' : 'Create Free Account →'}
          </button>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="footer">
        <div className="nav-logo" style={{cursor:'default'}}>
          Velo<span className="nav-logo-accent">Rent</span>
          <span className="nav-logo-dot"/>
        </div>
        <div className="footer-copy">© 2024 VeloRent. All rights reserved.</div>
      </footer>
    </div>
  );
}
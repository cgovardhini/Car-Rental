// ═══════════════════════════════════════════════
//  VeloRent — app.js
//  Global state, API helper, shared components
// ═══════════════════════════════════════════════

const { useState, useEffect, useCallback, createContext, useContext, useRef } = React;

const API = 'http://localhost:8000';

// ── Context ──────────────────────────────────────
const AppCtx = createContext(null);
function useApp() { return useContext(AppCtx); }

// ── API helper ───────────────────────────────────
async function apiFetch(path, opts = {}, token = null) {
  const headers = { 'Content-Type': 'application/json', ...opts.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(API + path, { ...opts, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

// ── Toast ─────────────────────────────────────────
function ToastContainer({ toasts }) {
  return ReactDOM.createPortal(
    <div className="toast-wrap">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <div className="toast-icon">{t.type === 'success' ? '✓' : '✕'}</div>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>,
    document.body
  );
}

// ── StatusBadge ───────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    'UNDER PROCESSING': ['badge-warning', '⏳'],
    'APPROVED':         ['badge-success', '✓'],
    'RETURNED':         ['badge-default', '↩'],
  };
  const [cls, icon] = map[status] || ['badge-default', '•'];
  return <span className={`badge ${cls}`}>{icon} {status}</span>;
}

// ── ThemeToggle ───────────────────────────────────
function ThemeToggle() {
  const { theme, toggleTheme } = useApp();
  return (
    <button className="theme-toggle" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} aria-label="Toggle theme">
      <div className="theme-toggle-thumb">
        <span className="theme-toggle-icon">{theme === 'dark' ? '🌙' : '☀️'}</span>
      </div>
    </button>
  );
}

// ── Navbar ────────────────────────────────────────
function Navbar({ page, setPage }) {
  const { user, logout } = useApp();
  return (
    <nav className="navbar">
      <div className="nav-logo" onClick={() => setPage('home')}>
        Velo<span className="nav-logo-accent">Rent</span>
        <span className="nav-logo-dot"/>
      </div>

      <div className="nav-links">
        {!user && <>
          <button className={`nav-link ${page==='home'?'active':''}`} onClick={() => setPage('home')}>Home</button>
          <button className={`nav-link ${page==='login'?'active':''}`} onClick={() => setPage('login')}>Login</button>
          <button className="btn btn-primary btn-sm" onClick={() => setPage('register')}>Get Started</button>
        </>}
        {user && user.role !== 'admin' && <>
          <button className={`nav-link ${page==='cars'?'active':''}`} onClick={() => setPage('cars')}>Fleet</button>
          <button className={`nav-link ${page==='mybookings'?'active':''}`} onClick={() => setPage('mybookings')}>My Bookings</button>
          <button className={`nav-link ${page==='feedback'?'active':''}`} onClick={() => setPage('feedback')}>Feedback</button>
        </>}
        {user?.role === 'admin' && <>
          <button className={`nav-link ${page==='admin'?'active':''}`} onClick={() => setPage('admin')}>Dashboard</button>
        </>}
      </div>

      <div className="nav-right">
        <ThemeToggle/>
        {user ? (
          <div className="nav-user">
            <div className="nav-avatar">{user.name?.[0]?.toUpperCase() || 'U'}</div>
            <span className="nav-username">{user.name?.split(' ')[0]}</span>
            <button className="btn btn-secondary btn-sm" onClick={logout}>Logout</button>
          </div>
        ) : null}
      </div>
    </nav>
  );
}

// ── App Root ──────────────────────────────────────
function App() {
  const [page, setPage] = useState('home');
  const [theme, setTheme] = useState(() => localStorage.getItem('vr_theme') || 'dark');
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('vr_user')); } catch { return null; } });
  const [token, setToken] = useState(() => localStorage.getItem('vr_token') || null);
  const [toasts, setToasts] = useState([]);
  const [bookingCar, setBookingCar] = useState(null);
  const [paymentBooking, setPaymentBooking] = useState(null);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('vr_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme(t => t === 'dark' ? 'light' : 'dark'), []);

  const toast = useCallback((msg, type = 'success') => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);

  const login = useCallback((data) => {
    const u = { name: data.name, role: data.role };
    setUser(u); setToken(data.access_token);
    localStorage.setItem('vr_user', JSON.stringify(u));
    localStorage.setItem('vr_token', data.access_token);
  }, []);

  const logout = useCallback(() => {
    setUser(null); setToken(null);
    localStorage.removeItem('vr_user'); localStorage.removeItem('vr_token');
    setPage('home');
    toast('Logged out successfully', 'success');
  }, [toast]);

  const navigate = useCallback((pg) => {
    setPage(pg);
    window.scrollTo(0, 0);
  }, []);

  const ctx = { user, token, login, logout, toast, theme, toggleTheme };

  const renderPage = () => {
    switch (page) {
      case 'home':       return <HomePage       setPage={navigate}/>;
      case 'login':      return <LoginPage      setPage={navigate}/>;
      case 'register':   return <RegisterPage   setPage={navigate}/>;
      case 'cars':       return <CarsPage       setPage={navigate} setBookingCar={setBookingCar}/>;
      case 'booking':    return <BookingPage    car={bookingCar} setPage={navigate} setPaymentBooking={setPaymentBooking}/>;
      case 'payment':    return <PaymentPage    booking={paymentBooking} setPage={navigate}/>;
      case 'mybookings': return <MyBookingsPage setPage={navigate}/>;
      case 'feedback':   return <FeedbackPage/>;
      case 'admin':      return <AdminPage/>;
      default:           return <HomePage       setPage={navigate}/>;
    }
  };

  return (
    <AppCtx.Provider value={ctx}>
      <Navbar page={page} setPage={navigate}/>
      {renderPage()}
      <ToastContainer toasts={toasts}/>
    </AppCtx.Provider>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
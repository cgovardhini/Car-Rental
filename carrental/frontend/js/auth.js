// ═══════════════════════════════════════════════
//  VeloRent — auth.js
//  Login + Register pages
// ═══════════════════════════════════════════════

function LoginPage({ setPage }) {
  const { login, toast } = useApp();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isAdmin) {
        const data = await apiFetch('/admin/login', {
          method: 'POST',
          body: JSON.stringify({ admin_id: form.email, admin_password: form.password })
        });
        login(data); setPage('admin');
      } else {
        const fd = new URLSearchParams();
        fd.append('username', form.email);
        fd.append('password', form.password);
        const data = await fetch(API + '/login', { method: 'POST', body: fd })
          .then(r => { if (!r.ok) throw new Error('Invalid credentials'); return r.json(); });
        login(data); setPage('cars');
      }
      toast('Welcome back!', 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
    setLoading(false);
  };

  return (
    <div className="auth-page page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">🚗</div>
          <div style={{fontFamily:'var(--font-display)',fontWeight:900,fontSize:18}}>VeloRent</div>
        </div>
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-sub">Sign in to access your account and manage bookings.</p>

        <div className="tabs" style={{marginBottom:28}}>
          <button className={`tab ${!isAdmin?'active':''}`} onClick={() => setIsAdmin(false)}>User</button>
          <button className={`tab ${isAdmin?'active':''}`} onClick={() => setIsAdmin(true)}>Admin</button>
        </div>

        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">{isAdmin ? 'Admin ID' : 'Email Address'}</label>
            <input
              className="form-input"
              type={isAdmin ? 'text' : 'email'}
              placeholder={isAdmin ? 'Enter Admin ID' : 'you@example.com'}
              value={form.email} onChange={set('email')} required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input" type="password"
              placeholder="Enter your password"
              value={form.password} onChange={set('password')} required
            />
          </div>
          <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',padding:'14px'}} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In →'}
          </button>
        </form>

        {!isAdmin && (
          <div className="auth-footer">
            Don't have an account?{' '}
            <button onClick={() => setPage('register')}>Create one free</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Register ──────────────────────────────────────
function RegisterPage({ setPage }) {
  const { toast } = useApp();
  const [form, setForm] = useState({
    email:'', fname:'', lname:'', lic_num:'', phone:'', password:'', gender:'male'
  });
  const [loading, setLoading] = useState(false);
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetch('/register', { method: 'POST', body: JSON.stringify(form) });
      toast('Account created! Please sign in.', 'success');
      setPage('login');
    } catch (err) { toast(err.message, 'error'); }
    setLoading(false);
  };

  return (
    <div className="auth-page page">
      <div className="auth-card" style={{maxWidth:520}}>
        <div className="auth-logo">
          <div className="auth-logo-icon">✨</div>
          <div style={{fontFamily:'var(--font-display)',fontWeight:900,fontSize:18}}>Join VeloRent</div>
        </div>
        <h1 className="auth-title">Create account</h1>
        <p className="auth-sub">Start renting premium vehicles today. It's free.</p>

        <form onSubmit={submit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input className="form-input" placeholder="John" value={form.fname} onChange={set('fname')} required/>
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input className="form-input" placeholder="Doe" value={form.lname} onChange={set('lname')} required/>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required/>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">License Number</label>
              <input className="form-input" placeholder="DL1234567" value={form.lic_num} onChange={set('lic_num')} required/>
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" placeholder="9876543210" value={form.phone} onChange={set('phone')} required/>
            </div>
          </div>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="Min 6 characters" value={form.password} onChange={set('password')} required/>
            </div>
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select className="form-input" value={form.gender} onChange={set('gender')}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <button className="btn btn-primary" style={{width:'100%',justifyContent:'center',padding:'14px',marginTop:4}} disabled={loading}>
            {loading ? 'Creating…' : 'Create Account →'}
          </button>
        </form>
        <div className="auth-footer">
          Already have an account?{' '}
          <button onClick={() => setPage('login')}>Sign in</button>
        </div>
      </div>
    </div>
  );
}
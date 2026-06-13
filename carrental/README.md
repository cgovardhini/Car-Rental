# VeloRent — Premium Car Rental System

A fully rebuilt, modern car rental web application using **React**, **Python FastAPI**, and **SQLite**. This replaces the original PHP/MySQL project with a clean, modern stack.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 (CDN), CSS Variables, Google Fonts |
| Backend | Python FastAPI |
| Database | SQLite (no MySQL needed) |
| Auth | JWT tokens |
| Styling | Custom CSS Design System |

---

## 📁 Project Structure

```
carrental/
├── backend/
│   ├── main.py           # FastAPI app with all routes
│   ├── requirements.txt  # Python dependencies
│   └── carrental.db      # SQLite DB (auto-created on first run)
├── frontend/
│   └── index.html        # Complete React app (single file)
├── start.sh              # One-command startup
└── README.md
```

---

## ⚡ Quick Start

### Option 1: Script
```bash
chmod +x start.sh
./start.sh
```

### Option 2: Manual
```bash
# Terminal 1 — Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# Terminal 2 — Frontend
# Just open frontend/index.html in your browser
# Or serve it: python -m http.server 3000 --directory frontend
```

### Open the App
- **Frontend**: Open `frontend/index.html` in your browser
- **API Docs**: http://localhost:8000/docs

---

## 🔑 Default Credentials

| Role | ID / Email | Password |
|------|-----------|---------|
| Admin | `ADMIN` | `ADMIN` |
| User | Register a new account | — |

---

## ✨ Features

### User Features
- 🔐 User registration & JWT login
- 🚗 Browse available cars with filter
- 📅 Book a car with date/duration picker
- 💳 Pay via Card, UPI, or Cash
- 📋 View booking history & status
- ❌ Cancel pending bookings
- 💬 Submit feedback

### Admin Features
- 📊 Dashboard with stats (revenue, bookings, users, fleet)
- 📋 Manage all bookings (approve / mark returned)
- 🚗 Fleet management (add / delete cars)
- 👥 User management
- 💬 View customer feedback

---

## 🎨 Design System

- **Font**: Syne (display) + DM Sans (body)
- **Theme**: Dark mode with lime-yellow accent (#e8ff47)
- **Colors**: CSS variables for easy theming
- **Components**: Cards, Badges, Tables, Modals, Toasts

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|---------|-------------|
| POST | `/register` | User registration |
| POST | `/login` | User login (OAuth2) |
| POST | `/admin/login` | Admin login |
| GET | `/me` | Current user info |
| GET | `/cars` | List all cars |
| POST | `/cars` | Add car (admin) |
| DELETE | `/cars/{id}` | Delete car (admin) |
| POST | `/bookings` | Create booking |
| GET | `/bookings/my` | User's bookings |
| GET | `/bookings/all` | All bookings (admin) |
| PATCH | `/bookings/{id}/approve` | Approve booking |
| PATCH | `/bookings/{id}/return` | Mark as returned |
| DELETE | `/bookings/{id}` | Cancel booking |
| POST | `/payment` | Process payment |
| POST | `/feedback` | Submit feedback |
| GET | `/feedback` | Get all feedback (admin) |
| GET | `/users` | List users (admin) |
| DELETE | `/users/{email}` | Delete user (admin) |
| GET | `/stats` | Dashboard stats (admin) |

---

## 📝 What Changed from Original

| Original (PHP/MySQL) | New (React/Python/SQLite) |
|---------------------|--------------------------|
| PHP server-side rendering | React SPA |
| MySQL database | SQLite (zero setup) |
| Session-based auth | JWT token auth |
| Basic Bootstrap CSS | Custom design system |
| Inline PHP/HTML | Clean API + UI separation |
| XAMPP required | Just Python + a browser |

---

## 📄 License

MIT © VeloRent
